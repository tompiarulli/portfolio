import { describe, expect, it } from 'vitest'

import type { Company, Role } from '#/lib/site'
import { dates, span, years } from '#/lib/work'

const role = (start: string, end: string): Role => ({
  role: 'Role',
  start,
  end,
  summary: '',
  highlights: [],
})

describe('work', () => {
  it('says when, as LinkedIn does', () => {
    expect(dates(role('2023-07', '2026-09'))).toBe('Jul 2023 – Sep 2026')
  })

  it('says the years where the month is not known', () => {
    expect(dates(role('2014', '2016'))).toBe('2014 – 2016')
  })

  it('gives the years for a list column', () => {
    expect(years(role('2023-07', '2026-09'))).toBe('2023–2026')
    expect(years(role('2020-01', '2020-12'))).toBe('2020')
  })

  it('says Present for one still going', () => {
    expect(dates(role('2026-09', 'present'))).toBe('Sep 2026 – Present')
    expect(years(role('2026-09', 'present'))).toBe('2026–Present')
  })

  it('spans every role at a company', () => {
    const company: Company = {
      name: 'A',
      slug: 'a',
      section: 'Career',
      roles: [role('2023-01', '2026-09'), role('2020-01', '2022-12')],
      showcase: [],
    }
    expect(span(company)).toEqual({ start: '2020-01', end: '2026-09' })
  })
})
