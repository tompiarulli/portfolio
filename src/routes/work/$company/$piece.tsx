import { createFileRoute, notFound } from '@tanstack/react-router'

import { WorkSite } from '#/components/work/Pages'
import { pageHead } from '#/lib/seo'
import { site } from '#/lib/site'
import { workPage } from '#/lib/work'

// A piece of a company's showcase on its own. One that isn't there is a
// 404, and opens File Not Found on the desktop like any other unknown URL.
export const Route = createFileRoute('/work/$company/$piece')({
  loader: ({ params }) => {
    const path = `/work/${params.company}/${params.piece}`
    if (workPage(path)?.kind !== 'piece') throw notFound()
    return path
  },
  head: ({ loaderData: path }) => {
    const page = path ? workPage(path) : null
    return page?.kind === 'piece'
      ? pageHead({
          path: path!,
          title: `${page.piece.name} - ${page.company.name} - ${site.title}`,
          description: page.piece.summary,
        })
      : {}
  },
  component: function PieceRoute() {
    return <WorkSite path={Route.useLoaderData()} />
  },
})
