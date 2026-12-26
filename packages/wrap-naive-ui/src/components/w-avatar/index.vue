<template>
  <NAvatar
    v-if="url"
    :src="url"
    :size="merged.size"
    :round="merged.round"
    :lazy="merged.lazy"
    object-fit="cover"
    :style="`min-width:${merged.size}px`"
  />
  <NAvatar
    v-else
    class="w-avatar-text"
    :size="merged.size"
    :round="merged.round"
    :color="bgColor"
    :style="`min-width:${merged.size}px;font-size:${fontSizePx}px`"
  >
    {{ compText }}
  </NAvatar>
</template>

<script setup lang="ts">
import { NAvatar } from 'naive-ui'
import { computed } from 'vue'
import { useMergedProps } from '../../use-merged-props'
import { WAvatarColors, WAvatarFallbackColor } from './colors'
import { WAvatarDefaults, type WAvatarProps } from './prop'

// Boolean 类型 prop 显式声明 undefined，否则未传时会被 Vue 置为 false，覆盖 provider
const defaultProps = withDefaults(defineProps<WAvatarProps>(), {
  round: undefined,
  lazy: undefined,
})

const merged = useMergedProps<WAvatarProps>('Avatar', WAvatarDefaults, defaultProps)

const url = computed<string | undefined>(() => {
  const src = merged.value.src
  if (!src) {
    return undefined
  }
  // 绝对地址（http/https、协议相对、data、blob）直接使用，相对路径拼接 baseUrl 前缀
  if (/^(?:https?:\/\/|\/\/|data:|blob:)/i.test(src)) {
    return src
  }
  const base = merged.value.baseUrl
  return base ? `${base}${src}` : src
})

// 根据 text/textMaxChars/textCase 计算需要展示的字符
const compText = computed<string>(() => {
  const t = merged.value.text
  if (!t) {
    return ''
  }
  const sliced = t.slice(0, merged.value.textMaxChars)
  const cs = merged.value.textCase
  if (cs === 'default') {
    return sliced
  }
  if (cs === 'lower') {
    return sliced.toLowerCase()
  }
  return sliced.toUpperCase()
})

// 未指定 color 时按 text 哈希派生稳定颜色
const bgColor = computed<string | undefined>(() => {
  const c = merged.value.color
  if (c) {
    return c
  }
  const isDefaultText = merged.value.text?.toLowerCase() === 'default'
  const seed = compText.value
  // 默认文案或无可用文案时用灰色
  if (isDefaultText || !seed) {
    return WAvatarFallbackColor
  }
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return WAvatarColors[(hash >>> 0) % WAvatarColors.length]!
})

const fontSizePx = computed(() => {
  const f = merged.value.fontSize
  if (f) {
    return f
  }
  const s = merged.value.size
  if (s === 'small') {
    return 12
  }
  if (s === 'medium') {
    return 16
  }
  if (s === 'large') {
    return 20
  }
  if (typeof s === 'number') {
    return (s * 2) / 5
  }
  return 16
})
</script>

<style lang="scss" scoped>
/* 居中改用 flex，避免拖拽库清空后代 transform 后文字跑偏 */
.w-avatar-text {
  align-items: center;
  justify-content: center;

  /* 不写死类名前缀，兼容 n-config-provider 的 cls-prefix */
  :deep([class*='avatar__text']) {
    position: static;
    transform: none !important;
  }
}
</style>
