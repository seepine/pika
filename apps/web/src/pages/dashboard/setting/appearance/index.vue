<template>
  <div class="setting-appearance h-full flex flex-col">
    <!-- hideHeader 后由页面自渲染 header 与 content -->
    <g-layout-header></g-layout-header>

    <g-layout-content>
      <div class="flex flex-col gap-4">
        <c-cell-card align="start" :options="themeOptions"></c-cell-card>

        <c-cell-card :title="t('lightStyle')" align="start" :options="lightOptions"></c-cell-card>

        <c-cell-card :title="t('darkStyle')" align="start" :options="darkOptions"></c-cell-card>

        <div>
          <div class="px-2 pb-2 color-text-2 text-xs select-none">{{ t('preview') }}</div>
          <n-card content-class="py-2!">
            <appearance-preview :theme-style="preferenceStore.themeStyle" />
          </n-card>
        </div>
      </div>
    </g-layout-content>
  </div>
</template>
<script setup lang="tsx">
import type { NpCellGroupOption } from 'naive-plus'
import { NColorPicker, NIcon, NSlider, NTooltip } from 'naive-ui'
import { MAIN_BG_BLUR_MAX } from '@pika/shared'
import { useI18n } from 'vue-i18n'
import { i18nTitle } from '@/utils/i18n-title'
import ThemePreview from './components/theme-preview.vue'
import PrimaryColorPicker from './components/primary-color-picker.vue'
import BackgroundPicker from './components/background-picker.vue'
import AppearancePreview from './components/appearance-preview.vue'

definePage({
  meta: {
    title: i18nTitle('pageTitle.appearance'),
    // 页面自己渲染 g-layout-header / g-layout-content
    hideHeader: true,
  },
})

const { t } = useI18n()
const themeStore = useThemeStore()
const preferenceStore = usePreferenceStore()

/** 侧边栏颜色以空格分隔的 RGB 存储，颜色选择器使用 hex */
const rgbToHex = (rgb: string): string => {
  const parts = rgb.split(' ').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return '#000000'
  }
  return `#${parts
    .map((value) => Math.min(255, Math.max(0, value)).toString(16).padStart(2, '0'))
    .join('')}`
}

/** 侧边栏背景色预设色板，明亮与暗黑各一套 */
const sidebarSwatches: Record<'light' | 'dark', string[]> = {
  light: ['#ffffff', '#f7f7f9', '#faf8f3', '#eef4fb', '#eef7ea', '#fdf6e6', '#f2edfb'],
  dark: ['#151519', '#1c1c22', '#24242c', '#141a26', '#16221a', '#241a12', '#1d1726'],
}

const hexToRgb = (hex: string): string => {
  const value = hex.replace('#', '')
  if (value.length !== 6) {
    return '0 0 0'
  }
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16)).join(' ')
}

const renderSlider = (
  value: number,
  props: { min: number; max: number; step: number },
  format: (value: number) => string,
  onChange: (value: number) => void,
) => (
  <div class="flex min-h-[22.4px] flex-col md:flex-row md:items-center gap-2 md:gap-0">
    <NSlider class="w-30 md:w-40" value={value} {...props} onUpdateValue={onChange} />
    <span class="md:w-10 text-right color-text-2 text-xs">{format(value)}</span>
  </div>
)

const themeOptions = computed<NpCellGroupOption[]>(() => [
  {
    label: t('theme'),
    value: () => (
      <ThemePreview
        modelValue={themeStore.themeMode}
        onSelect={(value: ThemeMode) => themeStore.setTheme(value)}
      />
    ),
  },
  {
    label: t('primaryColor'),
    value: () => (
      <PrimaryColorPicker
        modelValue={themeStore.primaryColor}
        onSelect={(value: PrimaryColor) => themeStore.setPrimaryColor(value)}
      />
    ),
  },
])

const styleOptions = (mode: 'light' | 'dark'): NpCellGroupOption[] => {
  const style = preferenceStore.themeStyle[mode]
  const transparency = Number(style.sidebarBgTransparency)

  return [
    {
      label: t('sidebarBgColor'),
      value: () => (
        <NColorPicker
          class="w-24"
          size="small"
          modes={['hex']}
          showAlpha={false}
          swatches={sidebarSwatches[mode]}
          value={rgbToHex(style.sidebarBgColor)}
          onUpdateValue={(value: string) =>
            preferenceStore.setStyle(mode, { sidebarBgColor: hexToRgb(value) })
          }
        />
      ),
    },
    {
      label: t('sidebarBgTransparency'),
      value: () =>
        renderSlider(
          transparency,
          { min: 0, max: 1, step: 0.01 },
          (value) => `${Math.round(value * 100)}%`,
          (value) => preferenceStore.setStyle(mode, { sidebarBgTransparency: String(value) }),
        ),
    },
    {
      label: () => (
        <div class="flex items-center gap-1">
          <span>{t('background')}</span>
          <NTooltip contentClass="max-w-48">
            {{
              trigger: () => <NIcon class="i-mdi-information-outline color-text-2" />,
              default: () => t('backgroundTip'),
            }}
          </NTooltip>
        </div>
      ),
      value: () => (
        <BackgroundPicker
          mode={mode}
          type={style.mainBgType}
          url={style.mainBgImageUrl}
          onChangeType={(value: BackgroundType) =>
            preferenceStore.setStyle(mode, { mainBgType: value })
          }
          onChangeUrl={(value: string) => preferenceStore.setStyle(mode, { mainBgImageUrl: value })}
          onError={(message: string) => window.$message.error(message)}
        />
      ),
    },
    {
      label: t('mainBgBlur'),
      value: () =>
        renderSlider(
          style.mainBgBlur,
          { min: 0, max: MAIN_BG_BLUR_MAX, step: 1 },
          (value) => `${value}px`,
          (value) => preferenceStore.setStyle(mode, { mainBgBlur: value }),
        ),
    },
  ]
}

const lightOptions = computed<NpCellGroupOption[]>(() => styleOptions('light'))
const darkOptions = computed<NpCellGroupOption[]>(() => styleOptions('dark'))
</script>

<i18n lang="yaml">
zh:
  theme: 主题
  primaryColor: 主题色
  lightStyle: 明亮风格
  darkStyle: 暗黑风格
  sidebarBgColor: 侧边栏背景色
  sidebarBgTransparency: 侧边栏透明度
  background: 背景
  backgroundTip: 背景图仅在首页生效，避免影响其他页面内容可读性
  mainBgBlur: 背景模糊
  preview: 预览
en:
  theme: Theme
  primaryColor: Theme color
  lightStyle: Light style
  darkStyle: Dark style
  sidebarBgColor: Sidebar background color
  sidebarBgTransparency: Sidebar transparency
  background: Background
  backgroundTip: Background image only applies to the home page, keeping other pages readable
  mainBgBlur: Background blur
  preview: Preview
</i18n>
