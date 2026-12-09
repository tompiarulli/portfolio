import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  useRouterState,
} from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { createIsomorphicFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { Suspense, lazy, useEffect } from 'react'

import { Desktop } from '#/components/Desktop'
import { ogImage, pageHead } from '#/lib/seo'
import { site } from '#/lib/site'
import { themeBootScript } from '#/lib/theme'
import { NOT_FOUND_PATH, isDeckPage, isHome } from '#/lib/windows'

// Inlined rather than linked: the stylesheet was the only render-blocking
// request, an extra round trip before first paint on a slow connection. It
// is about 9 kB compressed and the site is one page, so caching it
// separately buys little.
import appCss from '#/styles.css?inline'

const Devtools = import.meta.env.DEV
  ? lazy(async () => {
      const [{ TanStackDevtools }, { TanStackRouterDevtoolsPanel }] =
        await Promise.all([
          import('@tanstack/react-devtools'),
          import('@tanstack/react-router-devtools'),
        ])
      return {
        default: () => (
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              { name: 'Router', render: <TanStackRouterDevtoolsPanel /> },
            ]}
          />
        ),
      }
    })
  : () => null

// The browser tints its toolbar to theme-color, matched to the menu bar's
// --surface. This hex is the one colour kept outside styles.css: static HTML
// can only carry one, so it is the default theme's (Orbital's --surface)
// and has to move with it. useThemeColor swaps in the live theme's.
const DEFAULT_THEME_COLOR = '#0a0a0a'

/** Copies the theme's --surface into theme-color, now and whenever the theme
 *  changes. It waits for hydration: React matches the meta tag by its
 *  content, so changing it any earlier makes React add a second one. */
function useThemeColor() {
  useEffect(() => {
    const root = document.documentElement
    const sync = () => {
      const meta = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]',
      )
      const color = getComputedStyle(root).getPropertyValue('--surface').trim()
      if (meta && color) meta.content = color
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => observer.disconnect()
  }, [])
}

// A URL no route matches leaves the root matched alone. The server answers
// those with a 404, and the desktop opens File Not Found for them. A catch-
// all route would do the same, but its match is keyed by the URL, so
// 404.html (rendered at /404) wouldn't hydrate cleanly at any other URL.
const notFoundHead = pageHead({
  path: NOT_FOUND_PATH,
  title: `File Not Found - ${site.title}`,
  description: site.descriptions.notFound,
  noindex: true,
})

// The prerender only writes pages that answer 200, so /404 does, to be
// rendered into 404.html. Once deployed, /404 is that static file, and the
// Worker renders any other unknown URL with a 404 (see src/server.ts).
const keepPrerenderedNotFound = createIsomorphicFn().server(
  (pathname: string) => {
    if (pathname === NOT_FOUND_PATH) setResponseStatus(200)
  },
)

export const Route = createRootRoute({
  loader: ({ location }) => keepPrerenderedNotFound(location.pathname),
  head: ({ matches }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      // Every page sets its own title and description. The root matched
      // alone, or a write-up that isn't there, is a URL with nothing
      // behind it.
      ...(matches.length > 1 && isPage(matches.at(-1)!.pathname)
        ? [{ title: site.title }]
        : notFoundHead.meta),
      { name: 'theme-color', content: DEFAULT_THEME_COLOR },
      { property: 'og:site_name', content: site.name },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:image', content: ogImage.url },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: String(ogImage.width) },
      { property: 'og:image:height', content: String(ogImage.height) },
      { property: 'og:image:alt', content: ogImage.alt },
      // X falls back to the og: tags for everything else.
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    styles: [{ children: appCss }],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
    ],
    scripts: [{ children: themeBootScript }],
  }),
  shellComponent: RootDocument,
  component: Root,
  // Nothing to render for a not-found: the desktop shows its own window.
  notFoundComponent: () => null,
  errorComponent: RootError,
})

/** The desktop, at its one URL and for every unknown one, or a deck on
 *  a page of its own. */
function Root() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  return isDeckPage(pathname) ? <Outlet /> : <Desktop />
}

/** Whether a URL has a page behind it: the desktop's, a Work page, or a
 *  deck's. */
const isPage = (pathname: string) => isHome(pathname) || isDeckPage(pathname)

function RootDocument({ children }: { children: React.ReactNode }) {
  useThemeColor()
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Suspense>
          <Devtools />
        </Suspense>
        <Scripts />
      </body>
    </html>
  )
}

/** Stands in for the whole desktop, which is what failed, so it draws a
 *  plain alert box in the window chrome's tokens rather than a Window. The
 *  error itself only reaches the console, and in full only in development. */
function RootError({ error }: ErrorComponentProps) {
  // Deliberate: the console is the only place a crash is reported.
  if (import.meta.env.DEV) {
    // oxlint-disable-next-line no-console
    console.error(error)
  } else {
    // oxlint-disable-next-line no-console
    console.error(
      'Desktop error:',
      error instanceof Error ? error.message : 'Unknown error',
    )
  }
  return (
    <div className="grid h-dvh place-items-center bg-(--desk) p-4">
      <section
        role="alertdialog"
        aria-labelledby="error-title"
        aria-describedby="error-body"
        className="w-[360px] max-w-full border border-(--ink) bg-(--surface) shadow-(--window-shadow)"
      >
        <h1
          id="error-title"
          className="font-title flex h-(--title-height) items-center justify-center border-b border-(--ink) bg-(--title) text-(length:--title-size) [font-weight:var(--title-weight)] text-(--on-title) [text-transform:var(--title-case)]"
        >
          Error
        </h1>
        <div className="p-5">
          <p id="error-body">
            Something went wrong and the desktop quit unexpectedly. Restart to
            try again.
          </p>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => location.reload()}
              className="bevel font-title active:bevel-pressed cursor-pointer px-6 py-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink)"
            >
              Restart
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
