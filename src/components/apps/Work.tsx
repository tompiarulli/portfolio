import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { Window } from '#/components/Window'
import { SECTIONS, SURFACE, WorkPage, plain } from '#/components/work/Pages'
import { profiles, site } from '#/lib/site'
import type { Company } from '#/lib/site'
import { companyPath, workPage } from '#/lib/work'

// The keys around the address, a little wider than tall, and the Travel
// player's menu lines.
const KEY =
  'flex h-[26px] w-[28px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-(--close-radius) border border-(--ink) font-(family-name:--font-label) text-(length:--label-size) [font-weight:var(--label-weight)] tracking-(--label-tracking) [text-transform:var(--label-case)] -outline-offset-4 outline-current outline-dotted not-focus-visible:outline-none hover:bg-(--accent) hover:text-(--on-accent) active:translate-y-px disabled:pointer-events-none disabled:opacity-40 pointer-coarse:h-[36px] pointer-coarse:w-[40px]'
const OPTION =
  'flex w-full cursor-pointer items-center gap-2 px-3 py-[5px] text-left whitespace-nowrap outline-none pointer-coarse:py-3 hover:bg-(--accent) hover:text-(--on-accent) focus-visible:bg-(--accent) focus-visible:text-(--on-accent)'

/** A toolbar glyph, drawn in the text colour. */
function Glyph({ d, stroke = false }: { d: string; stroke?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 8 8" className="size-2.5 shrink-0">
      <path
        d={d}
        fill={stroke ? 'none' : 'currentColor'}
        stroke={stroke ? 'currentColor' : undefined}
        strokeWidth={1}
        strokeLinecap="square"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

const BACK = 'M6 0v8L1 4z'
const FORWARD = 'M2 0v8l5-4z'
const HOME = 'M.5 4L4 .5 7.5 4M1.5 3v4.5h5V3'
const OUT = 'M1.5 6.5l5-5M2.5 1.5h4v4'
const FOLDER = 'M.5 1.5h2.5l1 1h3.5v5h-7z'

// Bookmarks that leave for other sites, each in a new tab.
const OUTSIDE = profiles.filter(
  (p) => p.label === 'LinkedIn' || p.label === 'GitHub',
)

/** The Work pages in a browser of the desktop's own: back, forward and
 *  home keys and the address of the page shown, a bookmarks bar with a
 *  folder of companies for each section and LinkedIn and GitHub, in new
 *  tabs, and the page, which keeps its
 *  own look whatever the theme. Its history is its own:
 *  going anywhere stays in the window and never touches the URL, though
 *  every link and bookmark is a real one, so one opened in a new tab goes
 *  to its page, and Open takes the page shown there. */
export function Work() {
  // The paths gone to, and which is shown.
  const [history, setHistory] = useState({ paths: ['/work'], at: 0 })
  const page = useRef<HTMLDivElement>(null)
  // Each place's scroll, kept as it's left, for coming back to it.
  const scrolls = useRef<number[]>([])
  // Whether the last move came from the page, to take focus there.
  const fromPage = useRef(false)
  const was = useRef<string | null>(null)

  // The bookmarks folder open, if one is: one at a time, as in a browser.
  const [folder, setFolder] = useState<string | null>(null)

  const path = history.paths[history.at]!
  const shown = workPage(path)

  const leave = () => {
    scrolls.current[history.at] = page.current?.scrollTop ?? 0
    was.current = path
  }
  const go = (to: string, focus = true) => {
    if (to === path) return
    leave()
    fromPage.current = focus
    const paths = [...history.paths.slice(0, history.at + 1), to]
    // What lay ahead is gone, its scroll with it.
    scrolls.current.length = paths.length - 1
    setHistory({ paths, at: paths.length - 1 })
  }
  const step = (by: number) => {
    leave()
    fromPage.current = false
    setHistory((h) => ({ ...h, at: h.at + by }))
  }

  // A new page reads from its top, one gone back or forward to from where
  // it was left. Gone to from a link, or with the key pressed now out of
  // use (back at the start, forward at the end), a page takes focus at its
  // name, or the list at the page just read; from the bar, focus
  // otherwise stays on the key.
  useLayoutEffect(() => {
    const el = page.current
    if (!el) return
    el.scrollTop = scrolls.current[history.at] ?? 0
    const active = document.activeElement
    const stranded = active instanceof HTMLButtonElement && active.disabled
    if (!fromPage.current && !stranded) return
    // Followed from a link, the new page's name; stranded on a key, the
    // link to the page just left, if this page has one.
    const heading = el.querySelector<HTMLElement>('h3[tabindex]')
    const target = fromPage.current
      ? heading
      : (el.querySelector<HTMLElement>(`a[href="${was.current}"]`) ?? heading)
    target?.focus({ preventScroll: true })
  }, [history])

  return (
    <Window title="Work" x={4} y={-59} width={780} height={580} flush>
      {/* The browser's bars are chrome, not text: a double click on a key
          or folder never selects its name. The page and the address stay
          selectable. */}
      <div className="flex h-full min-h-0 flex-col select-none">
        <div className="flex shrink-0 items-center gap-1.5 border-b border-(--ink) p-2">
          <button
            type="button"
            aria-label="Back"
            onClick={() => step(-1)}
            disabled={history.at === 0}
            className={KEY}
          >
            <Glyph d={BACK} />
          </button>
          <button
            type="button"
            aria-label="Forward"
            onClick={() => step(1)}
            disabled={history.at === history.paths.length - 1}
            className={KEY}
          >
            <Glyph d={FORWARD} />
          </button>
          <button
            type="button"
            aria-label="Home"
            onClick={() => go('/work', false)}
            className={KEY}
          >
            <Glyph d={HOME} stroke />
          </button>
          <input
            readOnly
            aria-label="Address"
            value={new URL(path, site.url).href}
            onFocus={(e) => e.currentTarget.select()}
            className="inset-well ml-0.5 h-[26px] min-w-0 flex-1 rounded-(--close-radius) px-2 -outline-offset-4 outline-current outline-dotted select-text not-focus-visible:outline-none pointer-coarse:h-[36px]"
          />
          <a
            href={path}
            target="_blank"
            rel="noopener"
            aria-label="Open in a new tab"
            title="Open in a new tab"
            className={KEY}
          >
            {/* An arrow out of the box: it leaves the desktop. */}
            <Glyph d={OUT} stroke />
          </a>
        </div>
        <nav
          aria-label="Bookmarks"
          className="flex shrink-0 flex-wrap gap-1.5 border-b border-(--ink) px-2 py-1"
        >
          {SECTIONS.map((s) => (
            <Folder
              key={s.name}
              name={s.name}
              companies={s.companies}
              current={
                shown?.kind === 'index' ? null : (shown?.company ?? null)
              }
              onPick={go}
              open={folder === s.name}
              setOpen={setFolder}
            />
          ))}
          {OUTSIDE.map((p) => (
            <a
              key={p.label}
              href={p.url}
              target="_blank"
              rel="me noopener"
              className="flex items-center gap-1.5 rounded-(--close-radius) px-2 py-0.5 whitespace-nowrap -outline-offset-2 outline-current outline-dotted not-focus-visible:outline-none hover:bg-(--accent)/20 pointer-coarse:py-2"
            >
              {p.label}
              {/* An arrow out of the box: it opens in a new tab. */}
              <Glyph d={OUT} stroke />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </nav>
        <div
          ref={page}
          data-window-body
          className={`os-scroll min-h-0 flex-1 ${SURFACE}`}
        >
          <WorkPage path={path} inWindow go={go} />
        </div>
      </div>
    </Window>
  )
}

/** A folder on the bookmarks bar: a key with its name, opening a menu of
 *  its companies under it, drawn and worked like the Travel player's
 *  channels. Arrow keys walk it, Home and End jump to the ends, Escape
 *  closes. The bar keeps which folder is open, so with one open, pointing
 *  at another opens that one instead, as a browser's bookmarks bar does. */
function Folder({
  name,
  companies,
  current,
  onPick,
  open,
  setOpen,
}: {
  name: string
  companies: Company[]
  /** The company whose page, or showcase piece, is shown, if one is. */
  current: Company | null
  onPick: (path: string) => void
  open: boolean
  /** Sets the bar's open folder, by name. */
  setOpen: (update: (open: string | null) => string | null) => void
}) {
  // Closes this folder, if it's still the one open.
  const shut = () => setOpen((o) => (o === name ? null : o))
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) shut()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  })

  const items = () => [
    ...(list.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? []),
  ]
  useEffect(() => {
    if (!open) return
    const all = items()
    ;(all.find((a) => a.hasAttribute('aria-current')) ?? all[0])?.focus()
  }, [open])

  const close = () => {
    shut()
    button.current?.focus()
  }

  // Escape closes the menu, not the window: caught on the way down, as
  // the window listens for it before React's handlers run.
  const onEscape = (e: KeyboardEvent) => {
    if (!open || e.key !== 'Escape') return
    e.preventDefault()
    close()
  }

  const onListKeyDown = (e: KeyboardEvent) => {
    const all = items()
    const i = all.indexOf(document.activeElement as HTMLElement)
    const to =
      e.key === 'ArrowDown'
        ? Math.min(all.length - 1, i + 1)
        : e.key === 'ArrowUp'
          ? Math.max(0, i - 1)
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? all.length - 1
              : null
    if (to === null) return
    e.preventDefault()
    all[to]?.focus()
  }

  return (
    <div
      ref={root}
      onKeyDownCapture={onEscape}
      // Tabbing out of the menu closes it, as clicking away does.
      onBlur={(e) => {
        if (open && !e.currentTarget.contains(e.relatedTarget)) shut()
      }}
      className="relative"
    >
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => (o === name ? null : name))}
        // With another folder open, pointing at this one opens it instead.
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return
          setOpen((o) => (o !== null && o !== name ? name : o))
        }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown') return
          e.preventDefault()
          setOpen(() => name)
        }}
        className={`flex cursor-pointer items-center gap-1.5 rounded-(--close-radius) px-2 py-0.5 whitespace-nowrap -outline-offset-2 outline-current outline-dotted not-focus-visible:outline-none pointer-coarse:py-2 ${
          open ? 'bg-(--accent) text-(--on-accent)' : 'hover:bg-(--accent)/20'
        }`}
      >
        <Glyph d={FOLDER} stroke />
        {name}
      </button>
      {open && (
        <div
          ref={list}
          role="menu"
          aria-label={name}
          tabIndex={-1}
          onKeyDown={onListKeyDown}
          className="absolute top-full left-0 z-10 mt-1 min-w-[200px] rounded-(--close-radius) border border-(--frame) bg-(--surface) py-1 shadow-(--window-shadow)"
        >
          {companies.map((c) => {
            const on = c.slug === current?.slug
            return (
              <a
                key={c.slug}
                href={companyPath(c)}
                role="menuitem"
                tabIndex={-1}
                aria-current={on ? 'page' : undefined}
                onClick={(e) => {
                  if (!plain(e)) return
                  e.preventDefault()
                  close()
                  onPick(companyPath(c))
                }}
                className={OPTION}
              >
                <span className="flex-1">{c.name}</span>
                {/* A lamp for the company shown, like the dock's. */}
                <span
                  aria-hidden
                  className={`size-[5px] shrink-0 border border-current ${on ? 'bg-current' : 'opacity-0'}`}
                />
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
