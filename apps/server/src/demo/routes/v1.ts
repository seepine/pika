import { Elysia } from 'elysia'
import { requestIpPlugin } from '@pika/elysia-plugins'
import { i18nPlugin } from '@/common/plugins/i18n'
import { HealthService } from '@/demo/services/health'

export const v1Router = new Elysia({
  prefix: '/v1',
  detail: {
    tags: ['demoV1'],
    description: 'demo接口',
  },
})
  .use(requestIpPlugin())
  .use(i18nPlugin)
  .get(
    '/health',
    {
      detail: {
        operationId: 'demo_health',
        summary: 'System health check',
      },
      response: HealthService.HealthRespSchema,
    },
    ({ requestIp, i18n }) => HealthService.health(requestIp, i18n.locale),
  )
