import { createFileRoute, notFound } from '@tanstack/react-router'

import { DeckPage } from '#/components/decks/DeckPage'
import { DECKS, deckPath } from '#/lib/decks'
import { pageHead } from '#/lib/seo'
import { site } from '#/lib/site'

// A deck on a page of its own, playing, to share, without the desktop.
// One that isn't there is a 404, and opens File Not Found on the desktop
// like any other unknown URL.
export const Route = createFileRoute('/work/$deck')({
  loader: ({ params }) => {
    const deck = DECKS.find((d) => d.slug === params.deck)
    if (!deck) throw notFound()
    return deck.slug
  },
  head: ({ loaderData: slug }) => {
    const deck = DECKS.find((d) => d.slug === slug)
    return deck
      ? pageHead({
          path: deckPath(deck),
          title: `${deck.piece.name} - ${site.title}`,
          description: deck.piece.summary,
        })
      : {}
  },
  component: function DeckRoute() {
    const slug = Route.useLoaderData()
    return <DeckPage deck={DECKS.find((d) => d.slug === slug)!} />
  },
})
