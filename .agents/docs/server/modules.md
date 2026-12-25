# 模块化规范

Server 按业务模块拆分，每个模块自包含路由、服务、数据访问与字典。

## 目录约定

```ini
src/                # 业务模块根目录（与 common/ 基础设施目录平级）
  [moduleName]/
    app.ts          # 导出 <moduleName>App Elysia 实例，定义 URL prefix
    hooks/          # 模块钩子，index.ts 注册，app.ts 中 import './hooks'
    routes/         # 子领域路由，每个文件导出一个 Router
      index.ts      # 聚合所有 router，导出 routes 数组
    services/       # 业务逻辑，抽象类 + 静态方法
    apis/           # 提供给其他模块调用的对外 API
    schemas/        # Drizzle schema 定义
    repositories/   # 数据访问抽象类，与 schemas 一一对应
    locales/        # 模块自包含 i18n 字典，并注册到 common/plugins/i18n.ts
    utils/          # 模块内部工具
    __test__/       # 模块测试，按 routes/ services/ apis/ 镜像源码目录
```

- `[moduleName]` 使用小写单词（如 `system`、`payment`），与 `prefix` 保持一致。
- `@/common/*` 指向基础设施，`@/*` 指向 `src/`。
- `routes/`、`services/` 是必备目录；其余目录按需创建。

## 模块装配

`app.ts` 定义模块 prefix 并挂载路由：

```ts
import { Elysia } from 'elysia'
import { routes } from './routes'
import './hooks'

export const systemApp = new Elysia({
  prefix: '/system', // 与 moduleName 保持一致
}).use(routes)
```

最终 URL 形如 `/api/system/...`。

`routes/index.ts` 用 `defineRoutes` 保留 tuple 类型，让 Elysia 正确合并每个路由：

```ts
import type { AnyElysia } from 'elysia'
import { authRouter } from './auth'
import { userRouter } from './user'

const defineRoutes = <const Routes extends AnyElysia[]>(routes: Routes) => routes

export const routes = defineRoutes([authRouter, userRouter])
```

路由文件命名、路由级 `prefix` 与注册要求见 `routes.md`；模块在 `src/app.ts` 中通过 `.use(<moduleName>App)` 挂载。

## apis

- 每个文件导出一个抽象类，方法均为静态方法，文件按领域命名（如 `user.ts` 导出 `UserApi`）。
- 入参用 `XxxInputSchema`、回参用 `XxxOutputSchema` 约束，方法签名用 `z.infer<typeof XxxApi.XxxInputSchema>` / `z.infer<typeof XxxApi.XxxOutputSchema>` 标注类型。
- 可调用本模块的 `services/` 与 `repositories/`。
- 只透出外部需要的字段，不透出整行实体（避免泄露 `password` 等敏感字段）。
- 示例见 `src/demo/apis/test-time.ts`、`src/system/apis/user.ts`。

## 跨模块协作

- 跨模块调用通过对方的 `apis/` 接口（`src/[moduleName]/apis/`），不直接调对方 services / repositories / schemas。
- 模块内 `routes/` 直接调用本模块 `services/`，不要绕道 `apis/`；依赖方向为 `routes → services → repositories/schemas`、`apis → services/repositories`。
- 禁止模块间 `apis/` 双向循环调用（A 的 apis 调 B 的 apis，同时 B 的 apis 调 A 的 apis）；需要互相协作时把共享能力下沉到 `common/` 或调整归属模块。
- 共享能力走基础设施：通用工具（日志、snowflake、邮件、文件）用 `@/common/*` 或 `@pika/elysia-common`；共享中间件（auth、错误处理、限流、静态资源）用 `@pika/elysia-plugins`。

## 新增模块步骤

1. 在 `src/` 下创建 `<moduleName>/`，按需建立子目录。
2. 编写 `app.ts` 与 `routes/`（`routes/index.ts` 聚合），并在 `src/app.ts` 中 `.use(<moduleName>App)`。
3. 按需补充 `hooks/`（见 `hooks.md`）、`schemas/` + `repositories/`（见 `db.md`）、`locales/`（见 `i18n.md`）。
4. 需要向其他模块提供能力时编写 `apis/`。
5. 在 `__test__/` 下编写测试（规则见 `apps/server/AGENTS.md`）。
