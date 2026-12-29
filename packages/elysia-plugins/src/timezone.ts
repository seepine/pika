import {
  dayjsTz,
  resolveTimeZone,
  TIME_ZONE_HEADER,
  type Dayjs,
  type DayjsInput,
} from '@pika/dayjs'
import { Elysia } from 'elysia'
import { mergeVaryHeader } from './utils/vary'

export type TimezonePluginOptions = {
  /** 默认时区，缺省或非法时回退到服务器时区 */
  defaultTimeZone?: string
}

/**
 * 时区插件：把请求时区注入 Context
 *
 * - `timeZone`：取自 `Time-Zone` 请求头，缺失或非法时为默认时区
 * - `dayjs`：按当前请求时区构建时间的函数，替代业务代码中的 `dayjs()`
 */
export const createTimezonePlugin = (options: TimezonePluginOptions = {}) => {
  const pluginTimeZone = resolveTimeZone(options.defaultTimeZone)

  // 响应头必须在 transform 阶段写入：Elysia 2 中 `derive` 在校验之后执行，
  // 校验失败时不会执行，会导致错误响应缺少 `Vary`
  return new Elysia({ name: 'timezone-plugin' })
    .onTransform('global', ({ set }) => {
      // 响应内容随时区变化，需告知缓存层按请求头区分
      set.headers['vary'] = mergeVaryHeader(set.headers['vary'], 'Time-Zone')
    })
    .derive('global', ({ request }) => {
      const timeZone = resolveTimeZone(request.headers.get(TIME_ZONE_HEADER), pluginTimeZone)

      return {
        timeZone,
        dayjs: (date?: DayjsInput, format?: string): Dayjs => dayjsTz(date, timeZone, format),
      }
    })
}
