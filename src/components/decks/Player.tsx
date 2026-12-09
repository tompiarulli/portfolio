import { useEffect, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { DeckSlides, Playing, Stage } from '#/components/decks/Slides'
import type { Deck } from '#/lib/decks'

// The Travel player's keys.
const KEY =
  'flex h-[30px] min-w-[30px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-(--close-radius) border border-(--ink) bg-(--surface) px-2 font-(family-name:--font-label) text-(length:--label-size) [font-weight:var(--label-weight)] tracking-(--label-tracking) text-(--ink) [text-transform:var(--label-case)] -outline-offset-4 outline-current outline-dotted not-focus-visible:outline-none hover:bg-(--accent) hover:text-(--on-accent) active:translate-y-px disabled:pointer-events-none disabled:opacity-40 pointer-coarse:h-[40px] pointer-coarse:min-w-[40px]'

const Glyph = ({ d, fill = true }: { d: string; fill?: boolean }) => (
  <svg aria-hidden viewBox="0 0 8 8" className="size-2.5 shrink-0">
    <path
      d={d}
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? undefined : 'currentColor'}
      strokeWidth={1.5}
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)

type Props = {
  deck: Deck
  /** The slide shown, from 0. */
  at: number
  /** Asks for another slide. */
  onGo: (at: number) => void
  /** The way out: a key that stops the deck, or a link that leaves it. */
  exit: ReactNode
  /** Whether the first slide comes in, or is there from the first paint. */
  enter?: boolean
  /** Handed the stage's frame, once it's on screen. */
  stageRef?: (el: HTMLDivElement | null) => void
}

/** A deck playing, a slide at a time, on the theme's desk: the stage
 *  framed like a window, and the theme's keys under it. The arrow keys,
 *  space, Page Up and Down, or a click on the stage move through it, and
 *  Home and End jump to the ends. */
export function DeckPlayer({
  deck,
  at,
  onGo,
  exit,
  enter = true,
  stageRef,
}: Props) {
  return (
    <DeckSlides
      deck={deck}
      render={(slides) => (
        <Controls
          slides={slides}
          at={at}
          onGo={onGo}
          exit={exit}
          enter={enter}
          stageRef={stageRef}
        />
      )}
      fallback={<output className="m-auto">Loading…</output>}
    />
  )
}

// Quick off the mark, settling as it lands, like a window into the dock.
const EASE = 'cubic-bezier(0.2, 0, 0, 1)'

const reducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches

/** The transform that lays `stage` over `onto`, from their top left
 *  corners, or null when either isn't on screen. */
function over(stage: Element, onto: Element | null | undefined) {
  const a = onto?.getBoundingClientRect()
  const b = stage.getBoundingClientRect()
  if (!a?.width || !b.width) return null
  return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`
}

/** The deck playing over the desktop, a native modal dialog, everything
 *  behind it inert; Escape stops it, and focus goes back where it was.
 *  It grows out of `from`, the deck's preview, as the desk fades in
 *  behind it, and shrinks back into it as it stops; with reduced motion,
 *  it only fades. */
export function PlayerDialog({
  deck,
  at,
  onGo,
  onClose,
  from,
}: Omit<Props, 'exit' | 'enter' | 'stageRef'> & {
  onClose: () => void
  /** The preview it grows out of and back into. */
  from?: () => Element | null
}) {
  const root = useRef<HTMLDialogElement>(null)
  const desk = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement | null>(null)
  const stopping = useRef(false)

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    const dialog = root.current
    // Without showModal (jsdom), it's just open.
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }
    dialog?.focus()
    return () => {
      dialog?.close?.()
      back?.focus()
    }
  }, [])

  // The desk and keys fade in, and the stage grows out of the preview,
  // once the slides are in and the stage is on screen.
  // Once only: React hands the frame over again whenever the callback
  // changes, and measuring it mid-grow would start over from where it is.
  const grown = useRef(false)
  const grow = (el: HTMLDivElement | null) => {
    stage.current = el
    if (!el || grown.current || typeof el.animate !== 'function') return
    grown.current = true
    const fade = reducedMotion()
    const fadeIn = { duration: fade ? 150 : 260, easing: 'ease-out' }
    desk.current?.animate({ opacity: [0, 1] }, fadeIn)
    root.current
      ?.querySelector('[data-deck-keys]')
      ?.animate({ opacity: [0, 1] }, { ...fadeIn, delay: fade ? 0 : 160 })
    const start = fade ? null : over(el, from?.())
    if (start)
      el.animate(
        { transform: [start, 'none'], transformOrigin: ['0 0', '0 0'] },
        { duration: 420, easing: EASE },
      )
  }

  // The way back: the stage shrinks into the preview as the desk and keys
  // fade, then the deck stops.
  const stop = () => {
    if (stopping.current) return
    stopping.current = true
    const el = stage.current
    if (!el || typeof el.animate !== 'function') return onClose()
    const fade = reducedMotion()
    const out = {
      duration: fade ? 150 : 300,
      easing: 'ease-in',
      fill: 'forwards' as const,
    }
    const end = fade ? null : over(el, from?.())
    const moves = [
      desk.current?.animate({ opacity: [1, 0] }, out),
      root.current
        ?.querySelector('[data-deck-keys]')
        ?.animate({ opacity: [1, 0] }, { ...out, duration: 150 }),
      end
        ? el.animate(
            { transform: ['none', end], transformOrigin: ['0 0', '0 0'] },
            { duration: 360, easing: EASE, fill: 'forwards' },
          )
        : el.animate({ opacity: [1, 0] }, out),
    ]
    Promise.all(moves.map((m) => m?.finished)).then(onClose, onClose)
  }

  return createPortal(
    <dialog
      ref={root}
      aria-label={`${deck.piece.name}, presentation`}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.preventDefault()
        stop()
      }}
      // Escape stops the deck, rather than closing the dialog under it.
      onCancel={(e) => {
        e.preventDefault()
        stop()
      }}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-dvw max-w-none flex-col overflow-visible border-0 bg-transparent p-0 text-(--ink) outline-none backdrop:bg-transparent"
    >
      {/* The desk behind the stage, fading in and out on its own. */}
      <div
        ref={desk}
        aria-hidden
        className="absolute inset-0 -z-10 bg-(--desk)"
      />
      <DeckPlayer
        deck={deck}
        at={at}
        onGo={onGo}
        // The first slide is the preview it grows out of, already there.
        enter={false}
        stageRef={grow}
        exit={
          <button
            type="button"
            aria-label="Stop presentation"
            onClick={stop}
            className={KEY}
          >
            <Glyph d="M1 1l6 6M7 1L1 7" fill={false} />
          </button>
        }
      />
    </dialog>,
    document.body,
  )
}

/** The way out of a deck on its own page: a link, to the desktop. */
export function ExitLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className={KEY}>
      {label}
    </a>
  )
}

/** The stage and the keys under it, once the slides are in. */
function Controls({
  slides,
  at,
  onGo,
  exit,
  enter,
  stageRef,
}: {
  slides: ReactElement[]
  at: number
  onGo: (at: number) => void
  exit: ReactNode
  enter: boolean
  stageRef?: (el: HTMLDivElement | null) => void
}) {
  const last = slides.length - 1
  const index = Math.max(0, Math.min(last, at))
  // Which way it last moved, for the slides to come in from that side:
  // kept from the slide before, as React keeps a previous render's.
  const [was, setWas] = useState(index)
  const [direction, setDirection] = useState(1)
  if (index !== was) {
    setDirection(index > was ? 1 : -1)
    setWas(index)
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return
      const onKey = e.target instanceof HTMLButtonElement
      const to =
        e.key === 'ArrowRight' ||
        e.key === 'ArrowDown' ||
        e.key === 'PageDown' ||
        (e.key === ' ' && !onKey)
          ? index + 1
          : e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp'
            ? index - 1
            : e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? last
                : null
      if (to === null) return
      e.preventDefault()
      if (to >= 0 && to <= last) onGo(to)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [index, last, onGo])

  return (
    <>
      <div className="grid min-h-0 flex-1 place-items-center p-[2vmin]">
        {/* A click on the stage moves on; the keys below do the rest. */}
        {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the arrow keys move on, over the whole page */}
        <div
          ref={stageRef}
          onClick={() => index < last && onGo(index + 1)}
          className="w-full max-w-[calc((100dvh-80px)*16/9)] cursor-pointer overflow-hidden rounded-(--window-radius) border border-(--frame) shadow-(--window-shadow)"
        >
          <Stage>
            <Playing
              slides={slides}
              index={index}
              direction={direction}
              enter={enter}
            />
          </Stage>
        </div>
      </div>
      <div data-deck-keys className="flex shrink-0 justify-center pb-4">
        <div className="flex items-center gap-2 rounded-(--dock-radius) border border-(--frame) bg-(--surface) p-1.5 shadow-(--window-shadow)">
          <button
            type="button"
            aria-label="Previous slide"
            disabled={index === 0}
            onClick={() => onGo(index - 1)}
            className={KEY}
          >
            <Glyph d="M6 0v8L1 4z" />
          </button>
          <p
            aria-live="polite"
            className="min-w-[7ch] text-center font-(family-name:--font-label) text-(length:--label-size) tabular-nums"
          >
            {index + 1} / {slides.length}
          </p>
          <button
            type="button"
            aria-label="Next slide"
            disabled={index === last}
            onClick={() => onGo(index + 1)}
            className={KEY}
          >
            <Glyph d="M2 0v8l5-4z" />
          </button>
          <span aria-hidden className="mx-1 h-5 w-px bg-(--frame)" />
          {exit}
        </div>
      </div>
    </>
  )
}
