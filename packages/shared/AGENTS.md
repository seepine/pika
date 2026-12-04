# AGENTS.md - @pika/shared

## 定位

前后端共用的共享模块，存放跨运行时（Node / Bun / 浏览器）通用的工具函数与校验逻辑。

## 依赖约束

- **纯 TypeScript**，仅允许 `es-toolkit` 这类不绑定运行时的纯工具库
- 禁止导入带平台 API 的依赖与 `apps/*` 内部模块

## 项目结构

```ini
src/
  index.ts      # 统一导出入口
  appearance.ts # 外观风格共享常量 (BACKGROUND_TYPES, MAIN_BG_BLUR_MAX)
  strings.ts    # 字符串工具 (Strings)
  validate.ts   # 通用校验 (isNickname, isPassword, isEmail, validateEmail)
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/shared run check

# 格式化
bun --filter=@pika/shared run lint
```

## 跨运行时约束

**必须保持跨运行时兼容**，**禁止**使用以下平台特有 API：

- Node 特有：`node:*` 内置模块（如 `node:crypto`、`node:fs`）
- Bun 特有：`Bun.*` API（如 `Bun.password`）
- DOM 特有：`window`、`document` 等

仅可使用标准 ECMAScript 与 Web 标准 API（如 `globalThis.crypto`）。依赖特定运行时的工具不要放入 shared，应保留在各 app 内部。

## 命名约定

- **文件**: kebab-case（例如：`strings.ts`、`validate.ts`）
- **类**: PascalCase（例如：`Strings`）
- **变量/函数**: camelCase（例如：`isNickname`）
- **常量**: UPPER_SNAKE_CASE（例如：`VALIDATE_EMAIL`）

## 导入 & 导出

```typescript
// 内部引用使用相对路径
import { isEmail } from './validate'

// 类型导入必须使用 `import type`
import type { Foo } from './foo'
```

所有导出统一在 `src/index.ts` 中汇总（`export * from './<name>'`）。

## 添加新工具步骤

1. 创建 `src/<name>.ts` 文件，保持跨运行时兼容
2. 在 `src/index.ts` 中导出
3. 提供完整的中文注释（用途、参数、返回值）
