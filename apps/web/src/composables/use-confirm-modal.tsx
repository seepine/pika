import { useModal } from 'naive-ui'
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
  title?: string | (() => VNodeChild)
  content?: string | (() => VNodeChild)
  confirmText?: string
  onConfirm: () => boolean | Promise<boolean>
  cancelText?: string
  /** 取消时触发，例如取消按钮或点击遮罩等，返回 false 或抛错可阻止关闭 */
  onCancel?: () => void | boolean | Promise<void | boolean>
  /** 弹窗关闭时触发 */
  onClose?: () => void
  /** 弹窗卡片附加类名，覆盖默认宽度时使用 */
  class?: string
}

export const useConfirmModal = () => {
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
    let confirming = false
    let cancelling = false

    /** 返回 false 或抛错则拦截关闭 */
    const requestCancel = async (): Promise<boolean> => {
      if (!instances.has(inst) || confirming || cancelling || inst.loading) {
        return false
      }
      cancelling = true
      try {
        const res = await opts.onCancel?.()
        return res !== false
      } catch {
        return false
      } finally {
        cancelling = false
      }
    }

    /** Esc / 遮罩：onCancel 允许后主动关闭 */
    const cancelAndDestroy = async (): Promise<void> => {
      if (await requestCancel()) {
        inst.destroy()
      }
    }

    const inst = modal.create({
      type: opts.type,
      title: opts.title,
      preset: 'confirm',
      content: opts.content,
      autoFocus: false,
      transformOrigin: 'center',
      positiveText: opts.confirmText || t('confirm'),
      class: ['p-4!', opts.class],
      onPositiveClick: async () => {
        if (!instances.has(inst) || cancelling || confirming || inst.loading) {
          return false
        }
        inst.loading = true
        confirming = true
        try {
          const res = await opts.onConfirm()
          if (!res) {
            inst.loading = false
          }
          return res
        } catch {
          inst.loading = false
          return false
        } finally {
          confirming = false
        }
      },
      negativeText: opts.cancelText || t('cancel'),
      negativeButtonProps: { type: 'default', ghost: false, secondary: true },
      closeOnEsc: false,
      maskClosable: false,
      onEsc: cancelAndDestroy,
      onMaskClick: cancelAndDestroy,
      onClose: requestCancel,
      onNegativeClick: requestCancel,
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
