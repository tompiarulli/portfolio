import type { MDXContent } from 'mdx/types'

type Load = () => Promise<{ default: MDXContent }>

// Each loads on its own, when its page is opened.
const FILES = import.meta.glob<{ default: MDXContent }>([
  '/src/content/work/*.mdx',
  '/src/content/work/*/*.mdx',
])

/** Every write-up's loader, by its path under src/content/work/, without
 *  `.mdx`: `nerd-street` for a company, `nerd-street/localhost-app` for a
 *  piece of its showcase. */
export const writeUps: Partial<Record<string, Load>> = Object.fromEntries(
  Object.entries(FILES).map(([path, load]) => [
    path.slice('/src/content/work/'.length, -'.mdx'.length),
    load,
  ]),
)
