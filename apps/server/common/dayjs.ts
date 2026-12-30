import { dayjsTz, type Dayjs, type DayjsInput } from '@pika/dayjs'

/**
 * 按当前时区构建 dayjs 对象，用法与原生 `dayjs` 一致
 *
 * - 请求内使用 `ctx.dayjs`（由时区插件注入）
 * - 无请求上下文（启动钩子、脚本等）时回退服务器时区
 */
export const dayjs = (date?: DayjsInput, format?: string): Dayjs => {
  if (globalThis.ctx) {
    const safe = globalThis.ctx.safeGet('dayjs')
    if (safe.success) {
      return safe.data(date, format)
    }
  }
  return dayjsTz(date, undefined, format)
}
