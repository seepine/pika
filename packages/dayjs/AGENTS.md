# AGENTS.md - @pika/dayjs

## 定位

前后端统一的 dayjs 封装，提供带时区的时间构造与解析：

- `dayjsTz(date?, timeZone?, format?)`：在指定时区构建 dayjs 对象，时区缺省/非法时回退服务器时区
- `isDayjs` / `Dayjs` / `DayjsInput`：类型判断与类型导出
- `resolveTimeZone` / `defaultTimeZone` / `TIME_ZONE_HEADER`：时区解析与请求头常量

包内已执行 `dayjs.extend(utc)` 与 `dayjs.extend(timezone)`，业务方无需重复扩展。

## 约束

- **禁止绕过**：不得直接 `import 'dayjs'`，统一从本包导入。
- **不导出裸 dayjs**：本包不导出 `dayjs()` 函数。
- **按需导出**：只从包入口导出外部使用的 API，内部工具不对外暴露。
- **框架无关**：不依赖 Elysia / Vue 等任何框架

## 项目结构

```ini
src/
  index.ts      # 统一导出入口
  timezone.ts   # 时区工具
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/dayjs run check

# 格式化
bun --filter=@pika/dayjs run lint
```
