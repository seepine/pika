# AGENTS.md - Web

## 技术栈

- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite 8
- **UI 组件库**: Naive UI + Naive Plus
- **CSS 方案**: UnoCSS + Sass
- **状态管理**: Pinia 4
- **路由**: Vue Router 5（基于文件的自动路由）
- **请求库**: Alova
- **国际化**: Vue I18n + @intlify/unplugin-vue-i18n
- **其他依赖**: @pika/dayjs、es-toolkit

## 项目结构

```ini
src/
├── api/          # 接口相关，通过 Alova 从后端 openapi 自动生成，不应修改
├── assets/       # 全局样式
├── components/   # 通用组件
├── composables/  # 可复用的组合式函数
├── layouts/      # 布局组件（default、admin）
├── locales/      # 仅存放跨文件公共文案和必须全局解析的语言资源
├── pages/        # 页面（自动生成根路径路由）
├── router/       # 路由配置与布局绑定
├── stores/       # Pinia 状态模块（user、menu、theme）
├── utils/        # 工具函数
├── App.vue       # 根组件
├── main.ts       # 入口文件
└── env.d.ts      # 环境类型声明
```

## 常用命令

```bash
bun dev              # 启动开发服务器
bun run check        # 检查
bun run lint         # 修复
bun run build        # 构建
```

## 路由规则

- `src/pages/` 下的 `.vue` 文件自动生成根路径路由（如 `/login`）。
- `src/views/` 下的 `.vue` 文件自动生成带 `views/` 前缀的路由（如 `/views/dashboard`）。
- `**/components/*` 目录下的文件不生成路由。

## 代码规范

- 未使用变量以 `_` 开头可豁免（如 `_unused`）。
- Vue 组件允许单词命名（如 `index.vue`）。
- 路径别名：`@` 指向 `src/`。
- Vue 组件使用 `<script setup lang="ts">` + Composition API。
- 自动导入已启用：`vue`、`pinia`、`vue-router` 的常用 API 无需手动 import。
- 状态模块在 `src/stores/` 下，按功能拆分子目录。
- `src/api/` 由 openapi-generator vite 插件自动生成，不手动修改。
- 时间处理统一用 `@/utils/dayjs` 的 `dayjs()`。

## 国际化

- 页面或组件专用文案使用局部 `<i18n lang="yaml">`。
- TS、TSX、hook 或 store 专用文案在原文件内使用 `isolated` messages。
- `src/locales/*.json` 只存放跨文件公共文案和必须全局解析的内容。
- 完整规范：[`../../.agents/docs/web/i18n.md`](../../.agents/docs/web/i18n.md)。

## 组件使用

- Naive UI 组件已通过 `unplugin-vue-components` 自动注册，直接使用。
- 优先使用 NaivePlus 组件：按钮、表单等场景使用 `np-button`、`np-form`。

## 弹窗

- `preset="card"` 的弹窗必须用 `class` 显式设置宽度（如 `class="w-[94vw] xs:w-[420px] md:w-[460px]"`），不要写在 `content-class` 或 `style` 上。
- 完整规范：[`../../.agents/docs/web/modal.md`](../../.agents/docs/web/modal.md)。

## 布局

- `classic` layout：管理页面后台使用，提供 `c-layout-header` 自定义 header。
- `liquid-glass` layout：普通用户页面使用，提供 `g-layout-header` 和 `g-layout-content`，示例参考 `pages/dashboard/setting/appearance/index.vue`。
