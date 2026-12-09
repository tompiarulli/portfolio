import { describe, expect, it } from 'vitest'

import { DECKS, deckAt, deckFiles, deckPath } from '#/lib/decks'
import { site } from '#/lib/site'

describe('decks', () => {
  it('has a showcase piece for every deck', () => {
    const pieces = site.work.flatMap((c) => c.showcase.map((s) => s.slug))
    for (const file of deckFiles) expect(pieces).toContain(file)
    expect(DECKS.map((d) => d.slug).sort()).toEqual([...deckFiles].sort())
  })

  it('names every showcase piece apart, as decks share one folder', () => {
    const pieces = site.work.flatMap((c) => c.showcase.map((s) => s.slug))
    expect(new Set(pieces).size).toBe(pieces.length)
  })

  it('finds a deck by its page', () => {
    for (const d of DECKS) {
      expect(deckAt(deckPath(d))).toBe(d)
      expect(deckAt(`${deckPath(d)}/`)).toBe(d)
    }
    expect(deckAt('/work/nope')).toBeUndefined()
    expect(deckAt('/work')).toBeUndefined()
  })
})
