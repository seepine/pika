# AGENTS.md - @pika/elysia-hook

## 定位

Elysia 应用生命周期管理：

- `onStartBefore` / `onStart` / `onShutdownBefore` / `onShutdown`：注册启动 / 关闭钩子
- `HookOrder`：钩子执行顺序预设（`First` / `Early` / `Default` / `Late` / `Last`），禁止手写魔法数字，必要时基于预设加减整数
- `triggerOnStartBefore` / `triggerOnStart` / `triggerOnShutdownBefore` / `triggerOnShutdown`：触发钩子队列
- `gracefulShutdown`：监听 SIGTERM / SIGINT，幂等注册

HTTP 中间件属于 `@pika/elysia-plugins`，不要混入本包。

## 技术栈

- **运行时依赖**：无（仅依赖 `node:process`）
- 兼容 Node 18+ / Bun

## 项目结构

```ini
src/
  index.ts      # 统一导出入口
  lifecycle.ts  # 启动/关闭钩子队列 + graceful shutdown
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/elysia-hook run check

# 格式化
bun --filter=@pika/elysia-hook run lint
```

## 约束

- **单一职责**：仅提供应用生命周期工具，不混入 HTTP 中间件、Elysia 路由等。
- **重复注册安全**：重复注册 hook 或 shutdown 监听器不得产生副作用。
- **跨框架**：不依赖任何 web 框架，可独立使用。
- 不得依赖任何 `apps/*` 内部模块，仅依赖 Node/Bun 标准 API。

## 命名约定

- **文件**: kebab-case（例如：`lifecycle.ts`）
- **导出**: camelCase

## 导入 & 导出

```typescript
// 包内使用相对路径
import { onStart } from './lifecycle'

// 类型导入必须使用 `import type`
```

所有导出统一在 `src/index.ts` 中汇总。
