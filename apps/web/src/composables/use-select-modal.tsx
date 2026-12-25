import { NEmpty, NInput, useModal } from 'naive-ui'
import type { ModalReactive } from 'naive-ui'
import { NpButton, NpCellGroup } from 'naive-plus'
import { useI18n } from 'vue-i18n'
import type { LocaleMessages } from '@/utils/i18n'

const messages: LocaleMessages = {
  zh: {
    title: '选择',
    confirm: '确定',
    cancel: '取消',
    search: '搜索',
    empty: '暂无选项',
    noMatch: '无匹配项',
    selectedCount: '已选择 {count} 项',
    clear: '清空',
  },
  en: {
    title: 'Select',
    confirm: 'Confirm',
    cancel: 'Cancel',
    search: 'Search',
    empty: 'No options',
    noMatch: 'No results',
    selectedCount: '{count} selected',
    clear: 'Clear',
  },
}

type SelectOption = {
  key: string
  label: string
  data?: unknown
}

type Opts = {
  type?: 'radio' | 'checkbox' | 'switch'
  title?: string
  confirmText?: string
  /** 开启后弹窗顶部显示搜索框，按选项 label 过滤 */
  searchable?: boolean
  /** 弹窗卡片附加类名，覆盖默认宽度时使用 */
  class?: string
  options: SelectOption[]
  onConfirm: (selected: string[], options: SelectOption[]) => boolean | Promise<boolean>
  cancelText?: string
  /**
   * 触发取消行为时触发，例如取消按钮或点击遮罩等，返回 false 或抛错可阻止关闭
   * - Esc 和遮罩关闭弹窗仅在选择为空时有效
   */ onCancel?: (
    selected: string[],
    options: SelectOption[],
  ) => void | boolean | Promise<void | boolean>
  /** 弹窗关闭时触发 */
  onClose?: () => void
}

export const useSelectModal = () => {
  const modal = useModal()
  const { t } = useI18n({
    useScope: 'isolated',
    messages,
  })

  /** 当前组件创建的弹窗实例，卸载时只销毁自己的 */
  const instances = new Set<ModalReactive>()

  onUnmounted(() => {
    const list = [...instances]
    instances.clear()
    list.forEach((inst) => inst.destroy())
  })

  const show = (opts: Opts) => {
    const { options, searchable, type = 'checkbox', onConfirm, onCancel, onClose } = opts
    const selected = ref<string[]>([])
    const keyword = ref('')
    const composing = ref(false)
    const loading = ref(false)
    const cancelling = ref(false)
    const busy = computed(() => loading.value || cancelling.value)

    const query = computed(() => keyword.value.trim())

    /** 匹配关键词的正则，用于过滤与高亮（忽略大小写） */
    const highlightRegex = computed(() => {
      if (!query.value) {
        return null
      }
      // 加捕获组，让 split 保留匹配到的片段（位于奇数索引）
      const escaped = query.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return new RegExp(`(${escaped})`, 'i')
    })

    /** 高亮匹配关键词的片段（忽略大小写） */
    const renderHighlight = (label: string) => {
      const regex = highlightRegex.value
      if (!regex) {
        return label
      }
      const parts = label.split(regex)
      if (parts.length === 1) {
        return label
      }
      return (
        <span>
          {parts.map((part, index) =>
            index % 2 === 1 ? (
              <span class="text-[var(--n-primary-color)] font-medium">{part}</span>
            ) : (
              part
            ),
          )}
        </span>
      )
    }

    const filteredOptions = computed(() => {
      const q = query.value.toLowerCase()
      const matched = q ? options.filter((item) => item.label.toLowerCase().includes(q)) : options
      return matched.map((item) => ({ ...item, hover: true }))
    })

    /** 当前选中的 key 与对应选项 */
    const getSelected = () => {
      const keys = [...selected.value]
      const items = options.filter((item) => keys.includes(item.key))
      return { keys, items }
    }

    /** NpButton 的 click 支持返回 Promise，自动处理 loading 与节流 */
    const handleConfirm = async () => {
      if (!instances.has(inst) || busy.value) {
        return
      }
      loading.value = true
      inst.closable = false
      try {
        const { keys, items } = getSelected()
        const res = await onConfirm(keys, items)
        if (res !== false) {
          inst.destroy()
          return
        }
      } catch {
        // 失败时保持弹窗打开，由调用方提示错误
      }
      loading.value = false
      inst.closable = true
    }

    /** 返回 false 或抛错则拦截关闭 */
    const requestCancel = async (): Promise<boolean> => {
      if (!instances.has(inst) || busy.value) {
        return false
      }
      cancelling.value = true
      try {
        const { keys, items } = getSelected()
        const res = await onCancel?.(keys, items)
        return res !== false
      } catch {
        return false
      } finally {
        cancelling.value = false
      }
    }

    /** Esc / 遮罩 / 取消按钮：onCancel 允许后主动关闭 */
    const cancelAndDestroy = async (): Promise<void> => {
      if (await requestCancel()) {
        inst.destroy()
      }
    }

    const handlePassiveCancel = () => {
      if (composing.value) {
        return
      }
      if (selected.value.length === 0) {
        return cancelAndDestroy()
      }
    }

    const inst = modal.create({
      title: opts.title || t('title'),
      showIcon: false,
      preset: 'confirm',
      class: ['p-4!', opts.class],
      content: () => (
        <div
          class="flex flex-col gap-2"
          onCompositionstart={() => {
            composing.value = true
          }}
          onCompositionend={() => {
            composing.value = false
          }}
        >
          {searchable && options.length > 0 ? (
            <NInput
              value={keyword.value}
              placeholder={t('search')}
              clearable
              disabled={busy.value}
              size="small"
              onUpdateValue={(value: string) => {
                keyword.value = value
              }}
            >
              {{
                prefix: () => <span class="i-mdi-magnify color-text-2"></span>,
              }}
            </NInput>
          ) : null}
          <div
            inert={busy.value}
            class={['max-h-[50vh] min-h-24 overflow-y-auto', busy.value && 'opacity-60']}
          >
            {filteredOptions.value.length > 0 ? (
              <NpCellGroup
                keys={selected.value}
                onUpdate:keys={(val) => (selected.value = val as string[])}
                type={type}
                options={filteredOptions.value.map((item) => ({
                  ...item,
                  label: renderHighlight(item.label),
                }))}
              />
            ) : (
              <NEmpty
                class="py-4"
                size="small"
                description={options.length > 0 && query.value ? t('noMatch') : t('empty')}
              ></NEmpty>
            )}
          </div>
        </div>
      ),
      action: () => (
        <div class="w-full flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-size-xs color-text-2">
              {t('selectedCount', { count: selected.value.length })}
            </span>
            {selected.value.length === 0 ? undefined : (
              <NpButton
                size="tiny"
                type="primary"
                props={{ text: true, disabled: busy.value }}
                onClick={() => {
                  selected.value = []
                }}
              >
                {t('clear')}
              </NpButton>
            )}
          </div>
          <div class="flex items-center gap-2">
            <NpButton
              size="small"
              props={{ secondary: true, disabled: loading.value }}
              click={cancelAndDestroy}
            >
              {opts.cancelText || t('cancel')}
            </NpButton>
            <NpButton
              size="small"
              type="primary"
              props={{ disabled: cancelling.value }}
              click={handleConfirm}
            >
              {opts.confirmText || t('confirm')}
            </NpButton>
          </div>
        </div>
      ),
      closeOnEsc: false,
      maskClosable: false,
      onEsc: handlePassiveCancel,
      onMaskClick: handlePassiveCancel,
      onClose: requestCancel,
      onBeforeLeave: () => {
        // 卸载时已清空实例，跳过 onClose
        if (!instances.delete(inst)) {
          return
        }
        onClose?.()
      },
      autoFocus: false,
      transformOrigin: 'center',
    })

    instances.add(inst)
  }

  return {
    show,
  }
}
