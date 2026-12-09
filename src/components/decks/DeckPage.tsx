import { useSyncExternalStore } from 'react'

import { DeckPlayer, ExitLink } from '#/components/decks/Player'
import { DeckSlides, Still } from '#/components/decks/Slides'
import type { Deck } from '#/lib/decks'
import { site } from '#/lib/site'

// The slide shown lives in the URL's hash, `#3` for the third, so a link
// can open the deck at any slide. Moving between slides replaces the
// entry rather than adding one.
const MOVED = 'deck:moved'
const subscribe = (on: () => void) => {
  addEventListener('hashchange', on)
  addEventListener(MOVED, on)
  return () => {
    removeEventListener('hashchange', on)
    removeEventListener(MOVED, on)
  }
}
const slideInHash = () => {
  const n = Number(location.hash.match(/^#(\d+)$/)?.[1])
  return n >= 1 ? n - 1 : 0
}
const go = (at: number) => {
  const hash = at > 0 ? `#${at + 1}` : ''
  history.replaceState(
    history.state,
    '',
    `${location.pathname}${location.search}${hash}`,
  )
  dispatchEvent(new Event(MOVED))
}

/** A deck on a page of its own, to share: straight into the presentation,
 *  on the visitor's theme, with a way out to the desktop. Every slide's
 *  words are there for screen readers and search engines, as the slides
 *  only show one at a time. */
export function DeckPage({ deck }: { deck: Deck }) {
  // The first slide on the server: the hash never reaches it.
  const at = useSyncExternalStore(subscribe, slideInHash, () => 0)
  return (
    <main className="flex h-dvh flex-col">
      <h1 className="sr-only">
        {deck.piece.name}, {deck.company.name}
      </h1>
      <DeckPlayer
        deck={deck}
        at={at}
        onGo={go}
        enter={false}
        exit={<ExitLink href="/" label={site.name} />}
      />
      <div className="sr-only">
        <DeckSlides
          deck={deck}
          render={(slides) => (
            <ol>
              {slides.map((slide, i) => (
                <li key={i}>
                  <Still slide={slide} level={2} />
                </li>
              ))}
            </ol>
          )}
        />
      </div>
    </main>
  )
}
