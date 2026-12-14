import type { MDXComponents } from 'mdx/types'

export const LINK =
  'underline decoration-1 underline-offset-2 outline-offset-2 outline-current outline-dotted not-focus-visible:outline-none'

/** A screenshot, with its size given so the page holds its place while it
 *  loads, and a caption under it. Drawn smooth: it's a picture of the
 *  thing, not a backdrop scaled up. */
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
    <figure className="my-8">
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full border border-(--page-rule)"
      />
      {caption && (
        <figcaption className="mt-2 text-[14px] text-(--page-muted)">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

/** A figure that stands out, over what it measures: `8 weeks`, from
 *  kickoff to TestFlight. A run of them sits in a row. */
export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col border-t-2 border-(--page-rule) pt-2">
      <span className="font-(family-name:--page-display) text-[40px] leading-none tracking-tight">
        {value}
      </span>
      <span className="mt-1 text-[14px] text-(--page-muted)">{label}</span>
    </div>
  )
}

/** Stats in a row, wrapping on a phone. */
export function Stats({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-8 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-6">
      {children}
    </div>
  )
}

/** What a write-up's Markdown draws as on the Work pages, and the parts it
 *  can use without importing them. Its `##` sections sit under the page's
 *  name: `h2`s on a page of its own, `h4`s in the Work window, under its
 *  title and the page's. */
export function mdxComponents(inWindow: boolean): MDXComponents {
  const Section = inWindow ? 'h4' : 'h2'
  return {
    Shot,
    Stat,
    Stats,
    h2: ({ children, ...props }) => (
      <Section
        className="mt-10 font-(family-name:--page-display) text-[26px] leading-tight"
        {...props}
      >
        {children}
      </Section>
    ),
    p: (props) => <p className="mt-4" {...props} />,
    ul: (props) => (
      <ul className="mt-4 list-disc space-y-1.5 pl-5" {...props} />
    ),
    a: ({ children, ...props }) => (
      <a className={LINK} {...props}>
        {children}
      </a>
    ),
  }
}
