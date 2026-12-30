import { describe, expect, test } from 'bun:test'
import {
  dayjsTz,
  defaultTimeZone,
  isDayjs,
  isTimeZone,
  normalizeDate,
  resolveTimeZone,
} from '../src/timezone'

describe('isTimeZone', () => {
  test('合法时区返回 true', () => {
    expect(isTimeZone('Asia/Shanghai')).toBe(true)
    expect(isTimeZone(' America/New_York ')).toBe(true)
  })

  test('非法时区与空值返回 false', () => {
    expect(isTimeZone('Mars/Base')).toBe(false)
    expect(isTimeZone('')).toBe(false)
    expect(isTimeZone(null)).toBe(false)
    expect(isTimeZone(undefined)).toBe(false)
  })
})

describe('resolveTimeZone', () => {
  test('合法时区原样返回（去除空格）', () => {
    expect(resolveTimeZone(' Asia/Shanghai ')).toBe('Asia/Shanghai')
  })

  test('非法或缺失时回退到指定时区', () => {
    expect(resolveTimeZone('Mars/Base', 'Asia/Tokyo')).toBe('Asia/Tokyo')
    expect(resolveTimeZone(undefined, 'Asia/Tokyo')).toBe('Asia/Tokyo')
  })

  test('未指定回退时区时使用服务器时区', () => {
    expect(resolveTimeZone('Mars/Base')).toBe(defaultTimeZone)
  })
})

describe('normalizeDate', () => {
  test('非字符串原样返回', () => {
    expect(normalizeDate(undefined)).toBeUndefined()
    expect(normalizeDate(null)).toBeNull()
    const date = new Date('2024-01-01T00:00:00Z')
    expect(normalizeDate(date)).toBe(date)
    expect(normalizeDate(1704067200000)).toBe(1704067200000)
  })

  test('非纯数字字符串原样返回', () => {
    expect(normalizeDate('2024-01-01 08:00:00')).toBe('2024-01-01 08:00:00')
    expect(normalizeDate('2024-01-01T00:00:00Z')).toBe('2024-01-01T00:00:00Z')
    expect(normalizeDate('')).toBe('')
  })

  test('短数字字符串按日期原样返回', () => {
    expect(normalizeDate('20240101')).toBe('20240101')
    expect(normalizeDate('2024')).toBe('2024')
  })

  test('10 位数字字符串按秒级时间戳处理', () => {
    expect(normalizeDate('1704067200')).toBe(1704067200000)
    expect(normalizeDate(' 1704067200 ')).toBe(1704067200000)
  })

  test('11 位及以上数字字符串按毫秒时间戳处理', () => {
    expect(normalizeDate('1704067200000')).toBe(1704067200000)
    expect(normalizeDate('17040672000')).toBe(17040672000)
  })

  test('负数时间戳按位数处理', () => {
    expect(normalizeDate('-1704067200')).toBe(-1704067200000)
  })
})

describe('isDayjs', () => {
  test('dayjs 实例返回 true', () => {
    expect(isDayjs(dayjsTz())).toBe(true)
  })

  test('其他类型返回 false', () => {
    expect(isDayjs('2024-01-01')).toBe(false)
    expect(isDayjs(1704067200000)).toBe(false)
    expect(isDayjs(new Date())).toBe(false)
    expect(isDayjs({})).toBe(false)
    expect(isDayjs(null)).toBe(false)
    expect(isDayjs(undefined)).toBe(false)
  })
})

describe('dayjsTz', () => {
  test('按指定时区转换时间', () => {
    expect(dayjsTz('2024-01-01T00:00:00Z', 'Asia/Shanghai').format()).toBe(
      '2024-01-01T08:00:00+08:00',
    )
  })

  test('支持 format 参数', () => {
    expect(
      dayjsTz('2024-01-01 08:00:00', 'Asia/Shanghai', 'YYYY-MM-DD HH:mm:ss').format(
        'YYYY-MM-DD HH:mm:ss',
      ),
    ).toBe('2024-01-01 08:00:00')
  })

  test('不带偏移量的字符串按目标时区本地时间解析', () => {
    expect(dayjsTz('2024-01-01 08:00:00', 'Asia/Shanghai').format()).toBe(
      '2024-01-01T08:00:00+08:00',
    )
  })

  test('带偏移量的字符串按确定时刻换算', () => {
    expect(dayjsTz('2024-01-01T00:00:00+02:00', 'Asia/Shanghai').format()).toBe(
      '2024-01-01T06:00:00+08:00',
    )
  })

  test('数字字符串按时间戳处理', () => {
    expect(dayjsTz('1704067200000', 'Asia/Shanghai').format()).toBe('2024-01-01T08:00:00+08:00')
    expect(dayjsTz('1704067200', 'Asia/Shanghai').format()).toBe('2024-01-01T08:00:00+08:00')
  })

  test('11 / 12 位数字字符串按毫秒时间戳处理', () => {
    expect(dayjsTz('17040672000', 'Asia/Shanghai').format('YYYY-MM-DD')).toBe('1970-07-17')
    expect(dayjsTz('170406720000', 'Asia/Shanghai').format('YYYY-MM-DD')).toBe('1975-05-27')
  })

  test('传 format 时带偏移量的字符串仍按确定时刻换算', () => {
    expect(
      dayjsTz('2024-01-01T00:00:00Z', 'Asia/Shanghai', 'YYYY-MM-DD HH:mm:ss').format(
        'YYYY-MM-DD HH:mm:ss',
      ),
    ).toBe('2024-01-01 08:00:00')
  })

  test('8 位日期串按日期解析而不是时间戳', () => {
    expect(dayjsTz('20240101', 'Asia/Shanghai').format('YYYY-MM-DD')).toBe('2024-01-01')
  })

  test('非法时区回退到服务器时区', () => {
    expect(dayjsTz('2024-01-01T00:00:00Z', 'Mars/Base').format()).toBe(
      dayjsTz('2024-01-01T00:00:00Z').format(),
    )
  })
})
