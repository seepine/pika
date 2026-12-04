# AGENTS.md - @pika/elysia-plugins

## 定位

跨 app 复用的**运行时 Elysia 插件**（HTTP 中间件、路由、静态资源）。

构建期 plugin 属于 `@pika/bun-plugins`，不要混入本包。

## 技术栈

- **运行时依赖**：`elysia`（与 server app 版本对齐）、`dayjs`（peer）、`zod`、`@elysia/jwt`
- Bun 平台 API（`Bun.file` 等）通过 `@types/bun` 提示

## 项目结构

```ini
src/
  index.ts          # 统一导出入口
  error.ts          # HttpError + 全局错误处理插件
  global-context.ts # 全局上下文插件
  i18n.ts           # 请求级语言协商和翻译插件
  jwt.ts            # JWT 鉴权插件（includePaths/excludePaths 白/黑名单与 prefixPaths）
  jwt-auth.ts       # 基于 jwt 的鉴权插件（requireRole/requirePermissions）
  req-id.ts         # 请求 ID 与响应耗时插件
  request-ip.ts     # 请求 IP 提取插件（默认取 x-forwarded-for / x-real-ip）
  static.ts         # 生产环境前端静态资源 + SPA fallback 插件
  timezone.ts       # 请求时区插件（Time-Zone 请求头，注入 timeZone/dayjs）
  utils/
    vary.ts         # Vary 响应头合并工具，包内共用，不对外导出
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/elysia-plugins run check

# 格式化
bun --filter=@pika/elysia-plugins run lint
```

## 相关规范

- i18n plugin 完整实现与 API 规范：`.agents/docs/server/i18n.md`。

## 约束

- **单一职责**：每个 plugin 只解决一类运行时问题。
- **配置驱动**：可复用行为通过 opts 暴露，app 专属配置（如 basePath、port）作为入参。
- **依赖收敛**：运行时依赖限定为宿主 app 提供的 `peerDependencies`（`elysia`、`dayjs`）与无法外置的依赖（`zod`、`@elysia/jwt`）。`dayjs` 必须走 peer。
- 不得依赖任何 `apps/*` 内部模块。
- 包内共用工具只通过相对路径内部引用，不对外导出。

## 命名约定

- **文件**: kebab-case（例如：`request-ip.ts`、`jwt-auth.ts`）
- **导出**: camelCase 命名 plugin 工厂；类型使用 PascalCase

## 导入 & 导出

```typescript
// 包内使用相对路径
import { Elysia } from 'elysia'
import { join } from 'node:path'

// 类型导入必须使用 `import type`
import type { ElysiaConfig } from 'elysia'
```

所有对外导出统一在 `src/index.ts` 中汇总。

## 添加新 plugin 步骤

1. 在 `src/<name>.ts` 中实现 plugin 工厂函数，导出 plugin 与必要的类型
2. 在 `src/index.ts` 中加 `export * from './<name>'`
3. 在目标 app 的 `package.json` 中通过 `"@pika/elysia-plugins": "workspace:*"` 引用
4. 在 `app.ts` 中 `app.use(<plugin>(...))`
