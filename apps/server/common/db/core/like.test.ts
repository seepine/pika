import { PgDialect, pgTable, text } from 'drizzle-orm/pg-core'
import { describe, expect, test } from 'bun:test'
import {
  ilikeEscape,
  ilikeEscapeLeft,
  ilikeEscapeRight,
  likeEscape,
  likeEscapeLeft,
  likeEscapeRight,
} from './like'

const sample = pgTable('sample', { value: text('value') })
const dialect = new PgDialect()
const cases = [
  { value: '50%', both: '%50\\%%', left: '%50\\%', right: '50\\%%' },
  { value: 'a_b', both: '%a\\_b%', left: '%a\\_b', right: 'a\\_b%' },
  { value: '\\', both: '%\\\\%', left: '%\\\\', right: '\\\\%' },
]
const sides = ['both', 'left', 'right'] as const
const suites = [
  { label: 'LIKE', op: ' like ', fns: [likeEscape, likeEscapeLeft, likeEscapeRight] },
  { label: 'ILIKE', op: ' ilike ', fns: [ilikeEscape, ilikeEscapeLeft, ilikeEscapeRight] },
]

for (const { label, op, fns } of suites) {
  describe(`${label} 转义`, () => {
    for (const [index, fn] of fns.entries()) {
      const side = sides[index]!
      test.each(cases)(`${fn.name} 转义 $value`, ({ value, ...patterns }) => {
        const query = dialect.sqlToQuery(fn(sample.value, value))
        expect(query.sql).toContain(op)
        expect(query.params).toEqual([patterns[side]])
      })
    }
  })
}
