import { z } from 'zod'
import { UserRepository } from '@/system/repositories/user'

/**
 * system 模块对外 API：用户，只透出非敏感字段。
 */
export abstract class UserApi {
  static FindByIdInputSchema = z.object({
    id: z.string(),
  })

  static FindByIdOutputSchema = z.object({
    id: z.string(),
    email: z.string().nullable(),
  })

  static findById = async (
    input: z.infer<typeof UserApi.FindByIdInputSchema>,
  ): Promise<z.infer<typeof UserApi.FindByIdOutputSchema> | null> => {
    const { id } = UserApi.FindByIdInputSchema.parse(input)
    const user = await UserRepository.findById(id)
    if (!user) {
      return null
    }
    return UserApi.FindByIdOutputSchema.parse({ id: user.id, email: user.email })
  }
}
