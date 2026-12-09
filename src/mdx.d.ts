// The Work window's write-ups are MDX (src/content/work/). Their types come
// from @types/mdx, which needs React's JSX namespace to type what they render.
import type * as React from 'react'

declare module 'mdx/types.js' {
  export import JSX = React.JSX
}
