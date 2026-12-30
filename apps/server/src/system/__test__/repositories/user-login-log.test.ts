import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { and, gte, lte } from 'drizzle-orm'
import { dayjsTz, type Dayjs } from '@pika/dayjs'
import { runMigrate, useDb } from '@/common/db'
import { count } from '@/common/db/core/count'
import { snowflake } from '@/common/snowflake'
import { userLoginLog } from '@/system/schemas/user-login-log'

const shanghai = (value: string, format: string) => dayjsTz(value, 'Asia/Shanghai', format)

const insertLog = (createAt: Dayjs) =>
  useDb().insert(userLoginLog).values({
    username: 'time-range-user',
    ip: '10.0.0.1',
    deviceType: 'web',
    userAgent: 'test-agent',
    loginType: 'password',
    success: true,
    createAt,
  })

/** 与文档示例一致的写法：传 Dayjs 对象给 gte / lte */
const countBetween = async (startTime: Dayjs, endTime: Dayjs): Promise<number> => {
  const [row] = await useDb()
    .select(count())
    .from(userLoginLog)
    .where(and(gte(userLoginLog.createAt, startTime), lte(userLoginLog.createAt, endTime)))
  return Number(row?.count ?? 0)
}

describe('userLoginLog 时间范围查询', () => {
  beforeAll(async () => {
    await snowflake.init()
    await runMigrate({ migrationsFolder: join(import.meta.dir, '../../../../drizzle') })
  })

  beforeEach(async () => {
    await useDb().delete(userLoginLog)
  })

  afterAll(async () => {
    await useDb().delete(userLoginLog)
  })

  test('gte / lte 传入 Dayjs 对象可按天筛选', async () => {
    await insertLog(shanghai('2024-01-01 23:59:59.999', 'YYYY-MM-DD HH:mm:ss.SSS'))
    await insertLog(shanghai('2024-01-02 00:00:00.000', 'YYYY-MM-DD HH:mm:ss.SSS'))
    await insertLog(shanghai('2024-01-02 23:59:59.999', 'YYYY-MM-DD HH:mm:ss.SSS'))
    await insertLog(shanghai('2024-01-03 00:00:00.000', 'YYYY-MM-DD HH:mm:ss.SSS'))

    const startTime = shanghai('2024-01-02', 'YYYY-MM-DD').startOf('day')
    const endTime = shanghai('2024-01-02', 'YYYY-MM-DD').endOf('day')

    expect(await countBetween(startTime, endTime)).toBe(2)
  })

  test('时间边界跟随时区', async () => {
    // 上海 2024-01-02 全天对应 UTC 2024-01-01T16:00:00.000Z ~ 2024-01-02T15:59:59.999Z
    await insertLog(shanghai('2024-01-02 00:00:00.000', 'YYYY-MM-DD HH:mm:ss.SSS'))
    await insertLog(shanghai('2024-01-02 23:59:59.999', 'YYYY-MM-DD HH:mm:ss.SSS'))

    // UTC 当天只覆盖上海 08:00 ~ 次日 07:59:59.999，只命中 23:59:59.999 这条
    const utcStart = dayjsTz('2024-01-02', 'UTC', 'YYYY-MM-DD').startOf('day')
    const utcEnd = dayjsTz('2024-01-02', 'UTC', 'YYYY-MM-DD').endOf('day')

    expect(await countBetween(utcStart, utcEnd)).toBe(1)
  })
})
