import type { Company, Role } from '#/lib/site'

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
 *  `YYYY` where the month isn't known. */
export type Span = Pick<Role, 'start' | 'end'>

// `Jul 2023`, or the year alone.
const label = (ym: string) => {
  const [y, m] = ym.split('-')
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y!
}

/** When it ran, as LinkedIn says it: `Jul 2023 – Sep 2026`, or
 *  `2014 – 2016` by year. */
export const dates = (s: Span) => `${label(s.start)} – ${label(s.end)}`

/** Its years, as a list column shows them: `2023–2026`, or one year. */
export function years(s: Span) {
  const [a, z] = [s.start, s.end].map((ym) => ym.slice(0, 4))
  return a === z ? a! : `${a}–${z}`
}

/** A company's span, from its first role's start to its last's end. */
export function span(c: Company): Span {
  const by = (pick: (s: Span) => string) => c.roles.map(pick).sort()
  return { start: by((s) => s.start)[0]!, end: by((s) => s.end).at(-1)! }
}
