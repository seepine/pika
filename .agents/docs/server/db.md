# 数据库规范

## Schema

- 按模块在 `src/[moduleName]/schemas/` 中定义，如 `src/system/schemas/user.ts`
- 每个表都必须使用 `baseColumns(t)` 定义标准字段（id、createAt、updateAt 等）
- 导出 Drizzle Schema 转换的 ts 类型，如 `User` 和 `UserInsert`
- 主键使用 `varchar` 类型，日期使用 `dayjsType` 自定义类型
- `drizzle.config.ts` 的 `schema` 使用 glob `./src/*/schemas`，新增模块自动覆盖

## 时间字段

- 日期字段统一用 `dayjsType()`
- 写入与比较统一传 `Dayjs` 对象（来自 `@/common/dayjs` 的 `dayjs()`），禁止存格式化后的本地时间字符串

## Repository

- 按模块在 `src/[moduleName]/repositories/` 中定义，如 `src/system/repositories/user.ts`
- 命名使用 `单数表名 + Repository`（如 `UserRepository`），与 `schemas/<单数表名>.ts` 一一对应
- 导出为抽象类，方法均为静态方法
- 必须包含基础 CRUD 方法
- 通过 `useDb()`（来自 `@/common/db`）获取数据库实例

## 模糊查询

用户输入的模糊查询统一用 `likeEscape` / `ilikeEscape` 转义版，不要使用默认的 `like` / `ilike` 和手拼 `%`：

```ts
import { likeEscape } from '@/common/db/core/like'

.where(likeEscape(user.name, keyword))
```

- `likeEscape` / `ilikeEscape`：包含匹配（`%关键词%`）
- `likeEscapeLeft` / `ilikeEscapeLeft`：后缀匹配（`%关键词`）
- `likeEscapeRight` / `ilikeEscapeRight`：前缀匹配（`关键词%`）

`like` 区分大小写，`ilike` 忽略大小写；关键词中的 `%`、`_`、`\` 按字面量处理；精确匹配用 `eq`。

## 计数

统计总数统一用 `count()`（来自 `@/common/db/core/count`），不要手写 ``sql<number>`count(*)` ``：

```ts
import { count } from '@/common/db/core/count'

const [row] = await useDb().select(count()).from(user).where(where)
const total = Number(row?.count ?? 0)
```

## 时间查询与聚合

按天、按月等聚合查询统一用 `dayjs()` 算出时间边界，再用 `gte` / `lte` 构建 drizzle 条件，不要手写 `sql` 拼接时间字符串：

```ts
import { and, gte, lte } from 'drizzle-orm'
import { dayjs } from '@/common/dayjs'

const startTime = dayjs().startOf('day')
const endTime = dayjs().endOf('day')

const [row] = await useDb()
  .select(count())
  .from(userLoginLog)
  .where(and(gte(userLoginLog.createAt, startTime), lte(userLoginLog.createAt, endTime)))
```

- 天：`dayjs().startOf('day')` / `dayjs().endOf('day')`
- 月：`dayjs().startOf('month')` / `dayjs().endOf('month')`

## 事务

- 多条写入需要原子性时，统一用 `withTransaction`（来自 `@/common/db`）：

  ```ts
  await withTransaction(async () => {
    await UserRepository.save(user)
    await ConfigRepository.update(config)
  })
  ```

- 回调内的 `useDb()` 自动落到当前事务，Repository 无需传 `tx`。
- 不要使用 `useDb().transaction()` 另开连接。
- 事务内不要并发调用会开事务的方法，顺序执行：

  ```ts
  // ❌ A、B 内部各自开了事务
  await withTransaction(async () => {
    await Promise.all([A(), B()])
  })
  // ❌ 内存锁存在竞争问题
  await withTransaction(async () => {
    A()
    await cache.lock('key', () => B())
  })

  // ✅
  await withTransaction(async () => {
    await A()
    await B()
  })
  ```

- 嵌套调用降级为 savepoint（内层失败只回滚内层），`options` 只在最外层生效，其余情况被忽略并告警；非法入参在嵌套调用中同样立即报错。
- `retries` 仅对可重试错误（40001 序列化冲突 / 40P01 死锁）生效，必须是非负整数，默认 0；开启后回调必须可重放，事务内不能有外部副作用。
- `timeoutMs` 必须是正整数（毫秒），设置语句超时，仅 PostgreSQL 生效，PGlite 忽略。
