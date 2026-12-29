export default {
  '*.{js,jsx,ts,tsx,md,json}': ['prettier --write'],
  'apps/server/**/*.{ts,tsx}': [() => 'bun --filter=server check'],
  'apps/web/**/*.{ts,tsx,vue,json}': [() => 'bun --filter=web check'],
  'packages/bun-plugins/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/bun-plugins check'],
  'packages/dayjs/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/dayjs check'],
  'packages/elysia-common/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/elysia-common check'],
  'packages/elysia-hook/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/elysia-hook check'],
  'packages/elysia-openapi/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/elysia-openapi check'],
  'packages/elysia-plugins/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/elysia-plugins check'],
  'packages/rate-limit/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/rate-limit check'],
  'packages/shared/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/shared check'],
  'packages/wrap-naive-ui/**/*.{ts,tsx,json}': [() => 'bun --filter=@pika/wrap-naive-ui check'],
}
