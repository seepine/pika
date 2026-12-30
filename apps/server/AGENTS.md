# AGENTS.md - Server

## 技术栈

- **框架**: Elysia
- **ORM**: Drizzle ORM
- **数据库**: PostgreSQL 或 PGlite
- **验证**: Zod
- **认证**: @elysia/jwt + `auth` 插件（`@/common/plugins/auth`）
- **API 文档**: @elysia/openapi
- **日志**: pino + pino-pretty
- **缓存**: @seepine/cache
- **ID 生成**: simple-flakeid
- **日期**: @pika/dayjs
- **邮件**: nodemailer

## 项目结构

```ini
common/             # 基础设施，与业务模块解耦
  cache.ts          # 缓存薄包装
  config.ts         # 配置（config-type.ts 提供类型）
  dayjs.ts          # 时间入口（统一使用 dayjs()）
  db/               # 数据库连接与事务（index.ts 统一出口）
  email.ts          # 邮件
  files.ts          # 文件服务
  hooks/            # 通用钩子，在 hooks/index.ts 导入注册
  locales/          # 基础设施字典（auth、zod 兜底文案）
  log.ts            # 日志
  plugins/          # 全局插件薄包装（i18n, timezone, auth, global-context）
  rate-limit.ts     # 多窗口限流
  snowflake.ts      # ID 生成
  utils/            # 辅助工具
  zod.ts            # Zod 扩展
src/                # 业务模块
  index.ts          # 入口点
  app.ts            # Elysia 顶层装配，挂载各 module 的 app
  system/           # system 模块（prefix: /system）
  demo/             # demo 模块（prefix: /demo），示例与健康检查
  [moduleName]/     # 新增模块按统一约定扩充（详见 .agents/docs/server/modules.md）
drizzle/            # 数据库迁移文件
public/             # 静态资源
```

## 常用命令

```bash
# 开发
bun run dev              # 启动开发服务器

# 构建（由 @pika/bun-plugins 的 pika-build CLI 提供）
bun run build            # 编译为单文件可执行程序
bun run build --js       # 构建 js 产物

# 测试
bun test                 # 运行所有测试（apps/server 内）
bun run test:server      # 在仓库根目录运行 server 测试

# 代码检查
bun run check            # 使用 Prettier 和 tsc 检查代码格式

# 代码修复
bun run lint             # 使用 Prettier 格式化所有文件

# 数据库
bun run db:gen           # 根据 schema 生成迁移文件
bun run db:kit           # 打开 drizzle-kit 交互命令
```

### 运行时 & 工具

- **仅使用 Bun** - 严禁使用 npm, pnpm, 或 yarn
- Bun 自动加载 `.env` 文件 - 不要使用 dotenv
- 所有系统方法优先使用 Bun 的 API，例如 `Bun.file` 而非 `node:fs`

### 命名约定

- **文件**: kebab-case（例如：`auth.ts`、`error-handler.ts`）
- **类**: PascalCase (例如：`AuthService`, `Users`)
- **变量/函数**: camelCase (例如：`userService`, `handleError`)
- **数据库**: snake_case（通过 `drizzle-orm/pg-core` 的 `snakeCase.table` 定义表与列名）
- **类型/接口**: PascalCase 使用描述性名称
- **常量**: UPPER_SNAKE_CASE 用于真正的常量

### 导入 & 模块风格

```typescript
// 外部依赖优先
import { Elysia } from 'elysia'

// 内部绝对导入：@/common/* 指向基础设施，@/* 指向 src/ 下的业务模块
import { log } from '@/common/log'
import { UserApi } from '@/system/apis/user'

// 类型导入必须使用 `import type`
import type { JwtPayload } from '@/common/plugins/auth'
```

未使用的导入必须移除。

## 专项规范

- 模块：`.agents/docs/server/modules.md`
- 路由：`.agents/docs/server/routes.md`
- 业务逻辑：`.agents/docs/server/services.md`
- 安全：`.agents/docs/server/security.md`
- 国际化：`.agents/docs/server/i18n.md`
- 时区：`.agents/docs/server/timezone.md`
- 数据库：`.agents/docs/server/db.md`
- 钩子：`.agents/docs/server/hooks.md`

## 测试

测试文件与被测代码就近存放，不使用顶层 `test/` 目录。

- **common**：与源文件同名、同目录，如 `common/utils/crypto.test.ts`
- **业务模块**：统一放在 `src/<module>/__test__/`，内部镜像源码目录，如 `src/system/__test__/routes/admin/user.test.ts`
- **场景细分**：同一源文件有多个场景时追加后缀，如 `routes/user-email.test.ts`
