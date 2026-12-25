import { z } from 'zod'
import { ConfigService } from '@/system/services/config'

/**
 * system 模块对外 API：系统配置，供 common 基础设施读取。
 */
export abstract class ConfigApi {
  static GetFileConfigOutputSchema = ConfigService.GetRespSchema.shape.file

  static GetMailConfigOutputSchema = ConfigService.GetRespSchema.shape.mail

  static getFileConfig = async (): Promise<z.infer<typeof ConfigApi.GetFileConfigOutputSchema>> =>
    ConfigApi.GetFileConfigOutputSchema.parse((await ConfigService.get()).file)

  static getMailConfig = async (): Promise<z.infer<typeof ConfigApi.GetMailConfigOutputSchema>> =>
    ConfigApi.GetMailConfigOutputSchema.parse((await ConfigService.get()).mail)
}
