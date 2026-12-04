# Server 时区规范

## 注册

插件实例位于 `apps/server/common/plugins/timezone.ts`，由 `src/app.ts` 启动时 `.use(timezonePlugin)` 挂载一次：

```ts
import { globalContextPlugin } from '@/common/plugins/global-context'
import { i18nPlugin } from '@/common/plugins/i18n'
import { timezonePlugin } from '@/common/plugins/timezone'

new Elysia().use(i18nPlugin).use(globalContextPlugin).use(timezonePlugin)
```

顺序不可颠倒：`timezonePlugin` 必须在 `globalContextPlugin` 之后。

## 可用字段

| 字段       | 说明                                                            |
| ---------- | --------------------------------------------------------------- |
| `timeZone` | 当前请求时区，来自 `Time-Zone` 请求头，缺失或非法时为服务器时区 |
| `dayjs`    | 按当前请求时区构建时间的函数，替代业务代码中的 `dayjs()`        |

```ts
.get('/demo/time', ({ timeZone, dayjs }) => ({
  timeZone,
  now: dayjs().format('YYYY-MM-DD HH:mm:ss'),
}))
```

响应会带上 `Vary: Time-Zone`（与 i18n 的 `Vary: Accept-Language` 合并），避免缓存层串时区。

## 时间解析语义

`dayjs(date, format?)` 与 `dayjsTz(date, timeZone?, format?)` 语义一致：

| 入参                                      | 语义                                                |
| ----------------------------------------- | --------------------------------------------------- |
| 无参数 / `Date` / 时间戳                  | 当前时刻，换算到目标时区                            |
| 纯数字字符串（11 位及以上毫秒，10 位秒）  | 按时间戳处理，如 `'1704067200000'` / `'1704067200'` |
| 带偏移量字符串（`...Z`、`+08:00`）        | 确定时刻，换算到目标时区；`format` 不参与解析       |
| 不带偏移量字符串（`2024-01-01 08:00:00`） | 按目标时区本地时间解析；传 `format` 时按该格式解析  |

带偏移量的字符串必须换算，不能按本地时间解析，避免数据库返回的 ISO 时间被错位。

## 使用约定

- 需要「当前时间」「按用户时区格式化」时，使用 Context 中的 `dayjs`，不要直接用 `dayjs()`。
- 写入数据库统一传 `dayjs()`（`Dayjs` 对象），由 `dayjsType` 序列化为 ISO 字符串存储，禁止存格式化后的本地时间字符串。
- 只有展示、按天统计、按用户本地零点等场景才需要区分时区。
- 请求外（定时任务、脚本）使用 `dayjsTz(date, timeZone)`，显式传入时区。

```ts
import { dayjsTz } from '@/common/plugins/timezone'

const dayStart = dayjsTz(Date.now(), 'Asia/Shanghai').startOf('day')
```

## 客户端配合

所有客户端（Web、桌面、移动端）在每次请求时通过 `Time-Zone` 请求头上报 IANA 时区（如 `Asia/Shanghai`），缺失或非法时服务端回退到服务器时区。

时区属于设备偏好，由客户端自行保存，服务端不做持久化。

## 提交前检查

1. 用户时区相关的展示/计算使用 Context 中的 `dayjs`，没有直接调用 `dayjs()`。
2. 数据库写入的是 `dayjs()`（`Dayjs` 对象），不是格式化后的本地时间字符串。
3. 新增时区行为包含「指定时区」「缺失时区」「非法时区」三类测试。
