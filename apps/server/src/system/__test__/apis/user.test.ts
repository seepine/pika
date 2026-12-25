import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { UserApi } from '@/system/apis/user'
import { UserRepository } from '@/system/repositories/user'
import type { User } from '@/system/schemas/user'

afterEach(() => {
  mock.restore()
})

describe('UserApi.findById', () => {
  test('用户存在时只返回 id 与 email', async () => {
    const row = { id: '1', email: 'user@example.com', password: 'secret' } as unknown as User
    spyOn(UserRepository, 'findById').mockImplementation(async () => row)
    expect(await UserApi.findById({ id: '1' })).toEqual({ id: '1', email: 'user@example.com' })
  })

  test('用户不存在时返回 null', async () => {
    spyOn(UserRepository, 'findById').mockImplementation(async () => undefined)
    expect(await UserApi.findById({ id: '0' })).toBeNull()
  })
})
