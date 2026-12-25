import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { ConfigApi } from '@/system/apis/config'
import { ConfigRepository, type AppConfig } from '@/system/repositories/config'
import { ConfigService } from '@/system/services/config'

const fakeConfig: AppConfig = {
  id: '1',
  auth: { regEnabled: true, loginTypes: ['password'], regType: 'email' },
  mail: { enabled: false },
  file: { maxSize: 1024, allowedTypes: [], disabledTypes: [], ossEnabled: false },
}

beforeEach(async () => {
  await ConfigService.clearCache()
  spyOn(ConfigRepository, 'get').mockImplementation(async () => fakeConfig)
})

afterEach(() => {
  mock.restore()
})

describe('ConfigApi', () => {
  test('getFileConfig 返回文件配置', async () => {
    expect(await ConfigApi.getFileConfig()).toEqual(fakeConfig.file)
  })

  test('getMailConfig 返回邮件配置', async () => {
    expect(await ConfigApi.getMailConfig()).toEqual(fakeConfig.mail)
  })
})
