import { createFileRoute, notFound } from '@tanstack/react-router'

import { WorkSite } from '#/components/work/Pages'
import { pageHead } from '#/lib/seo'
import { site } from '#/lib/site'
import { companyPath } from '#/lib/work'

// A company's page on its own. One that isn't there is a 404, and opens
// File Not Found on the desktop like any other unknown URL.
export const Route = createFileRoute('/work/$company/')({
  loader: ({ params }) => {
    const company = site.work.find((c) => c.slug === params.company)
    if (!company) throw notFound()
    return company.slug
  },
  head: ({ loaderData: slug }) => {
    const company = site.work.find((c) => c.slug === slug)
    return company
      ? pageHead({
          path: companyPath(company),
          title: `${company.name} - ${site.title}`,
          description:
            company.about ??
            company.roles[0]?.summary ??
            site.descriptions.work,
        })
      : {}
  },
  component: function CompanyRoute() {
    const slug = Route.useLoaderData()
    return <WorkSite path={`/work/${slug}`} />
  },
})
