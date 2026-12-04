# AGENTS.md - @pika/rate-limit

## 定位

与 web 框架无关的多窗口限流 helper：

- `rateLimit(cache, opts, key)`：多窗口（second/minute/minute10/hour/day）一次性检查，超限抛 `RateLimitError`
- `getRateLimitTimes(cache, key, seconds)`：单窗口查询，由调用方决定是否超限

HTTP 中间件属于 `@pika/elysia-plugins`，不要混入本包。Server 端在 `@/common/rate-limit.ts` 将 `RateLimitError` 转换为 `HttpError`。

## 技术栈

- **运行时依赖**：无（仅依赖调用方传入的 cache 实例）
- 兼容 Node 18+ / Bun

## 项目结构

```ini
src/
  index.ts      # 统一导出入口
  rate-limit.ts # rateLimit / getRateLimitTimes / RateLimitError
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/rate-limit run check

# 格式化
bun --filter=@pika/rate-limit run lint
```

## 约束

- **框架无关**：不 import 任何 web 框架（elysia / express / koa 等）。
- **错误中立**：抛 `RateLimitError` 而非 `HttpError`，由调用方转换为目标框架的错误类型。
- **配置驱动**：窗口配置通过 opts 暴露，**不要硬编码业务专属配置**（如 message）。
- **依赖收敛**：仅依赖调用方传入的 `RateLimitCache`，结构化类型 `{ get<T>, set<T> }` 兼容 `@seepine/cache`。
- 不得依赖任何 `apps/*` 内部模块。

## 命名约定

- **文件**: kebab-case（例如：`rate-limit.ts`）
- **导出**: camelCase（helper）+ PascalCase（类型/错误类）

## 导入 & 导出

```typescript
// 包内使用相对路径

// 类型导入必须使用 `import type`
import type { RateLimitCache, RateLimitOptions } from './rate-limit'
```

所有导出统一在 `src/index.ts` 中汇总。
