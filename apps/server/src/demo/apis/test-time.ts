import { z } from 'zod'
import { dayjs } from '@/common/dayjs'
import { zodDayjs } from '@/common/zod'

/**
 * demo 模块对外 API 示例。
 *
 * 其他模块调用 demo 能力时只允许 import `@/demo/apis/*`，
 * 不允许直接访问 demo 的 services / repositories / schemas。
 */
export abstract class TestTimeApi {
  static GetTimeInputSchema = z.object({
    requestIp: z.string(),
  })

  static GetTimeOutputSchema = z.object({
    time: zodDayjs(),
    requestIp: z.string(),
  })

  static getTime = async (
    input: z.infer<typeof TestTimeApi.GetTimeInputSchema>,
  ): Promise<z.infer<typeof TestTimeApi.GetTimeOutputSchema>> => {
    const { requestIp } = TestTimeApi.GetTimeInputSchema.parse(input)
    return TestTimeApi.GetTimeOutputSchema.parse({
      time: dayjs(),
      requestIp,
    })
  }
}
