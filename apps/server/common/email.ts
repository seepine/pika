import { sendMail as baseSendMail } from '@pika/elysia-common'
import { ConfigApi } from '@/system/apis/config'
import { log } from './log'

export const sendMail = async (to: string, subject: string, text: string, tip?: string) => {
  const mail = await ConfigApi.getMailConfig()
  return baseSendMail(mail, { to, subject, text, tip }, log)
}
