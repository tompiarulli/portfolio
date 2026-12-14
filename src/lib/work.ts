import { site } from '#/lib/site'
import type { Company, Role, Showcase } from '#/lib/site'

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

/** When something ran, first and last month as `YYYY-MM`, or year as
 *  `YYYY` where the month isn't known; one still running ends `present`. */
export type Span = Pick<Role, 'start' | 'end'>

// `Jul 2023`, or the year alone, or `Present`.
const label = (ym: string) => {
  if (ym === 'present') return 'Present'
  const [y, m] = ym.split('-')
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y!
}

/** When it ran, as LinkedIn says it: `Jul 2023 – Sep 2026`, or
 *  `2014 – 2016` by year. */
export const dates = (s: Span) => `${label(s.start)} – ${label(s.end)}`

/** Its years, as a list column shows them: `2023–2026`, one year, or
 *  `2026–Present`. */
export function years(s: Span) {
  const [a, z] = [s.start, s.end].map((ym) =>
    ym === 'present' ? 'Present' : ym.slice(0, 4),
  )
  return a === z ? a! : `${a}–${z}`
}

/** A company's span, from its first role's start to its last's end. */
export function span(c: Company): Span {
  const by = (pick: (s: Span) => string) => c.roles.map(pick).sort()
  return { start: by((s) => s.start)[0]!, end: by((s) => s.end).at(-1)! }
}

/** What a Work page shows, from its path: the list at `/work`, a company
 *  at `/work/<company>`, or a piece of its showcase at
 *  `/work/<company>/<piece>`. Null for any other path. */
export type WorkPage =
  | { kind: 'index' }
  | { kind: 'company'; company: Company }
  | { kind: 'piece'; company: Company; piece: Showcase }

export function workPage(path: string): WorkPage | null {
  const parts = path.replace(/\/+$/, '').split('/').slice(1)
  if (parts[0] !== 'work' || parts.length > 3) return null
  if (parts.length === 1) return { kind: 'index' }
  const company = site.work.find((c) => c.slug === parts[1])
  if (!company) return null
  if (parts.length === 2) return { kind: 'company', company }
  const piece = company.showcase.find((s) => s.slug === parts[2])
  return piece ? { kind: 'piece', company, piece } : null
}

/** A company's page. */
export const companyPath = (c: Company) => `/work/${c.slug}`

/** A showcase piece's page, under its company's. */
export const piecePath = (c: Company, s: Showcase) =>
  `/work/${c.slug}/${s.slug}`

/** Every Work page's path: the list, each company, each piece. */
export const workPaths = () => [
  '/work',
  ...site.work.flatMap((c) => [
    companyPath(c),
    ...c.showcase.map((s) => piecePath(c, s)),
  ]),
]
