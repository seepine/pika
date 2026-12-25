import { NButton, NInput, useModal } from 'naive-ui'
import type { ModalReactive } from 'naive-ui'
import type { VNodeChild } from 'vue'
import { useI18n } from 'vue-i18n'
import type { LocaleMessages } from '@/utils/i18n'

const messages: LocaleMessages = {
  zh: {
    confirm: '确定',
    cancel: '取消',
  },
  en: {
    confirm: 'Confirm',
    cancel: 'Cancel',
  },
}

type Opts = {
  type?: 'default' | 'info' | 'success' | 'warning' | 'error'
  title?: string
  content?: string | (() => VNodeChild)
  placeholder?: string
  defaultValue?: string
  maxlength?: number
  confirmText?: string
  cancelText?: string
  /**
   * 返回值：
   * - `true`：关闭弹窗
   * - `false`：保留弹窗（例如校验失败）
   */
  onConfirm: (value: string) => boolean | Promise<boolean>
  /**
   * 触发取消行为时触发，例如取消按钮或点击遮罩等，返回 false 或抛错可阻止关闭
   * - Esc 和遮罩关闭弹窗仅在输入为空时有效
   */ onCancel?: (value: string) => void | boolean | Promise<void | boolean>
  /** 弹窗关闭时触发 */
  onClose?: () => void
}

/**
 * 带输入框的确认弹窗
 */
export const useInputModal = () => {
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
    const inputValue = ref(opts.defaultValue ?? '')
    const composing = ref(false)
    const cancelling = ref(false)
    const busy = computed(() => cancelling.value || inst.loading)

    /** 返回 false 或抛错则拦截关闭 */
    const requestCancel = async (): Promise<boolean> => {
      if (!instances.has(inst) || busy.value) {
        return false
      }
      cancelling.value = true
      try {
        const res = await opts.onCancel?.(inputValue.value.trim())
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
      if (!inputValue.value.trim()) {
        return cancelAndDestroy()
      }
    }

    const handleConfirm = async () => {
      if (!instances.has(inst) || busy.value) {
        return
      }
      inst.loading = true
      try {
        const ok = await opts.onConfirm(inputValue.value.trim())
        if (ok) {
          inst.destroy()
          return
        }
      } catch {
        // 失败时保持弹窗打开，由调用方提示错误
      }
      inst.loading = false
    }

    const renderContent = () => (
      <div
        class="flex flex-col gap-2"
        onCompositionstart={() => {
          composing.value = true
        }}
        onCompositionend={() => {
          composing.value = false
        }}
      >
        {opts.content && (
          <div class="color-text-2 text-size-xs">
            {typeof opts.content === 'string' ? opts.content : opts.content()}
          </div>
        )}
        <NInput
          value={inputValue.value}
          disabled={busy.value}
          placeholder={opts.placeholder}
          maxlength={opts.maxlength ?? 100}
          showCount
          onUpdateValue={(val: string) => {
            inputValue.value = val
          }}
        />
        <div class="flex flex-row justify-end gap-2">
          <NButton
            quaternary
            loading={cancelling.value}
            disabled={inst.loading}
            onClick={cancelAndDestroy}
          >
            {opts.cancelText || t('cancel')}
          </NButton>
          <NButton
            type="primary"
            loading={inst.loading}
            disabled={cancelling.value}
            onClick={handleConfirm}
          >
            {opts.confirmText || t('confirm')}
          </NButton>
        </div>
      </div>
    )
    const inst = modal.create({
      type: opts.type,
      title: opts.title,
      preset: 'card',
      autoFocus: false,
      transformOrigin: 'center',
      class: 'w-[94vw] xs:w-[420px]',
      bordered: false,
      content: renderContent,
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
        opts.onClose?.()
      },
    })
    instances.add(inst)
  }

  return {
    show,
  }
}
