import { describe, expect, test } from 'bun:test'
import { dayjs } from '@/common/dayjs'
import { TestTimeApi } from '@/demo/apis/test-time'

describe('TestTimeApi', () => {
  test('getTime 返回当前时间与请求 IP', async () => {
    const result = await TestTimeApi.getTime({ requestIp: '127.0.0.1' })
    expect(result.requestIp).toBe('127.0.0.1')
    expect(result.time.isValid()).toBe(true)
    expect(Math.abs(result.time.diff(dayjs()))).toBeLessThan(1000)
  })
})
