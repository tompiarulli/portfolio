import { describe, expect, it } from 'vitest'

import { DECKS } from '#/lib/decks'
import { NOT_FOUND_PATH, initialStack, isDeckPage, isHome } from '#/lib/windows'

describe('isHome', () => {
  it('is true for the root, with or without trailing slashes', () => {
    expect(isHome('/')).toBe(true)
    expect(isHome('')).toBe(true)
    expect(isHome('//')).toBe(true)
  })

  it('is false for any other path, including the old window paths', () => {
    for (const path of [
      '/contact',
      '/terminal/',
      '/settings',
      '/system',
      NOT_FOUND_PATH,
      '/nope',
    ])
      expect(isHome(path)).toBe(false)
  })
})

describe('initialStack', () => {
  it('opens About in front of Contact and Travel on the home page', () => {
    expect(initialStack('/')).toEqual(['player', 'contact', 'about'])
  })

  it('puts File Not Found in front for any other URL', () => {
    expect(initialStack('/nope')).toEqual([
      'player',
      'contact',
      'about',
      'notfound',
    ])
    expect(initialStack(NOT_FOUND_PATH)).toEqual([
      'player',
      'contact',
      'about',
      'notfound',
    ])
  })
})

describe('isDeckPage', () => {
  it('knows each deck, and nothing else under /work', () => {
    for (const d of DECKS) expect(isDeckPage(`/work/${d.slug}`)).toBe(true)
    expect(isDeckPage('/work')).toBe(false)
    expect(isDeckPage('/work/nope')).toBe(false)
    expect(isDeckPage('/work/nerd-street/localhost-app')).toBe(false)
  })
})
