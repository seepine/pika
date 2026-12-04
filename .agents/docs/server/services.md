# 业务逻辑规范

## 定义

- 业务逻辑按模块组织，在 `src/[moduleName]/services/` 中实现，如 `src/system/services/auth.ts`。
- 每个服务类导出为抽象类，方法均为静态方法。
- 路由处理函数仅负责调用服务方法并处理结果。

## 方法

- 使用箭头函数形式 `static methodName = async () => {}`。
- 入参与 `routes` 的 `body`、`params`、`query` 配置一致，使用 `z.infer<typeof [Schema]>` 标注类型。
- 返回值与 `routes` 的 `response` 配置一致，使用 `z.infer<typeof [Schema]>` 标注类型。

## 错误处理

- 使用 `HttpError`（来自 `@pika/elysia-plugins`）抛出业务异常。
- 用户可见文案通过 `t` 生成：`import { t } from '@/common/plugins/i18n'`，调用形式 `t('MODULE.KEY')`。
- 自定义 Zod 校验文案也必须使用 `t`，如 `.min(6, t('SYSTEM.PASSWORD_MIN_LENGTH', { min: 6 }))`。
- 构造函数：`new HttpError(message: string, status?: number, args?: string | { detail?: string; data?: any })`，status 默认 500。
  - `args` 传字符串等价于 `{ detail: 字符串 }`（兼容旧写法）
  - `detail` 不会被自动翻译，且不应包含敏感数据
  - `data` 原样透出到响应体的 `data` 字段
- 示例：`throw new HttpError(t('SYSTEM.USER_NOT_FOUND'), 404)`。
- 示例：`throw new HttpError(t('COMMON.FILE_UPLOAD_FAILED'), 400, { detail: err.message })`。
- 完整国际化规范查看 `.agents/docs/server/i18n.md`。
