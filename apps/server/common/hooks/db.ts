import { join } from 'node:path'
import { HookOrder, onShutdown, onStartBefore } from '@pika/elysia-hook'
import { cache } from '@/common/cache'
import { closeDb, runMigrate } from '@/common/db'
import { log } from '@/common/log'
import { UserApi } from '@/system/apis/user'

onStartBefore(
  async () => {
    await cache.lock('db-migrate', async () => {
      const isTest = Bun.env.NODE_ENV === 'test'
      log.info('[hook/db] start to run database migration...')
      try {
        // 测试环境按 import.meta.dir 定位 drizzle，保证任意工作目录执行 bun test 都能找到迁移
        await runMigrate(
          isTest ? { migrationsFolder: join(import.meta.dir, '../../drizzle') } : undefined,
        )
        await UserApi.findById({ id: '0' })
      } catch (e: any) {
        log.error(
          { error: 'message' in e ? e.message : String(e) },
          '[hook/db] database migration error',
        )
        console.error(e)
        await Bun.sleep(50)
        process.exit(1)
      }
      log.info('[hook/db] database migration completed.')
    })
  },
  // 晚于 snowflake hook of HookOrder.First
  HookOrder.First + 1,
)

onShutdown(async () => {
  try {
    await closeDb()
  } catch {}
  log.info('[hook/db] database connection closed.')
})
