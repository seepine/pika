import { describe, expect, test } from 'bun:test'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createLogger } from '../src/logger'

describe('createLogger', () => {
  test('filePath 时写入日志文件', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'pika-log-'))
    const filePath = join(dir, 'nested', 'server.log')
    try {
      const log = createLogger({ level: 'info', mode: 'development', filePath })
      log.info('hello-log')
      expect(await readFile(filePath, 'utf8')).toContain('hello-log')
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  test('err 与 error 键都能序列化 Error 详情', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'pika-log-'))
    const filePath = join(dir, 'server.log')
    try {
      const log = createLogger({ level: 'info', mode: 'development', filePath })
      const err = new Error('boom')
      log.warn({ err }, 'err-key')
      log.warn({ error: err }, 'error-key')

      const content = await readFile(filePath, 'utf8')
      // 两种键都应输出 type/message/stack，而不是 {}
      expect(content.match(/"type": "Error"/g)).toHaveLength(2)
      expect(content.match(/"message": "boom"/g)).toHaveLength(2)
      expect(content.match(/"stack"/g)).toHaveLength(2)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
