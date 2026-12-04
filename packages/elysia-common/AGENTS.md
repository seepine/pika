# AGENTS.md - @pika/elysia-common

## 定位

Elysia server 启动所需的**通用基础设施**，供多个 server 复用：

- `createLogger`：pino + pino-pretty 日志实例工厂
- `createSnowflake`：雪花 ID 生成器工厂
- `sendMail`：基于 nodemailer 的邮件发送纯函数
- `createFilesService`：基于 files-sdk 的文件上传/下载服务工厂

HTTP 中间件属于 `@pika/elysia-plugins`，应用生命周期属于 `@pika/elysia-hook`，不要混入本包。

## 技术栈

- **运行时依赖**：`pino`、`pino-pretty`、`simple-flakeid`、`nodemailer`、`files-sdk`
- 兼容 Bun（使用 `Bun.env` 读取环境变量）
- **不依赖 Elysia**

## 项目结构

```ini
src/
  index.ts      # 统一导出入口
  logger.ts     # createLogger
  snowflake.ts  # createSnowflake
  email.ts      # sendMail
  files.ts      # createFilesService
  utils/
    path.ts     # resolvePath
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/elysia-common run check

# 测试
bun --cwd=packages/elysia-common test

# 格式化
bun --filter=@pika/elysia-common run lint
```

## 约束

### 依赖注入

所有跨包依赖通过**参数注入**（工厂模式）或**结构化类型**传入，不得耦合 app：

| 模块                 | 注入内容                                          |
| -------------------- | ------------------------------------------------- |
| `createLogger`       | `{ level, mode, filePath? }`                      |
| `createSnowflake`    | `{ cache, onShutdown, env?, log? }`               |
| `sendMail`           | `(mailConfig, { to, subject, text, tip? }, log?)` |
| `createFilesService` | `{ getFileConfig, t, ErrorClass, filePath }`      |

### 框架中立

不 import 任何 web 框架（elysia / express / koa 等）。

### 错误中立

包内不抛特定框架的异常（如 `HttpError`），调用方通过 `ErrorClass` 注入目标框架的错误类。

### 依赖收敛

不得依赖任何 `apps/*` 内部模块，仅依赖第三方库与 Bun 标准 API。

## 命名约定

- **文件**: kebab-case（例如：`snowflake.ts`、`files.ts`）
- **导出**:
  - 工厂函数 / 纯函数使用 camelCase（如 `createLogger`、`sendMail`）
  - 类型 / 接口使用 PascalCase（如 `SnowflakeDeps`、`MailConfig`）

## 导入 & 导出

```typescript
// 包内使用相对路径
import { pino } from 'pino'

// 类型导入必须使用 import type
import type { SnowflakeDeps } from './snowflake'
```

所有导出统一在 `src/index.ts` 中汇总。

## 添加新模块步骤

1. 在 `src/<name>.ts` 中实现工厂/纯函数，所有外部依赖通过参数注入
2. 在 `src/index.ts` 中加 `export * from './<name>'`
3. 在 `package.json` 添加该模块需要的运行时依赖
4. 在调用方 `apps/*/package.json` 通过 `"@pika/elysia-common": "workspace:*"` 引用
