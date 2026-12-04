# AGENTS.md - @pika/elysia-openapi

## 定位

基于 `@elysia/openapi` + Scalar 的 Elysia OpenAPI 文档插件。

通用 HTTP 中间件属于 `@pika/elysia-plugins`，不要混入本包。

## 技术栈

- **运行时依赖**：`elysia`、`@elysia/openapi`、`zod`
- Bun 平台 API 通过 `@types/bun` 提示

## 项目结构

```ini
src/
  index.ts    # 统一导出入口
  openapi.ts  # openapiPlugin 与相关 opts 类型
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/elysia-openapi run check

# 格式化
bun --filter=@pika/elysia-openapi run lint
```

## 约束

- **单一职责**：仅提供 OpenAPI 文档生成插件，不混入其它中间件。
- **依赖收敛**：仅依赖 `elysia` / `@elysia/openapi` / `zod`。
- **配置驱动**：所有 UI / Scalar 选项通过 opts 暴露，**不要硬编码业务专属配置**（如 title、version）。
- 不得依赖任何 `apps/*` 内部模块。

## 命名约定

- **文件**: kebab-case（例如：`openapi.ts`）
- **导出**: camelCase 命名 plugin 工厂；类型使用 PascalCase

## 导入 & 导出

```typescript
// 包内使用相对路径
import { openapi } from '@elysia/openapi'

// 类型导入必须使用 `import type`
```

所有导出统一在 `src/index.ts` 中汇总。
