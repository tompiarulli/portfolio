import { describe, expect, it } from 'vitest'

import { writeUps } from '#/lib/pages'
import { site } from '#/lib/site'

describe('write-ups', () => {
  it('has a company or a showcase piece for every write-up', () => {
    const pages = new Set(
      site.work.flatMap((c) => [
        c.slug,
        ...c.showcase.map((s) => `${c.slug}/${s.slug}`),
      ]),
    )
    for (const name of Object.keys(writeUps)) expect(pages).toContain(name)
  })
})
