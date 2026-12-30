import { z } from 'zod'
import { dayjs } from '@/common/dayjs'
import { snowflake } from '@/common/snowflake'
import { zodDayjs } from '@/common/zod'
import { translate, type Locale } from '@/common/plugins/i18n'

const startTime = dayjs()

export abstract class HealthService {
  static HealthRespSchema = z.object({
    status: z.literal('ok'),
    startTime: zodDayjs(),
    requestIp: z.string(),
    workId: z.number(),
    hello: z.string(),
  })

  static health = async (
    requestIp: string,
    locale: Locale,
  ): Promise<z.infer<typeof HealthService.HealthRespSchema>> => {
    return HealthService.HealthRespSchema.parse({
      status: 'ok',
      startTime,
      requestIp,
      workId: snowflake.getWorkerId(),
      hello: translate(locale, 'DEMO.HELLO'),
    })
  }
}
