import { useRouter } from '@tanstack/react-router'
import {
  Fragment,
  Suspense,
  createContext,
  lazy,
  useContext,
  useLayoutEffect,
  useRef,
} from 'react'
import type { ComponentProps, MouseEvent } from 'react'

import { LINK, mdxComponents } from '#/components/work/mdx'
import { writeUps } from '#/lib/pages'
import { profiles, site } from '#/lib/site'
import type { Company, Section, Showcase } from '#/lib/site'
import {
  companyPath,
  dates,
  piecePath,
  span,
  workPage,
  years,
} from '#/lib/work'

const linkedIn = profiles.find((p) => p.label === 'LinkedIn')

/** The sections, in order, each with its companies, most recent first. */
export const SECTIONS = (
  ['Career', 'Side Projects', 'Community'] satisfies Section[]
)
  .map((name) => ({
    name,
    companies: site.work.filter((c) => c.section === name),
  }))
  .filter((s) => s.companies.length > 0)

// Each write-up, loaded the first time it's opened (see src/content/work/).
const BODIES = Object.fromEntries(
  Object.entries(writeUps).map(([name, load]) => [name, lazy(load!)]),
)

/** The page itself, in its own tokens rather than the theme's. Sizes are
 *  in pixels, and spacing steps 4 px, since the desktop sets the root font
 *  size, and so every rem, to the theme's text. */
export const SURFACE =
  '[--spacing:4px] bg-(--page) font-(family-name:--page-font) text-[16px] leading-[1.6] text-(--page-ink) select-text'

const COLUMN = 'mx-auto w-full max-w-[720px] px-6 py-8 sm:px-10'
const DISPLAY = 'font-(family-name:--page-display) tracking-tight'
const MUTED = 'text-[14px] text-(--page-muted)'
const RULED = `border-b border-(--page-rule) pb-1 tracking-wide uppercase ${MUTED}`
const NAME = `mt-4 ${DISPLAY} text-[clamp(36px,7vw,56px)] leading-[1.05] text-balance outline-none`

/** Whether a click is a plain one, to be kept where it is, rather than
 *  one asking for a new tab or window. */
export const plain = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/** Where the pages are read: on their own, or in the Work window, under
 *  its title, where their headings step down two. `go` reads a page in
 *  place of following its link. */
const Where = createContext<{ inWindow: boolean; go: (path: string) => void }>({
  inWindow: false,
  go: () => {},
})

/** A heading, at its level on the page. */
function Heading({
  level,
  ...props
}: { level: 1 | 2 | 3 } & ComponentProps<'h1'>) {
  const { inWindow } = useContext(Where)
  const Tag = `h${level + (inWindow ? 2 : 0)}` as 'h1'
  return <Tag {...props} />
}

/** A link to another Work page, read in place on a plain click. */
function PageLink({
  to,
  children,
  ...props
}: { to: string } & ComponentProps<'a'>) {
  const { go } = useContext(Where)
  return (
    <a
      href={to}
      onClick={(e) => {
        if (!plain(e)) return
        e.preventDefault()
        go(to)
      }}
      {...props}
    >
      {children}
    </a>
  )
}

/** The way up: the list, then the company, for a showcase piece. */
function Crumbs({ company }: { company?: Company }) {
  return (
    <nav aria-label="Breadcrumb" className={MUTED}>
      <PageLink to="/work" className={LINK}>
        {site.workPage.masthead}
      </PageLink>
      {company && (
        <>
          {' / '}
          <PageLink to={companyPath(company)} className={LINK}>
            {company.name}
          </PageLink>
        </>
      )}
    </nav>
  )
}

/** A write-up, as it loads. */
function Body({ name }: { name: string }) {
  const { inWindow } = useContext(Where)
  const Post = BODIES[name]
  if (!Post) return null
  return (
    <Suspense fallback={<p className={`mt-4 ${MUTED}`}>Loading…</p>}>
      <Post components={mdxComponents(inWindow)} />
    </Suspense>
  )
}

/** Terms and what they are, in a ruled block, for skimming. */
function Facts({ facts }: { facts: [string, string | undefined][] }) {
  return (
    <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-y border-(--page-rule) py-3 text-[14px]">
      {facts
        .filter((f): f is [string, string] => Boolean(f[1]))
        .map(([term, value]) => (
          <Fragment key={term}>
            <dt className="text-(--page-muted)">{term}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
    </dl>
  )
}

/** The list: the masthead, then each section's companies, each a line
 *  with what it does and its years, linking to its page. */
function Index() {
  return (
    <div className={COLUMN}>
      <header className="border-y-2 border-(--page-rule) py-3">
        <Heading
          level={1}
          tabIndex={-1}
          className={`${DISPLAY} text-[clamp(48px,10vw,80px)] leading-none outline-none`}
        >
          {site.workPage.masthead}
        </Heading>
      </header>
      <p className={`mt-3 tracking-wide uppercase ${MUTED}`}>
        {site.workPage.blurb}
      </p>
      {SECTIONS.map((section) => (
        <section key={section.name} className="mt-10">
          <Heading level={2} className={RULED}>
            {section.name}
          </Heading>
          <ul>
            {section.companies.map((c) => (
              <li key={c.slug} className="border-b border-(--page-rule)">
                <PageLink
                  to={companyPath(c)}
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-3 outline-offset-2 outline-current outline-dotted not-focus-visible:outline-none"
                >
                  <span
                    className={`${DISPLAY} text-[22px] leading-tight group-hover:underline`}
                  >
                    {c.name}
                  </span>
                  <span className={`tabular-nums ${MUTED}`}>
                    {years(span(c))}
                  </span>
                  {c.about && (
                    <span className={`col-span-2 mt-0.5 ${MUTED}`}>
                      {c.about}
                    </span>
                  )}
                </PageLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {linkedIn && (
        <p className={`mt-10 ${MUTED}`}>
          {site.workLink}{' '}
          <a href={linkedIn.url} rel="me" className={LINK}>
            {linkedIn.label}
          </a>
        </p>
      )}
    </div>
  )
}

/** A company: what it does and every role there with its dates, then its
 *  write-up, or until there is one each role's summary and highlights,
 *  then its showcase, a card for each piece, linking to its page. */
function CompanyPage({ company }: { company: Company }) {
  return (
    <article className={COLUMN}>
      <Crumbs />
      <Heading level={1} tabIndex={-1} className={NAME}>
        {company.name}
      </Heading>
      {company.about && <p className="mt-3 text-[19px]">{company.about}</p>}
      <dl className="mt-6 grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-y border-(--page-rule) py-3 text-[14px]">
        {company.roles.map((r) => (
          <Fragment key={r.role}>
            <dt>{r.role}</dt>
            <dd className="text-(--page-muted) tabular-nums">{dates(r)}</dd>
          </Fragment>
        ))}
      </dl>
      {company.slug in BODIES ? (
        <Body name={company.slug} />
      ) : (
        company.roles.map((r) => (
          <section key={r.role}>
            {company.roles.length > 1 && (
              <Heading
                level={2}
                className={`mt-10 ${DISPLAY} text-[26px] leading-tight`}
              >
                {r.role}
              </Heading>
            )}
            <p className="mt-4">{r.summary}</p>
            {r.highlights.length > 0 && (
              <ul className="mt-4 list-disc space-y-1.5 pl-5">
                {r.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
          </section>
        ))
      )}
      {company.showcase.length > 0 && (
        <section className="mt-12">
          <Heading level={2} className={RULED}>
            Showcase
          </Heading>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {company.showcase.map((s) => (
              <li
                key={s.slug}
                className="flex flex-col border border-(--page-rule) p-4"
              >
                <Heading
                  level={3}
                  className={`${DISPLAY} text-[24px] leading-tight`}
                >
                  {s.name}
                </Heading>
                <p className={`mt-1 ${MUTED}`}>
                  {[s.role, s.year].filter(Boolean).join(' · ')}
                </p>
                <p className="mt-2 flex-1">{s.summary}</p>
                <PageLink
                  to={piecePath(company, s)}
                  aria-label={`Learn more about ${s.name}`}
                  className={`mt-4 self-start ${LINK}`}
                >
                  Learn more →
                </PageLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

/** A piece of a company's showcase: its name, what it is, the role, year
 *  and stack, then its write-up. */
function PiecePage({ company, piece }: { company: Company; piece: Showcase }) {
  return (
    <article className={COLUMN}>
      <Crumbs company={company} />
      <Heading level={1} tabIndex={-1} className={NAME}>
        {piece.name}
      </Heading>
      <p className="mt-3 text-[19px]">{piece.summary}</p>
      <Facts
        facts={[
          ['Company', company.name],
          ['Role', piece.role],
          ['Year', piece.year],
          ['Stack', piece.stack],
        ]}
      />
      <Body name={`${company.slug}/${piece.slug}`} />
    </article>
  )
}

/** The Work page at `path`, read on its own or in the Work window. */
export function WorkPage({
  path,
  inWindow = false,
  go,
}: {
  path: string
  inWindow?: boolean
  go: (path: string) => void
}) {
  const page = workPage(path)
  return (
    <Where.Provider value={{ inWindow, go }}>
      {page?.kind === 'company' ? (
        <CompanyPage company={page.company} />
      ) : page?.kind === 'piece' ? (
        <PiecePage company={page.company} piece={page.piece} />
      ) : (
        <Index />
      )}
    </Where.Provider>
  )
}

/** A Work page on its own, at `path`: the page, with a way back to the
 *  desktop, going between pages without reloading, each from its top. */
export function WorkSite({ path }: { path: string }) {
  const router = useRouter()
  const scroller = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0
  }, [path])
  return (
    <div ref={scroller} className={`h-dvh overflow-y-auto ${SURFACE}`}>
      <nav
        aria-label="Site"
        className="mx-auto w-full max-w-[720px] px-6 pt-6 text-[14px] sm:px-10"
      >
        <a href="/" className={LINK}>
          {site.name}
        </a>
      </nav>
      <main>
        <WorkPage path={path} go={(to) => router.history.push(to)} />
      </main>
    </div>
  )
}
