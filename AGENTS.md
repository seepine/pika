# AGENTS.md

## 项目结构

```ini
.agents/
  docs              # 项目相关文档
  skills            # 项目级技能
apps
  server/           # 服务端项目, Elysia + Drizzle + PostgreSQL
  web/              # 网页端项目, Vite + Vue3 + Naive-UI + UnoCSS
packages
  dayjs/            # 前后端统一 dayjs 时区封装 (@pika/dayjs)
  shared/           # 前后端共享模块 (@pika/shared)
  bun-plugins/      # 构建时 Bun bundler plugin 集合与构建 CLI (@pika/bun-plugins)
  elysia-common/    # Elysia server 通用基础设施：日志/ID/邮件/文件 (@pika/elysia-common)
  elysia-plugins/   # 运行时 Elysia 通用 HTTP 中间件集合 (@pika/elysia-plugins)
  elysia-openapi/   # OpenAPI 文档生成插件 (@pika/elysia-openapi)
  elysia-hook/      # 应用生命周期管理（启动/关闭钩子）(@pika/elysia-hook)
  rate-limit/       # 多窗口限流 helper (@pika/rate-limit)
  wrap-naive-ui/    # naive-ui 二次封装 (@pika/wrap-naive-ui)
docker/             # dockerfile 相关文件
```

## 常用命令

```bash
# 开发
bun run dev
# 代码格式化
bun run lint
# 代码检查
bun run check
# 构建
bun run build
# 测试
bun run test
# 生成数据库迁移
bun run db:gen
# 打开 drizzle-kit 交互命令
bun run db:kit
```

## 文档

- bun: https://bun.com/llms.txt
- elysia: https://elysiajs.com/llms.txt
- vue: https://cn.vuejs.org/llms.txt
- naivePlus: https://naiveplus.seepine.com/llms.txt
- esToolkit: https://es-toolkit.dev/llms.txt

## 子项目规范

- server: `./apps/server/AGENTS.md`
- web: `./apps/web/AGENTS.md`
- packages: `./packages/AGENTS.md`

## 测试

- 后端：必要时编写测试用例。
- 前端：使用 `ego-lite` / `chrome-devtools` 等技能进行真实操作验证。

## 协作流程

- 全程使用中文交流。
- 开始前：使用 `.agents/skills/karpathy-guidelines` skill。
- 完成后依次执行：
  1. 使用 `.agents/skills/code-simplifier/SKILL.md` 简化代码。
  2. `bun run lint` 格式化。
  3. `bun run check` 检查类型。
  4. `bun run test` 执行测试。
