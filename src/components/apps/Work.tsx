import { Fragment, Suspense, lazy, useRef, useState } from 'react'

import { DeckSlides, Stage, Still } from '#/components/decks/Slides'
import { Window } from '#/components/Window'
import { DECKS, deckPath } from '#/lib/decks'
import { profiles, site } from '#/lib/site'

// Loaded when a deck first plays.
const PlayerDialog = lazy(() =>
  import('#/components/decks/Player').then((m) => ({
    default: m.PlayerDialog,
  })),
)

const linkedIn = profiles.find((p) => p.label === 'LinkedIn')

// The Travel player's keys.
const KEY =
  'flex h-[26px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-(--close-radius) border border-(--ink) px-3 font-(family-name:--font-label) text-(length:--label-size) [font-weight:var(--label-weight)] tracking-(--label-tracking) [text-transform:var(--label-case)] -outline-offset-4 outline-current outline-dotted not-focus-visible:outline-none hover:bg-(--accent) hover:text-(--on-accent) active:translate-y-px pointer-coarse:h-[36px]'

// The decks, by company, in order.
const BY_COMPANY = [...new Set(DECKS.map((d) => d.company))].map((c) => ({
  company: c,
  decks: DECKS.flatMap((d, i) => (d.company === c ? [i] : [])),
}))

/** Work as saved presentations, a deck for each piece of work: a list down
 *  the side by company, with a way out to LinkedIn for the full history,
 *  and the one picked alongside, its first slide over what it is, who for,
 *  as what and with what, with keys to play it here, over the desktop, or
 *  to open it on a page of its own, playing, to share. */
export function Work() {
  const [index, setIndex] = useState(0)
  // The slide playing, from 0, or null when it isn't.
  const [playing, setPlaying] = useState<number | null>(null)
  const deck = DECKS[index]
  // The preview the deck grows out of when it plays.
  const preview = useRef<HTMLDivElement>(null)

  const details = deck
    ? [
        ['Company', deck.company.name],
        ['Role', deck.piece.role],
        ['Year', deck.piece.year],
        ['Stack', deck.piece.stack],
      ].filter((d): d is [string, string] => Boolean(d[1]))
    : []

  return (
    <Window title="Work" x={4} y={-59} width={760} height={520} flush>
      <div className="grid sm:h-full sm:grid-cols-[220px_1fr] sm:grid-rows-[minmax(0,1fr)]">
        <div className="flex flex-col border-(--ink) max-sm:border-b sm:border-r">
          <nav
            aria-label="Presentations"
            className="os-scroll py-2 sm:min-h-0 sm:flex-1"
          >
            {BY_COMPANY.map(({ company, decks }) => (
              <Fragment key={company.slug}>
                <p aria-hidden className="heading px-3 pt-2 pb-1 opacity-70">
                  {company.name}
                </p>
                <ul>
                  {decks.map((i) => (
                    <li key={DECKS[i]!.slug}>
                      <button
                        type="button"
                        aria-current={i === index ? 'true' : undefined}
                        onClick={() => setIndex(i)}
                        className={`w-full cursor-pointer px-3 py-1 text-left -outline-offset-2 outline-current outline-dotted not-focus-visible:outline-none pointer-coarse:py-3 ${
                          i === index
                            ? 'bg-(--accent) text-(--on-accent)'
                            : 'hover:bg-(--accent)/20'
                        }`}
                      >
                        {DECKS[i]!.piece.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
          </nav>
          {linkedIn && (
            <p className="border-t border-(--ink) px-3 py-2 pointer-coarse:py-3">
              <span className="opacity-70">{site.workLink}</span>{' '}
              <a
                href={linkedIn.url}
                rel="me"
                className="inline-flex items-center gap-1 underline outline-offset-2 outline-current outline-dotted not-focus-visible:outline-none"
              >
                {linkedIn.label}
                {/* An arrow out of the box: it leaves the desktop. */}
                <svg aria-hidden viewBox="0 0 8 8" className="size-2 shrink-0">
                  <path
                    d="M1.5 6.5l5-5M2.5 1.5h4v4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1}
                    strokeLinecap="square"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </a>
            </p>
          )}
        </div>
        {deck && (
          <section
            aria-label={deck.piece.name}
            data-window-body
            className="os-scroll p-5 select-text"
          >
            {/* The first slide, as a preview: its words are read below. */}
            <div
              ref={preview}
              aria-hidden
              className="overflow-hidden rounded-(--window-radius) border border-(--ink)"
            >
              <DeckSlides
                deck={deck}
                render={(slides) => (
                  <Stage>
                    <Still slide={slides[0]} />
                  </Stage>
                )}
                fallback={<Stage />}
              />
            </div>
            <h3 className="mt-4 text-[1.4em]">{deck.piece.name}</h3>
            <p className="mt-1">{deck.piece.summary}</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 opacity-80">
              {details.map(([term, value]) => (
                <Fragment key={term}>
                  <dt className="heading">{term}</dt>
                  <dd>{value}</dd>
                </Fragment>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPlaying(0)}
                className={`${KEY} bg-(--ink) text-(--surface)`}
              >
                <svg aria-hidden viewBox="0 0 8 8" className="size-2">
                  <path d="M1.5 0v8l6-4z" fill="currentColor" />
                </svg>
                Play Presentation
              </button>
              <a
                href={deckPath(deck)}
                target="_blank"
                rel="noopener"
                className={KEY}
              >
                Open in New Tab
                {/* An arrow out of the box: it leaves the desktop. */}
                <svg aria-hidden viewBox="0 0 8 8" className="size-2">
                  <path
                    d="M1.5 6.5l5-5M2.5 1.5h4v4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1}
                    strokeLinecap="square"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </a>
            </div>
          </section>
        )}
      </div>
      {deck && playing !== null && (
        <Suspense>
          <PlayerDialog
            deck={deck}
            at={playing}
            onGo={setPlaying}
            onClose={() => setPlaying(null)}
            from={() => preview.current}
          />
        </Suspense>
      )}
    </Window>
  )
}
