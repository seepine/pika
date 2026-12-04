# Hooks 规范

## 位置

```ini
common/hooks/             # 通用与基础设施钩子
  index.ts                # 注册入口
  init-common.ts
  db.ts
src/
  [moduleName]/
    hooks/                # 模块自己的钩子
      index.ts            # 注册入口
      init-db-data.ts
    app.ts                # 模块入口，import './hooks'
```

- 通用能力（数据库、缓存、ID 生成等）的钩子放 `common/hooks/`。
- 只服务于某个业务模块的钩子放 `src/[moduleName]/hooks/`。
- 新增 hook 文件后必须在同级 `index.ts` 中 `import`，否则不会注册。

## 注册入口

| 归属                      | 注册文件                          | 由谁导入                                    |
| ------------------------- | --------------------------------- | ------------------------------------------- |
| `common/hooks/`           | `common/hooks/index.ts`           | `src/app.ts` 中的 `import '@/common/hooks'` |
| `src/[moduleName]/hooks/` | `src/[moduleName]/hooks/index.ts` | 模块 `app.ts` 中的 `import './hooks'`       |

模块钩子不要在 `src/app.ts` 中重复导入。

## 钩子类型

| 钩子               | 执行时机                            |
| ------------------ | ----------------------------------- |
| `onStartBefore`    | 应用启动前，Elysia 实例注册路由之前 |
| `onStart`          | 应用启动时，Elysia 实例已注册路由   |
| `onShutdownBefore` | 应用关闭前                          |
| `onShutdown`       | 应用关闭后                          |

## 使用示例

```typescript
import { HookOrder, onShutdown, onStart } from '@pika/elysia-hook'

onStart(async () => {
  // 启动时执行
}, HookOrder.Early)

onShutdown(async () => {
  // 关闭后执行
})
```

## 执行顺序

- 队列按 `order` 升序执行，相同 `order` 按注册顺序执行；未传 `sort` 时使用 `HookOrder.Default`。
- 优先使用 `HookOrder` 预设，或基于预设加减（如 `HookOrder.First + 5`），不要手写魔法数字：

| 预设                | 用途                       |
| ------------------- | -------------------------- |
| `HookOrder.First`   | 无外部依赖的基础设施初始化 |
| `HookOrder.Early`   | 数据库连接与迁移等基础依赖 |
| `HookOrder.Default` | 业务模块自身的钩子（默认） |
| `HookOrder.Late`    | 业务钩子之后的收尾逻辑     |
| `HookOrder.Last`    | 最后执行                   |

对应本项目的分层：

- `common/hooks/` 用 `First` / `Early`
- `src/[moduleName]/hooks/` 用 `Default`
- 同一模块内需要细分时用 `Late` 或自定义整数

`sort` 只接受整数。

## 新增钩子步骤

1. 在 `common/hooks/` 或 `src/[moduleName]/hooks/` 下新建 kebab-case 文件，如 `init-db-data.ts`。
2. 调用 `onStartBefore` / `onStart` / `onShutdownBefore` / `onShutdown` 注册逻辑，需要控制先后时传入 `HookOrder` 预设。
3. 在同级 `index.ts` 中 `import './<文件名>'`。
