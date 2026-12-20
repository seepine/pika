import { ilike, like, type SQL } from 'drizzle-orm'

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, (char) => `\\${char}`)

/**
 * 转义并补 `%`
 * @param value 值
 * @param side 补 `%` 侧
 * @returns 转义 `%`、`_`、`\` 后补 `%`
 */
const escapeLikePattern = (value: string, side: 'both' | 'left' | 'right'): string => {
  const escaped = escapeLike(value)
  const prefix = side !== 'right' ? '%' : ''
  const suffix = side !== 'left' ? '%' : ''
  return `${prefix}${escaped}${suffix}`
}

/**
 * LIKE 转义版，即 `%关键词%`
 *
 * @param column 匹配列
 * @param value 关键词
 * @returns LIKE 条件，可用于 `where` / `and` / `or` 等
 * @example
 * ```ts
 * where(likeEscape(user.name, 'username')) // user.name LIKE '%username%'
 * ```
 */
export const likeEscape = (column: Parameters<typeof like>[0], value: string): SQL =>
  like(column, escapeLikePattern(value, 'both'))

/**
 * LIKE 转义版，即 `%关键词`
 *
 * @param column 匹配列
 * @param value 关键词
 * @returns LIKE 条件，可用于 `where` / `and` / `or` 等
 * @example
 * ```ts
 * where(likeEscapeLeft(user.name, 'username')) // user.name LIKE '%username'
 * ```
 */
export const likeEscapeLeft = (column: Parameters<typeof like>[0], value: string): SQL =>
  like(column, escapeLikePattern(value, 'left'))

/**
 * LIKE 转义版，即 `关键词%`
 *
 * @param column 匹配列
 * @param value 关键词
 * @returns LIKE 条件，可用于 `where` / `and` / `or` 等
 * @example
 * ```ts
 * where(likeEscapeRight(user.name, 'username')) // user.name LIKE 'username%'
 * ```
 */
export const likeEscapeRight = (column: Parameters<typeof like>[0], value: string): SQL =>
  like(column, escapeLikePattern(value, 'right'))

/**
 * ILIKE 忽略大小写转义版，即 `%关键词%`
 *
 * @param column 匹配列
 * @param value 关键词
 * @returns ILIKE 条件，可用于 `where` / `and` / `or` 等
 * @example
 * ```ts
 * where(ilikeEscape(user.name, 'username')) // user.name ILIKE '%username%'
 * ```
 */
export const ilikeEscape = (column: Parameters<typeof ilike>[0], value: string): SQL =>
  ilike(column, escapeLikePattern(value, 'both'))

/**
 * ILIKE 忽略大小写转义版，即 `%关键词`
 *
 * @param column 匹配列
 * @param value 关键词
 * @returns ILIKE 条件，可用于 `where` / `and` / `or` 等
 * @example
 * ```ts
 * where(ilikeEscapeLeft(user.name, 'username')) // user.name ILIKE '%username'
 * ```
 */
export const ilikeEscapeLeft = (column: Parameters<typeof ilike>[0], value: string): SQL =>
  ilike(column, escapeLikePattern(value, 'left'))

/**
 * ILIKE 忽略大小写转义版，即 `关键词%`
 *
 * @param column 匹配列
 * @param value 关键词
 * @returns ILIKE 条件，可用于 `where` / `and` / `or` 等
 * @example
 * ```ts
 * where(ilikeEscapeRight(user.name, 'username')) // user.name ILIKE 'username%'
 * ```
 */
export const ilikeEscapeRight = (column: Parameters<typeof ilike>[0], value: string): SQL =>
  ilike(column, escapeLikePattern(value, 'right'))
