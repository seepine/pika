# AGENTS.md - @pika/bun-plugins

## 定位

`bun build` 流程中复用的 Bun bundler plugin 集合，并提供 server 构建 CLI（`pika-build`）。**仅用于构建时**，不参与运行时代码。

Elysia HTTP 中间件属于 `@pika/elysia-plugins`，不要混入本包。

## 技术栈

- **Bun bundler plugin** (`BunPlugin`)，依赖 `@types/bun`
- **CLI 参数解析**使用 `commander`

## 项目结构

```ini
src/
  index.ts                  # 统一导出入口
  assets-plugin.ts          # 资源拷贝 / 内嵌
  canvaskit-embed-plugin.ts # 内嵌 canvaskit-wasm
  cli/
    build.ts                # 构建 CLI（`bin: pika-build`）
```

## 常用命令

```bash
# 检查 (tsc + prettier)
bun --filter=@pika/bun-plugins run check

# 格式化
bun --filter=@pika/bun-plugins run lint
```

## 构建 CLI

`src/cli/build.ts` 通过 `bin` 暴露为 `pika-build`，在目标 app 目录（cwd）执行：

```bash
pika-build                                             # 编译为单文件可执行程序
pika-build --js                                        # 构建 js 产物
pika-build --target=bun-linux-x64 --name=pika --embed-web  # 交叉编译并内嵌 web 产物
```

- 约定：入口 `src/index.ts`、输出 `dist`、资源 `public` + `drizzle`、web 产物 `../web/dist`
- app 侧声明 `"@pika/bun-plugins": "workspace:*"` 后，scripts 中直接调用 `pika-build`

## 约束

- **模式无关**：plugin 改写 JS 源码的策略应同时适用于 `--compile` 和 `--js`，不要在 plugin 内部分辨构建模式。
- **单一职责**：每个 plugin 只解决一个具体的打包期问题。
- 仅依赖 node 标准库、`commander` 与 `@types/bun`，不得依赖 `apps/*` 内部模块。

## 命名约定

- **文件**: kebab-case（例如：`canvaskit-embed-plugin.ts`）
- **导出**: camelCase 命名 plugin / 工具函数

## 导入 & 导出

```typescript
// 包内使用相对路径
import type { BunPlugin } from 'bun'
import { readFile } from 'node:fs/promises'
```

所有导出统一在 `src/index.ts` 中汇总。

## 添加新 plugin 步骤

1. 在 `src/<name>.ts` 中实现 `BunPlugin`，导出 plugin / 辅助函数
2. 在 `src/index.ts` 中加 `export * from './<name>'`
3. 在目标 app 的 `package.json` 中通过 `"@pika/bun-plugins": "workspace:*"` 引用
4. 在对应 `build.ts` 中 `import { <plugin> } from '@pika/bun-plugins'`，加入 `plugins: [<plugin>]`
