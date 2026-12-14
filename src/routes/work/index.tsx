import { createFileRoute } from '@tanstack/react-router'

import { WorkSite } from '#/components/work/Pages'
import { pageHead } from '#/lib/seo'
import { site } from '#/lib/site'

// The Work pages on their own, without the desktop; the Work window reads
// the same pages.
export const Route = createFileRoute('/work/')({
  head: () =>
    pageHead({
      path: '/work',
      title: `${site.workPage.masthead} - ${site.title}`,
      description: site.descriptions.work,
    }),
  component: () => <WorkSite path="/work" />,
})
