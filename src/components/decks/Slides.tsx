import type { MDXComponents } from 'mdx/types'
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  useReducedMotion,
} from 'motion/react'
import type { Variants } from 'motion/react'
import * as m from 'motion/react-m'
import {
  Children,
  Suspense,
  createContext,
  isValidElement,
  use,
  useContext,
  useEffect,
  useRef,
} from 'react'
import type { ReactElement, ReactNode } from 'react'

import type { Deck } from '#/lib/decks'

/** How a slide is shown: playing, moving `direction` (1 forward, -1
 *  back), or still, as it ends up, in a preview or an outline. `level` is
 *  the heading level a slide's `#` takes where it's shown. */
const Showing = createContext<{
  still: boolean
  direction: number
  level: number
}>({ still: true, direction: 1, level: 2 })

// A slide comes in from the way it's going and leaves the other way, its
// parts following one after another. Slower than the desktop's 150 to
// 200 ms: these are a presentation's moves, not the chrome's.
const SLIDE: Variants = {
  hidden: (direction: number) => ({ opacity: 0, x: direction * 48 }),
  shown: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      ease: [0.2, 0, 0, 1],
      delayChildren: 0.15,
      staggerChildren: 0.09,
    },
  },
  gone: (direction: number) => ({
    opacity: 0,
    x: direction * -48,
    transition: { duration: 0.25, ease: [0.4, 0, 1, 1] },
  }),
}

/** A part of a slide, rising into place in its turn. */
const ITEM: Variants = {
  hidden: { opacity: 0, y: 20 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.2, 0, 0, 1] },
  },
}

/** A run of parts, each in its turn. */
const RUN: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.12 } },
}

/** A slide: its parts, centred on the stage unless it says otherwise,
 *  coming in one after another. */
export function Slide({
  children,
  align = 'center',
}: {
  children: ReactNode
  align?: 'center' | 'top'
}) {
  const { still, direction } = useContext(Showing)
  return (
    <m.section
      custom={direction}
      variants={SLIDE}
      initial={still ? false : 'hidden'}
      animate="shown"
      exit="gone"
      className={`absolute inset-0 flex flex-col gap-[2.4cqw] p-[7cqw] ${align === 'top' ? 'justify-start' : 'justify-center'}`}
    >
      {children}
    </m.section>
  )
}

/** Parts that come in one after another, inside a slide. */
export function Build({ children }: { children: ReactNode }) {
  return (
    <m.div variants={RUN} className="flex flex-col gap-[2cqw]">
      {children}
    </m.div>
  )
}

/** Two columns side by side, each part in its turn. */
export function Columns({ children }: { children: ReactNode }) {
  return (
    <m.div
      variants={RUN}
      className="grid flex-1 grid-cols-2 items-center gap-[5cqw]"
    >
      {children}
    </m.div>
  )
}

/** A figure that counts up to `value` as it comes in, over what it
 *  measures. Counted by hand, a frame at a time, rather than with
 *  Motion's own animate, which would bring the rest of its engine. */
export function Stat({
  value,
  prefix = '',
  suffix = '',
  label,
}: {
  value: number
  prefix?: string
  suffix?: string
  label: string
}) {
  const { still } = useContext(Showing)
  const reduced = useReducedMotion()
  const figure = useRef<HTMLSpanElement>(null)
  const show = (n: number) => `${prefix}${Math.round(n)}${suffix}`
  useEffect(() => {
    const el = figure.current
    if (!el || still || reduced) return
    const DELAY = 400
    const DURATION = 1400
    let frame = 0
    const start = performance.now() + DELAY
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / DURATION))
      // Quick off the mark, settling as it lands.
      el.textContent = show(value * (1 - (1 - t) ** 3))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    el.textContent = show(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  })
  return (
    <m.div variants={ITEM} className="flex flex-col">
      <span
        ref={figure}
        className="font-(family-name:--deck-font) text-[9cqw] leading-none text-(--deck-accent) tabular-nums"
      >
        {show(value)}
      </span>
      <span className="mt-[1cqw] text-[2.2cqw] text-(--deck-muted)">
        {label}
      </span>
    </m.div>
  )
}

/** A screenshot, scaling up into place, with its size given so the stage
 *  holds its place while it loads. */
export function Shot({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string
  alt: string
  width: number
  height: number
  caption?: string
}) {
  return (
    <m.figure
      variants={{
        hidden: { opacity: 0, scale: 0.94 },
        shown: {
          opacity: 1,
          scale: 1,
          transition: { duration: 0.6, ease: [0.2, 0, 0, 1] },
        },
      }}
      className="flex min-h-0 flex-col items-center"
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="max-h-[55cqh] w-auto max-w-full object-contain"
      />
      {caption && (
        <figcaption className="mt-[1cqw] text-[1.8cqw] text-(--deck-muted)">
          {caption}
        </figcaption>
      )}
    </m.figure>
  )
}

const HEADINGS = { 2: m.h2, 3: m.h3, 4: m.h4, 5: m.h5, 6: m.h6 }

/** A heading at its level where the slide is shown. */
function Heading({
  step,
  className,
  children,
}: {
  step: 0 | 1
  className: string
  children?: ReactNode
}) {
  const { level } = useContext(Showing)
  const Tag =
    HEADINGS[Math.max(2, Math.min(6, level + step)) as keyof typeof HEADINGS]
  return (
    <Tag variants={ITEM} className={className}>
      {children}
    </Tag>
  )
}

// The deck shown, for its cover to read its name and details from.
const Shown = createContext<Deck | null>(null)

/** A deck's cover: its name, and who for, as what, and when, from
 *  site.ts, so a deck needn't repeat them. */
export function Cover() {
  const deck = useContext(Shown)
  if (!deck) return null
  const { piece, company } = deck
  return (
    <>
      <Heading
        step={0}
        className="font-(family-name:--deck-font) text-[6.4cqw] leading-[1.04] tracking-tight text-balance"
      >
        {piece.name}
      </Heading>
      <m.p
        variants={ITEM}
        className="text-[2.3cqw] leading-[1.4] text-(--deck-accent)"
      >
        {[company.name, piece.role, piece.year].filter(Boolean).join(' · ')}
      </m.p>
    </>
  )
}

/** What a deck's Markdown draws as, and the parts it can use without
 *  importing them. */
const COMPONENTS: MDXComponents = {
  Cover,
  Slide,
  Build,
  Columns,
  Stat,
  Shot,
  h1: ({ children }) => (
    <Heading
      step={0}
      className="font-(family-name:--deck-font) text-[6.4cqw] leading-[1.04] tracking-tight text-balance"
    >
      {children}
    </Heading>
  ),
  h2: ({ children }) => (
    <Heading
      step={1}
      className="font-(family-name:--deck-font) text-[4cqw] leading-[1.1] tracking-tight text-balance"
    >
      {children}
    </Heading>
  ),
  p: ({ children }) => (
    <m.p variants={ITEM} className="max-w-[70cqw] text-[2.3cqw] leading-[1.4]">
      {children}
    </m.p>
  ),
  ul: ({ children }) => (
    <m.ul variants={RUN} className="flex flex-col gap-[1.4cqw]">
      {children}
    </m.ul>
  ),
  li: ({ children }) => (
    <m.li
      variants={ITEM}
      className="grid grid-cols-[2.4cqw_1fr] text-[2.3cqw] leading-[1.35]"
    >
      <span aria-hidden className="text-(--deck-accent)">
        ›
      </span>
      <span>{children}</span>
    </m.li>
  ),
  strong: ({ children }) => (
    <strong className="font-normal text-(--deck-accent)">{children}</strong>
  ),
}

// Each deck's module, loading or loaded, asked for the first time it's
// shown.
const MODULES = new Map<string, ReturnType<Deck['load']>>()
const moduleOf = (deck: Deck) => {
  let mod = MODULES.get(deck.slug)
  if (!mod) {
    mod = deck.load()
    MODULES.set(deck.slug, mod)
  }
  return mod
}

/** A deck's slides, loaded, handed to `render` to show. */
export function DeckSlides({
  deck,
  render,
  fallback = null,
}: {
  deck: Deck
  render: (slides: ReactElement[]) => ReactNode
  fallback?: ReactNode
}) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Shown.Provider value={deck}>
          <Suspense fallback={fallback}>
            <Loaded deck={deck} render={render} />
          </Suspense>
        </Shown.Provider>
      </MotionConfig>
    </LazyMotion>
  )
}

/** Reads the deck's slides out of its MDX: its content is a function of
 *  the components it draws with, returning a fragment of its top-level
 *  parts, the slides among them. */
function Loaded({
  deck,
  render,
}: {
  deck: Deck
  render: (slides: ReactElement[]) => ReactNode
}) {
  const { default: content } = use(moduleOf(deck))
  const tree = content({ components: COMPONENTS })
  const parts = isValidElement<{ children?: ReactNode }>(tree)
    ? tree.props.children
    : null
  return render(
    Children.toArray(parts).filter(
      (c): c is ReactElement => isValidElement(c) && c.type === Slide,
    ),
  )
}

/** The 16:9 stage a slide plays on, its type sized to its width. */
export function Stage({
  children,
  className = '',
}: {
  children?: ReactNode
  className?: string
}) {
  return (
    <div
      className={`[container-type:size] relative aspect-video w-full overflow-hidden bg-(--deck-bg) font-(family-name:--deck-text) text-(--deck-ink) ${className}`}
    >
      {children}
    </div>
  )
}

/** A slide as it ends up, without moving: for a preview or an outline. */
export function Still({
  slide,
  level = 3,
}: {
  slide: ReactElement | undefined
  level?: number
}) {
  return (
    <Showing.Provider value={{ still: true, direction: 1, level }}>
      {slide}
    </Showing.Provider>
  )
}

/** One slide of a deck playing, swapped for the next as `index` moves:
 *  the old one leaving, then the new one coming in. The first comes in
 *  too, unless `enter` is false, as on a deck's own page, where it's
 *  there from the first paint. */
export function Playing({
  slides,
  index,
  direction,
  enter = true,
}: {
  slides: ReactElement[]
  index: number
  direction: number
  enter?: boolean
}) {
  return (
    <Showing.Provider value={{ still: false, direction, level: 2 }}>
      <AnimatePresence mode="wait" custom={direction} initial={enter}>
        <SlideAt key={index} slide={slides[index]} />
      </AnimatePresence>
    </Showing.Provider>
  )
}

// A slide under its own key, so moving to another plays the exit.
function SlideAt({ slide }: { slide: ReactElement | undefined }) {
  return slide ?? null
}
