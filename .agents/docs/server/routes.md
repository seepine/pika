# 路由规范

## 路由定义

- 接口按模块组织，定义在 `src/[moduleName]/routes/` 下，每个文件对应一个路由。
- 路由文件导出一个 Elysia 实例。
- 模块内所有路由在 `src/[moduleName]/routes/index.ts` 中聚合，新增路由必须在此注册。
- 模块 URL 前缀由 `app.ts` 的 `prefix` 控制；路由文件本身的 `prefix` 按子路径设置。

```ts
// 导出变量命名：[文件名]Router，如 authRouter、userRouter
export const userRouter = new Elysia({
  // 与文件名保持一致
  prefix: '/user',
  detail: {
    // 与文件名保持一致
    tags: ['user'],
    // 每个接口默认配置 HTTP Bearer 认证
    security: [{ 'HTTP Bearer': [] }],
  },
})
```

## 鉴权

- 路由统一使用 `auth` 插件（`@/common/plugins/auth`）完成 token 校验与角色判断。
- 按需用 `excludePaths`（黑名单）、`includePaths`（白名单）、`basePath` 声明鉴权范围。
- `role` / `permissions` 支持 `string | string[]`，传数组时需全部满足；不传则只校验登录态。
- 校验失败返回 403。

```ts
// 仅校验登录态
.use(auth())
// 放行免鉴权接口
.use(auth({ excludePaths: ['/config', '/health'] }))
// 需要 admin 角色
.use(auth({ role: 'admin' }))
// 权限体系待接入，当前声明 permissions 会直接 403
.use(auth({ role: ['admin', 'auditor'], permissions: ['user:read', 'user:write'] }))
```

## 接口定义

- 接口定义在 Elysia 实例链式调用 `new Elysia().get().post()`，不要另起 `router.get()/router.post()`。
- 路由处理函数只负责调用 service 方法与响应包装。
- 入参一般只有一种：GET 用 `query` 或 `params`，POST 用 `body`。
- 每个接口都应包含 `detail.operationId` 和 `detail.summary`；`tags` 由 router 级别继承，无需在接口级配置。
- 每个接口按需添加 `body`、`params`、`query`、`response`（均与 `detail` 同级），值为 Zod schema。
- Zod schema 定义在对应 Service 类中，命名 `[Path][Type]Schema`：
  - body: `EditBodySchema`
  - response: `EditRespSchema`
  - params: `EditParamsSchema`
  - query: `EditQuerySchema`

```ts
// 正确
export const userRouter = new Elysia({
  prefix: '/user',
  detail: {
    tags: ['user'],
    security: [{ 'HTTP Bearer': [] }],
  },
}).post(
  '/edit',
  {
    detail: {
      operationId: 'edit',
      summary: 'Edit user profile',
    },
    body: UserService.EditBodySchema,
    response: UserService.EditRespSchema,
  },
  async ({ body, user }) => {
    return await UserService.edit(user.sub, body)
  },
)

// 错误
// export const userRoute = new Elysia()
// userRouter.post()
// userRouter.get()
```
