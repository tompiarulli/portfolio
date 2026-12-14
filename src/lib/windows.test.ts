import { describe, expect, it } from 'vitest'

import { site } from '#/lib/site'
import { NOT_FOUND_PATH, initialStack, isHome, isWorkPage } from '#/lib/windows'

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

describe('isWorkPage', () => {
  it('knows the list, each company and each showcase piece', () => {
    expect(isWorkPage('/work')).toBe(true)
    expect(isWorkPage('/work/')).toBe(true)
    for (const c of site.work) {
      expect(isWorkPage(`/work/${c.slug}`)).toBe(true)
      for (const s of c.showcase)
        expect(isWorkPage(`/work/${c.slug}/${s.slug}`)).toBe(true)
    }
  })

  it('knows nothing else under /work', () => {
    expect(isWorkPage('/work/nope')).toBe(false)
    expect(isWorkPage('/work/nerd-street/nope')).toBe(false)
    expect(isWorkPage('/work/nerd-street/localhost-app/more')).toBe(false)
    expect(isWorkPage('/')).toBe(false)
  })
})
