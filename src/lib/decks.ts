import type { MDXContent } from 'mdx/types'

import { site } from '#/lib/site'
import type { Company, Showcase } from '#/lib/site'

type Load = () => Promise<{ default: MDXContent }>

// Each loads on its own, when its deck is shown.
const FILES = import.meta.glob<{ default: MDXContent }>(
  '/src/content/decks/*.mdx',
)

const LOADERS: Partial<Record<string, Load>> = Object.fromEntries(
  Object.entries(FILES).map(([path, load]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.mdx'.length),
    load,
  ]),
)

/** A presentation: a showcase piece with a deck,
 *  `src/content/decks/<slug>.mdx`, named after the piece. */
export type Deck = {
  slug: string
  company: Company
  piece: Showcase
  load: Load
}

/** Every deck, in the order their companies and pieces are listed. */
export const DECKS: Deck[] = site.work.flatMap((company) =>
  company.showcase.flatMap((piece) => {
    const load = LOADERS[piece.slug]
    return load ? [{ slug: piece.slug, company, piece, load }] : []
  }),
)

/** The deck files, by name, for checking each has a showcase piece. */
export const deckFiles = Object.keys(LOADERS)

/** A deck's page of its own, playing. */
export const deckPath = (d: Deck) => `/work/${d.slug}`

/** The deck at a URL, if it's a deck's page. */
export function deckAt(pathname: string): Deck | undefined {
  const slug = pathname.replace(/\/+$/, '').match(/^\/work\/([^/]+)$/)?.[1]
  return DECKS.find((d) => d.slug === slug)
}
