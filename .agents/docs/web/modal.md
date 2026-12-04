# Web Modal 弹窗规范

弹窗基于 Naive UI 的 `NModal`，宽度写法统一如下。

## 宽度写在 `class` 上

`preset="card"` 的弹窗必须用 `class` 显式设置宽度：

```vue
<n-modal
  v-model:show="visible"
  preset="card"
  class="w-[94vw] xs:w-[420px] md:w-[460px]"
  title="标题"
>
  ...
</n-modal>
```

```tsx
modal.create({
  preset: 'card',
  class: 'w-[94vw] xs:w-[420px] md:w-[460px]',
  title: t('title'),
  content: () => <NpForm ... />,
})
```

推荐宽度组合：

| 场景                | 写法                                 |
| ------------------- | ------------------------------------ |
| 普通表单 / 确认卡片 | `w-[94vw] xs:w-[420px] md:w-[460px]` |
| 内容较多的卡片      | `w-[94vw] xs:w-[480px] md:w-[560px]` |
| 仅桌面端固定宽度    | `w-[94vw] md:w-[460px]`              |

- `w-[94vw]`：移动端留出左右边距。
- 断点：`xs` 为 480px、`md` 为 768px。
- 宽度类必须显式写出，不能省略。

## 禁止写法

| 禁止                         | 正确                            |
| ---------------------------- | ------------------------------- |
| `content-class="w-[460px]"`  | `class="w-[94vw] xs:w-[460px]"` |
| `style="width: 420px"`       | `class="w-[94vw] xs:w-[420px]"` |
| `:style="{ width: 'auto' }"` | 使用 `:class` 按状态切换宽度    |

- `content-class` 只用于调整内容区样式（如 `content-class="pb-0!"`），不用于宽度。
- 动态宽度用 `:class`，不要用 `:style`：

  ```vue
  <n-modal preset="card" :class="wide ? 'w-[94vw] md:w-[640px]' : 'w-[94vw] md:w-[460px]'">
  ```

## 不同 preset

- `preset="card"`：必须显式设置宽度。
- `preset="confirm" | "dialog"`：自带宽度，通常无需设置；需要覆盖时同样写在 `class` 上，必要时加 `!`（如 `w-[420px]!`）。
- 不写 `preset`：在默认插槽的第一个子节点上控制宽度，或优先改用 `preset="card"`。

## 弹窗内部

内部表单、列表等元素使用 `w-full` 填满内容区，不要再写固定宽度：

```vue
<n-modal preset="card" class="w-[94vw] xs:w-[420px] md:w-[460px]">
  <n-form class="w-full">...</n-form>
</n-modal>
```

## 检查清单

- [ ] `preset="card"` 的弹窗设置了 `class` 宽度，且包含移动端 `w-[94vw]`。
- [ ] 宽度没有写在 `content-class` 上。
- [ ] 宽度没有写在 `style` / `:style` 上。
- [ ] 没有使用 `width: auto` 让内容决定弹窗宽度。
- [ ] 弹窗内部元素使用 `w-full` 自适应。
