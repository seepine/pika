import type { AvatarProps } from 'naive-ui'

export interface WAvatarProps {
  /** 图片地址。绝对地址（http/https、协议相对、data、blob）直接使用，相对路径拼接 baseUrl */
  src?: string
  size?: AvatarProps['size']
  fontSize?: number
  round?: boolean
  lazy?: boolean
  /** 未传时按 text 哈希派生稳定颜色；无可用文案时回退为 WAvatarFallbackColor */
  color?: string
  /** 展示文案 */
  text?: string
  textMaxChars?: number
  textCase?: 'upper' | 'lower' | 'default'
  /** 前缀地址。用于相对路径拼接 */
  baseUrl?: string
}

/**
 * 组件本地默认值（最低优先级）。新增带默认值的 prop 时，
 * 同步在此声明，组件内部按 `prop > provider > defaults` 合并。
 */
export const WAvatarDefaults = {
  round: false,
  lazy: false,
  textMaxChars: 1,
  textCase: 'upper',
} as const satisfies Partial<WAvatarProps>
