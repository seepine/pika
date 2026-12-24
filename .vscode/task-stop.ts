// 按监听端口 + 命令行特征终止开发服务进程（web: vite / server: src/index.ts / inspector: workspace 目录名）
import { basename, resolve } from 'node:path'
import Bun from 'bun'

const isWin = process.platform === 'win32'
const isMac = process.platform === 'darwin'

// 依赖 lsof 按端口定位进程、pgrep 按原始命令行匹配，缺失时直接报错，避免被误判为「端口空闲」而静默成功
if (!isWin && (!Bun.which('lsof') || !Bun.which('pgrep'))) {
  console.error('未找到 lsof 或 pgrep 命令，无法按端口定位进程，请先安装')
  process.exit(1)
}

// 项目根目录、workspace 目录名与 Bun inspector 默认端口
// inspector 路径按 workspace 目录名区分项目（与 launch.json / tasks.json 中的 ${workspaceFolderBasename} 保持一致）
const PROJECT_ROOT = resolve(import.meta.dir, '..')
const WORKSPACE_NAME = basename(PROJECT_ROOT)
const INSPECTOR_PORT = 6499

// .env 文件加载优先级（高 → 低），Bun 与 Vite 的 local 文件顺序不同
const BUN_ENV_FILES = ['.env.development.local', '.env.local', '.env.development', '.env']
const VITE_ENV_FILES = ['.env.development.local', '.env.development', '.env.local', '.env']

// 允许整组终止的运行时进程与交互式 shell 保护列表
const RUNTIME_COMMANDS = ['bun', 'node', 'npm', 'pnpm', 'yarn', 'npx', 'deno', 'run-p']
const SHELL_COMMANDS = ['sh', 'bash', 'zsh', 'dash', 'fish']

// 解析 env 文件内容中的指定变量，按 dotenv 规则处理引号与行内注释
function parseEnvValue(content: string, key: string): string | undefined {
  for (const line of content.split(/\r?\n/)) {
    const matched = line.match(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*)$/)
    if (!matched || matched[1] !== key) {
      continue
    }
    const raw = matched[2]!.trim()
    const quote = raw[0]
    if (quote === '"' || quote === "'" || quote === '`') {
      const end = raw.lastIndexOf(quote)
      if (end > 0) {
        return raw.slice(1, end)
      }
    }
    return raw.replace(/#.*$/, '').trim()
  }
}

// 读取变量值：继承的环境变量优先于 env 文件，与运行时（Bun / Vite）保持一致
async function readEnv(dir: string, key: string, files: string[]): Promise<string | undefined> {
  if (process.env[key] !== undefined) {
    return process.env[key]
  }
  for (const name of files) {
    const file = Bun.file(`${dir}/${name}`)
    if (!(await file.exists())) {
      continue
    }
    const value = parseEnvValue(await file.text(), key)
    if (value !== undefined) {
      return value
    }
  }
}

// 解析 server 端口：留空或非整数用默认值，0 表示系统随机分配端口（无法按端口定位）
function parseServerPort(raw: string | undefined): number | undefined {
  const port = Number(raw)
  if (!raw?.trim() || !Number.isInteger(port) || port < 0) {
    return 9528
  }
  return port === 0 ? undefined : port
}

// 端口默认值与项目配置保持一致（web 端口 0 与 vite.config.ts 的 `|| 9527` 一致回退默认值）
const webPort =
  Number(await readEnv(resolve(PROJECT_ROOT, 'apps/web'), 'VITE_WEB_PORT', VITE_ENV_FILES)) || 9527
const serverPort = parseServerPort(
  await readEnv(resolve(PROJECT_ROOT, 'apps/server'), 'PORT', BUN_ENV_FILES),
)
const TARGETS: { name: string; port: number; pattern: string }[] = [
  { name: 'web', port: webPort, pattern: 'vite' },
]
if (serverPort === undefined) {
  console.log('server 端口为 0（系统随机分配），无法按端口定位，已跳过')
} else {
  TARGETS.push({ name: 'server', port: serverPort, pattern: 'src/index[.]ts' })
}

// 执行命令并返回 stdout，命令不存在或执行失败时返回空字符串
function run(cmd: string[]): string {
  try {
    return Bun.spawnSync(cmd, { stdout: 'pipe', stderr: 'ignore' }).stdout.toString()
  } catch {
    return ''
  }
}

function parsePids(out: string): number[] {
  return out
    .split(/\s+/)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
}

// 查询监听指定端口的进程 PID
function listenPids(port: number): number[] {
  if (isWin) {
    const cmd = `(Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue).OwningProcess | Sort-Object -Unique`
    return parsePids(run(['powershell', '-NoProfile', '-Command', cmd]))
  }
  return parsePids(run(['lsof', '-nP', '-ti', `tcp:${port}`, '-sTCP:LISTEN']))
}

// 查询进程所属的进程组 ID
function getPgid(pid: number): number | undefined {
  const pgid = Number(run(['ps', '-o', 'pgid=', '-p', String(pid)]).trim())
  if (!Number.isInteger(pgid) || pgid <= 0) {
    return
  }
  return pgid
}

// 本脚本所在进程组，与目标同组时不能整组终止，否则会误杀当前 shell
const SELF_PGID = isWin ? 0 : getPgid(process.pid)

// 查询进程（或其进程组组长）对应的 launchd 服务 label
function launchdLabel(pid: number): string | undefined {
  const candidates = new Set([pid, getPgid(pid)])
  for (const line of run(['launchctl', 'list']).split('\n')) {
    const [pidText, , label] = line.trim().split(/\t/)
    if (label && candidates.has(Number(pidText))) {
      return label
    }
  }
}

// 仅当组长已退出、是运行时进程或非交互 shell 启动脚本时才允许整组终止，避免误杀用户终端 shell
function canKillGroup(pgid: number): boolean {
  if (pgid === SELF_PGID) {
    return false
  }
  const command = run(['ps', '-o', 'command=', '-p', String(pgid)]).trim()
  if (!command) {
    return true
  }
  const [leaderPath = '', ...args] = command.split(/\s+/)
  const leader = leaderPath.split('/').pop() ?? ''
  if (RUNTIME_COMMANDS.includes(leader)) {
    return true
  }
  // 交互式 shell（如 -zsh）必须保护，带 -c 的启动脚本可整组终止
  const shell = leader.replace(/^-/, '')
  return SHELL_COMMANDS.includes(shell) && args.includes('-c')
}

// 解析终止目标：launchd 服务 > 进程组 > 单进程
function resolveTarget(pid: number): { target: number; mode: string } {
  // Windows 无进程组与 launchd，terminate 走 taskkill /T 终止进程树
  if (isWin) {
    return { target: pid, mode: 'single' }
  }
  const label = isMac ? launchdLabel(pid) : undefined
  const pgid = getPgid(pid)
  const group = pgid && canKillGroup(pgid) ? pgid : undefined
  if (label) {
    return { target: group ? -group : pid, mode: `launchd ${label}` }
  }
  if (group) {
    return { target: -group, mode: `pgid ${group}` }
  }
  return { target: pid, mode: 'single' }
}

type Terminated = { pid: number; mode: string }

// 向目标发送信号，目标已退出时忽略错误
function signalTarget(target: number, signal: 'SIGINT' | 'SIGKILL') {
  try {
    process.kill(target, signal)
  } catch {}
}

// 判断目标是否仍存活；进程组目标按组探测，覆盖监听进程已退出但组内兄弟进程残留的情况
function isTargetAlive(target: number): boolean {
  try {
    process.kill(target, 0)
    return true
  } catch {
    return false
  }
}

// launchd 托管的服务直接 kill 会被重新拉起，需先 bootout 卸载（仅 macOS）
function bootoutLaunchd(pid: number): boolean {
  if (!isMac) {
    return false
  }
  const label = launchdLabel(pid)
  if (!label) {
    return false
  }
  const res = Bun.spawnSync(['launchctl', 'bootout', `gui/${process.getuid?.() ?? 0}/${label}`], {
    stdout: 'ignore',
    stderr: 'ignore',
  })
  return res.exitCode === 0
}

// 终止一组进程：launchd 托管的服务走 bootout，其余按进程组终止
async function terminate(pids: number[]): Promise<Terminated[]> {
  // 终止前解析目标，进程退出后 pgid / launchd 信息会丢失，导致日志误报终止方式
  const resolved = pids.map((pid) => ({ pid, ...resolveTarget(pid) }))
  const result = resolved.map(({ pid, mode }) => ({ pid, mode }))

  if (isWin) {
    for (const { pid } of resolved) {
      Bun.spawnSync(['taskkill', '/PID', String(pid), '/T', '/F'], {
        stdout: 'ignore',
        stderr: 'ignore',
      })
    }
    await Bun.sleep(300)
    return result
  }

  // bootout 为异步操作，未监听端口的子进程可能短暂存活，交由 launchd 在 ExitTimeOut 后回收
  const rest = resolved.filter((item) => !bootoutLaunchd(item.pid))

  for (const item of rest) {
    signalTarget(item.target, 'SIGINT')
  }

  // 等待优雅退出；端口可能先释放而进程仍在收尾，需按目标存活情况补发 SIGKILL
  await Bun.sleep(500)
  const alive = rest.filter((item) => isTargetAlive(item.target))
  if (alive.length === 0) {
    return result
  }
  for (const item of alive) {
    signalTarget(item.target, 'SIGKILL')
  }
  await Bun.sleep(300)
  return result
}

// 查询监听指定端口且命令行匹配特征的进程 PID
// Unix 用 pgrep 匹配原始命令行（ps 会转义非 ASCII 字符，无法匹配中文目录名）
function matchListenPids(port: number, pattern: string): number[] {
  const pids = listenPids(port)
  if (pids.length === 0) {
    return []
  }
  if (isWin) {
    const re = new RegExp(pattern, 'i')
    return pids.filter((pid) => {
      const commandLine = run([
        'powershell',
        '-NoProfile',
        '-Command',
        `[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; (Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').CommandLine`,
      ]).replace(/\\/g, '/')
      return re.test(commandLine)
    })
  }
  const matched = new Set(parsePids(run(['pgrep', '-i', '-f', pattern])))
  return pids.filter((pid) => matched.has(pid))
}

// 终止监听指定端口且命令行匹配特征的进程
async function stopByPort(port: number, pattern: string): Promise<Terminated[]> {
  const pids = matchListenPids(port, pattern)
  if (pids.length === 0) {
    return []
  }
  return terminate(pids)
}

// 记录每个目标被终止的进程及方式，用于日志展示
const killed = new Map<string, Map<number, string>>()
function record(label: string, terminated: Terminated[]) {
  if (terminated.length === 0) {
    return
  }
  const modes = killed.get(label) ?? new Map<number, string>()
  for (const { pid, mode } of terminated) {
    if (!modes.has(pid)) {
      modes.set(pid, mode)
    }
  }
  killed.set(label, modes)
}

// 重试以覆盖被守护进程或启动循环重新拉起的情况
for (let round = 0; round < 3; round++) {
  const results = await Promise.all(
    TARGETS.map(async (target) => {
      const terminated = await stopByPort(target.port, target.pattern)
      record(`${target.name}(${target.port})`, terminated)
      return terminated.length > 0
    }),
  )
  // 本轮未发现匹配的进程，无需等待重试
  if (!results.some(Boolean)) {
    break
  }
  await Bun.sleep(500)
  const alive = TARGETS.some((target) => matchListenPids(target.port, target.pattern).length > 0)
  if (!alive) {
    break
  }
}

// 启动失败残留：进程未监听应用端口，但占着 inspector 端口，会导致下次启动失败
// 仅匹配本 workspace 的 inspector 路径，避免误杀其它项目的 inspector 进程
// 路径用引号或空格/行尾作边界，避免 pika 误匹配 pika-other
const inspectorPattern = `inspect="?/${WORKSPACE_NAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[ "'])`
const inspectorTerminated = await stopByPort(INSPECTOR_PORT, inspectorPattern)
record(`inspector(${INSPECTOR_PORT})`, inspectorTerminated)

// 最终占用检查：应用端口含非本项目进程（会导致下次启动失败）；
// inspector 端口只算本项目残留（6499 是 Bun 默认端口，可被其它项目同时监听）
const occupied = TARGETS.filter((target) => listenPids(target.port).length > 0).map(
  (target) => target.port,
)
if (
  inspectorTerminated.length > 0 &&
  matchListenPids(INSPECTOR_PORT, inspectorPattern).length > 0
) {
  occupied.push(INSPECTOR_PORT)
}

if (killed.size > 0) {
  const rows = [...killed].flatMap(([label, modes]) => {
    const matched = label.match(/^(\w+)\((\d+)\)$/)
    const name = matched?.[1] ?? label
    const port = matched?.[2] ?? ''
    return [...modes].map(([pid, mode]) => ({ name, port, pid, mode }))
  })
  const nameWidth = Math.max(...rows.map((row) => row.name.length))
  const portWidth = Math.max(...rows.map((row) => row.port.length))
  console.log(`${occupied.length > 0 ? '已尝试终止' : '已终止'}:`)
  for (const row of rows) {
    const mode = row.mode === 'single' ? '' : `  ${row.mode}`
    console.log(
      `  ${row.name.padEnd(nameWidth)}  ${row.port.padStart(portWidth)}  pid ${row.pid}${mode}`,
    )
  }
} else if (occupied.length === 0) {
  console.log('未发现占用端口的开发服务')
}
if (occupied.length > 0) {
  console.error(`端口仍被占用: ${occupied.join(', ')}`)
  process.exit(1)
}
