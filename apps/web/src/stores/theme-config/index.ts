import {
  darkTheme,
  dateEnUS,
  dateZhCN,
  enUS,
  lightTheme,
  zhCN,
  type ConfigProviderProps,
  type GlobalComponentConfig,
  type GlobalThemeOverrides,
} from 'naive-ui'
import { defineStore } from 'pinia'
import { toMerged } from 'es-toolkit'

// 需要统一设置 size 的组件
const SIZE_COMPONENTS: Array<keyof GlobalComponentConfig> = [
  'AutoComplete',
  'Button',
  'Card',
  'Cascader',
  'Checkbox',
  'ColorPicker',
  'DataTable',
  'Descriptions',
  'Dropdown',
  'DynamicTags',
  'Form',
  'Input',
  'InputNumber',
  'InputOtp',
  'Mention',
  'Pagination',
  'Popselect',
  'Radio',
  'Rate',
  'Result',
  'Select',
  'Skeleton',
  'Space',
  'Switch',
  'Table',
  'Tabs',
  'Tag',
  'TimePicker',
  'Transfer',
  'TreeSelect',
]

export const useThemeConfigStore = defineStore('theme-config', () => {
  const themeStore = useThemeStore()
  const localeStore = useLocaleStore()

  const currentSize = ref<'small' | 'medium' | 'large'>('medium')

  const primaryColor = computed(
    () => primaryColorPresets[themeStore.primaryColor][themeStore.isDark ? 'dark' : 'light'],
  )

  // 尺寸相关的主题覆盖，随 currentSize 变化
  const sizeThemeOverrides = computed<GlobalThemeOverrides>(() => {
    const size = currentSize.value
    return {
      Button: {
        borderRadiusSmall: '6px',
        borderRadiusMedium: '8px',
        fontSizeSmall: '13px',
        fontSizeTiny: '12px',
        iconSizeSmall: '16px',
      },
      Input: {
        borderRadius: size === 'small' ? '6px' : '8px',
        paddingSmall: '8px',
        fontSizeSmall: '13px',
        iconSize: size === 'small' ? '14px' : undefined,
      },
      Select: {
        peers: {
          InternalSelection: {
            fontSizeSmall: '13px',
            borderRadius: size === 'small' ? '6px' : '8px',
          },
          InternalSelectMenu: {
            optionPaddingMedium: size === 'small' ? '0 10px' : '0 12px',
            optionFontSizeMedium: size === 'small' ? '13px' : undefined,
            optionHeightMedium: size === 'small' ? '28px' : undefined,
          },
        },
      },
      TreeSelect: {
        peers: {
          Tree: {
            fontSize: size === 'small' ? '13px' : undefined,
            nodeHeight: size === 'small' ? '28px' : '34px',
            nodeWrapperPadding: '0',
          },
          Empty: {
            iconSizeMedium: size === 'small' ? '36px' : undefined,
            fontSizeMedium: size === 'small' ? '13px' : undefined,
          },
          InternalSelection: {
            fontSizeSmall: '13px',
            borderRadius: size === 'small' ? '6px' : '8px',
          },
        },
      },
      Tree: {
        fontSize: size === 'small' ? '13px' : undefined,
      },
      Card: {
        borderRadius: '8px',
        paddingMedium: '16px',
      },
      Dialog: {
        padding: '16px 20px 20px 20px',
        closeMargin: '16px 16px 0 0',
      },
      Radio: {
        fontSizeSmall: '13px',
        radioSizeSmall: '13px',
      },
      Modal: {
        peers: {
          Card: {
            titleFontSizeMedium: '16px',
          },
          Dialog: {
            titleFontSize: '16px',
          },
        },
      },
      Dropdown: {
        borderRadius: '6px',
      },
      Scrollbar: {
        railInsetVerticalRight: '2px 0px 2px auto',
        railInsetHorizontalBottom: 'auto 2px 0px 2px',
      },
      Tag: {
        fontSizeTiny: '11px',
      },
      Tabs: {
        tabGapSmallLine: '8px',
        tabGapMediumLine: '10px',
        tabPaddingSmallLine: '6px 8px',
        tabPaddingMediumLine: '8px 10px',
      },
      Form: {
        labelFontSizeLeftSmall: '12px',
        labelFontSizeTopSmall: '12px',
        feedbackFontSizeSmall: '11px',
        labelFontSizeLeftMedium: '13px',
        labelFontSizeTopMedium: '13px',
        feedbackFontSizeMedium: '12px',
      },
    }
  })

  const themeConfig = computed<ConfigProviderProps>(() => {
    const isDark = themeStore.isDark

    return toMerged(
      {
        theme: isDark ? darkTheme : lightTheme,
        themeOverrides: {
          common: {
            primaryColor: primaryColor.value.color,
            primaryColorHover: primaryColor.value.hover,
            primaryColorPressed: primaryColor.value.pressed,
            primaryColorSuppl: primaryColor.value.hover,
            textColor1Depth: 'var(--color-text-1)',
            textColor2Depth: 'var(--color-text-2)',
            textColor3Depth: 'var(--color-text-3)',
          },
          Layout: {
            color: isDark ? undefined : '#fcfcfc',
          },
          Tabs: {
            tabTextColorActiveSegment: primaryColor.value.color,
            tabTextColorHoverSegment: primaryColor.value.hover,
          },
          Button: {
            waveOpacity: 0,
          },
          Card: {
            colorModal: 'color-mix(in srgb, var(--color-bg-3), transparent 60%)',
          },
          Input: {
            color: isDark ? 'rgba(255, 255, 255, .08)' : 'rgba(46, 51, 56, .05)',
            border: 'rgba(0,0,0,0)',
            borderHover: 'rgba(0,0,0,0)',
            colorHover: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(46,51,56,0.09)',
          },
          InternalSelectMenu: {
            color: isDark ? 'var(--color-bg-3)' : undefined,
          },
          TreeSelect: {
            menuColor: isDark ? 'var(--color-bg-3)' : 'var(--color-bg-2)',
            peers: {
              InternalSelection: {
                color: isDark ? 'var(--color-bg-3)' : undefined,
              },
            },
          },
          Popover: {
            color: isDark ? 'var(--color-bg-3)' : undefined,
          },
          Drawer: {
            color: isDark ? 'var(--color-bg-2)' : undefined,
          },
          Dropdown: {
            color: isDark ? 'var(--color-bg-3)' : undefined,
          },
          Form: {
            labelTextColor: 'var(--color-text-2)',
          },
          Switch: {
            boxShadowFocus: 'unset',
          },
          Modal: {
            peers: {
              Card: {
                colorModal: 'var(--color-bg-2)',
              },
              Dialog: {
                color: 'var(--color-bg-2)',
              },
            },
          },
        },
      } as ConfigProviderProps,
      { themeOverrides: sizeThemeOverrides.value },
    )
  })

  const configProviderProps = computed<ConfigProviderProps>(() => {
    const isZh = localeStore.locale === 'zh'
    return {
      ...themeConfig.value,
      locale: isZh ? zhCN : enUS,
      dateLocale: isZh ? dateZhCN : dateEnUS,
    }
  })

  const componentOptions = computed<GlobalComponentConfig>(() => {
    const size = currentSize.value
    return {
      ...Object.fromEntries(SIZE_COMPONENTS.map((name) => [name, { size }])),
      DynamicInput: { buttonSize: size },
      DatePicker: { size, timePickerSize: size },
    }
  })

  return {
    currentSize,
    primaryColor,
    componentOptions,
    configProviderProps,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useThemeConfigStore, import.meta.hot))
}
