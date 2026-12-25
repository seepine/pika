import { describe, expect, test } from 'bun:test'
import { HealthService } from '@/demo/services/health'

describe('HealthService', () => {
  test('health 返回服务状态、启动时间与请求 IP', async () => {
    const result = await HealthService.health('127.0.0.1', 'zh')
    expect(result.status).toBe('ok')
    expect(result.requestIp).toBe('127.0.0.1')
    expect(result.startTime.isValid()).toBe(true)
    expect(result.workId).toBeNumber()
    expect(result.hello).toBe('你好 demo')
  })

  test('health 按传入语言翻译文案', async () => {
    const result = await HealthService.health('127.0.0.1', 'en')
    expect(result.hello).toBe('hello demo')
  })
})
