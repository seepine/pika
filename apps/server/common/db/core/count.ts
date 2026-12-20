import { sql } from 'drizzle-orm'

/**
 * 计数查询列，配合 `.select(count())` 使用
 * @example
 * ```ts
 * const [row] = await useDb().select(count()).from(user).where(where)
 * const total = Number(row?.count ?? 0)
 * ```
 */
export const count = () => {
  return { count: sql<number>`count(*)` }
}
