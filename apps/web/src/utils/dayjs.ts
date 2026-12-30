import { dayjsTz, type Dayjs, type DayjsInput } from '@pika/dayjs'
import { pinia } from '@/stores'
import { usePreferenceStore } from '@/stores/preference'

/** 当前生效时区（跟随浏览器或用户自定义） */
const getTimeZone = () => usePreferenceStore(pinia).resolvedTimeZone

/**
 * 按当前用户时区构建 dayjs 对象，用法与原生 `dayjs` 一致
 */
export const dayjs = (date?: DayjsInput, format?: string): Dayjs => {
  return dayjsTz(date, getTimeZone(), format)
}
