import assert from 'node:assert/strict'
import test from 'node:test'
import { formatBlogDate } from '../src/lib/blogLocalization.ts'

test('blog dates render the same publication day in server and browser timezones', () => {
  const previous = process.env.TZ
  try {
    for (const timezone of ['UTC', 'America/Los_Angeles', 'Asia/Shanghai']) {
      process.env.TZ = timezone
      assert.equal(formatBlogDate('2026-06-07', 'en'), 'June 7, 2026', timezone)
      assert.equal(formatBlogDate('2026-06-07', 'en', 'short'), 'Jun 7, 2026', timezone)
      assert.equal(formatBlogDate('2026-06-07', 'zh'), '2026年6月7日', timezone)
    }
  } finally {
    if (previous === undefined) delete process.env.TZ
    else process.env.TZ = previous
  }
})
