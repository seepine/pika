# Web Modal 弹窗规范

本项目弹窗基于 Naive UI 的 `NModal`，本文约定弹窗宽度的写法，避免出现「卡片占满屏幕」「宽度随内容跳动」「内容区与卡片错位」等问题。

## 一、宽度写在 `class` 上

`NModal` 的 `class`、`style` 等属性会透传到弹窗卡片根元素（`preset="card"` 时为 `NCard`，`preset="confirm" | "dialog"` 时为 `NDialog`）。因此**宽度必须写在 `NModal` 的 `class` 上**：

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

- `w-[94vw]`：移动端留出左右边距，避免贴边或横向溢出。
- `xs` 为 480px、`md` 为 768px。
- 宽度类必须显式写出，**不能省略**。

## 二、不要写在 `content-class` 上

`content-class` 只作用于卡片**内容区**，不会改变卡片本身的宽度。

```vue
<!-- 错误：卡片仍然全宽，只有内容区变窄，标题/底部按钮与内容错位 -->
<n-modal preset="card" content-class="w-[460px]">...</n-modal>

<!-- 正确：宽度作用于卡片根元素 -->
<n-modal preset="card" class="w-[94vw] xs:w-[460px]">...</n-modal>
```

`content-class` 只用于调整内容区样式，例如去掉底部内边距：

```vue
<n-modal preset="card" class="w-[94vw] xs:w-[460px]" content-class="pb-0!">...</n-modal>
```

## 三、不要用 `style` 控制宽度

`style` 是内联样式，优先级高于 `class`，会导致：

- 响应式断点失效（`md:`、`xs:` 被内联宽度覆盖）；
- 后续再写 `class` 宽度不生效；
- 写 `width: auto` 时卡片按内容收缩，宽度随内容长短跳动。

```vue
<!-- 错误 -->
<n-modal preset="card" style="width: 420px">...</n-modal>
<n-modal preset="card" :style="{ width: 'auto' }">...</n-modal>

<!-- 正确 -->
<n-modal preset="card" class="w-[94vw] xs:w-[420px]">...</n-modal>
```

需要根据状态动态改变宽度时，使用 `:class`，不要用 `:style`：

```vue
<n-modal preset="card" :class="wide ? 'w-[94vw] md:w-[640px]' : 'w-[94vw] md:w-[460px]'">
```

## 四、不同 preset 的默认宽度

- `preset="card"`：**必须显式设置宽度**。
- `preset="confirm" | "dialog"`：`NDialog` 自带 `width: 446px; max-width: calc(100vw - 32px)`，通常无需设置；需要覆盖时同样写在 `class` 上，必要时加 `!` 提升优先级（如 `w-[420px]!`）。
- 不写 `preset`：`class` 会透传到默认插槽的第一个子节点，需要在该根节点上控制宽度，或优先改用 `preset="card"`。

## 五、弹窗内部宽度

弹窗内部的表单、列表等元素使用 `w-full` 填满卡片内容区，不要再写固定宽度：

```vue
<n-modal preset="card" class="w-[94vw] xs:w-[420px] md:w-[460px]">
  <n-form class="w-full">...</n-form>
</n-modal>
```

## 六、检查清单

新增或修改弹窗时确认：

- [ ] `preset="card"` 的弹窗设置了 `class` 宽度，且包含移动端 `w-[94vw]`。
- [ ] 宽度没有写在 `content-class` 上。
- [ ] 宽度没有写在 `style` / `:style` 上。
- [ ] 没有使用 `width: auto` 让内容决定弹窗宽度。
- [ ] 弹窗内部元素使用 `w-full` 自适应，而不是写死宽度。
