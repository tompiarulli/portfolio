import { travel } from '#/lib/travel.gen'

const version = '9.2'

/** A name as a file name or URL path: `Localhost App` is `localhost-app`. */
export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Where the Work pages file a company, and the folders on the Work
 *  window's bookmarks bar. */
export type Section = 'Career' | 'Side Projects' | 'Community'

export type Role = {
  role: string
  /** First and last month, as `YYYY-MM`, or year as `YYYY` where the
   *  month isn't known; `present` for one still going. */
  start: string
  end: string
  /** The role in a sentence or two, for `work.txt` in the Terminal, and
   *  the company's page until it has a write-up. */
  summary: string
  /** What I did there, a line each, read until the company has a
   *  write-up. */
  highlights: string[]
}

/** A piece of work shown off on its company's page, with a page of its
 *  own: `/work/<company>/<slug>`, written up in
 *  `src/content/work/<company>/<slug>.mdx`. */
export type Showcase = {
  /** Its name, on its card and its page: `Localhost App`. */
  name: string
  /** Its name as a file name, `localhost-app`, set from it. */
  slug: string
  /** What it is, in a line, on its card and in search results. */
  summary: string
  role?: string
  /** When, as `2021` or `2023–2026`. */
  year?: string
  /** What it was built with. */
  stack?: string
}

/** A company on the Work pages, at `/work/<slug>`: its roles, newest
 *  first, its write-up, `src/content/work/<slug>.mdx` if it has one, and
 *  its showcase. */
export type Company = {
  name: string
  /** Its name as a file name, `nerd-street`, set from it: the part
   *  before any ` + ` or ` (`, so `III Tech + STIIIZY` is `iii-tech`. */
  slug: string
  section: Section
  /** What the company does, in a line. */
  about?: string
  roles: Role[]
  showcase: Showcase[]
}

type Draft<T> = Omit<T, 'slug'>
type CompanyDraft = Omit<Company, 'slug' | 'showcase'> & {
  showcase: Draft<Showcase>[]
}

export const site = {
  url: 'https://tompiarulli.com',
  name: 'Tom Piarulli',
  title: 'Tom Piarulli ☼',
  tagline: 'Software Engineer',
  /** What search results and link previews say about the site's two pages. */
  descriptions: {
    home: 'Portfolio of Tom Piarulli, a software engineer with 15+ years across engineering, product and design, most recently CTO at Nerd Street. Built as a small late-90s desktop.',
    notFound: "This page isn't on Tom Piarulli's desktop.",
    work: 'Case studies of things Tom Piarulli built, and notes on building them.',
  },
  /** Each page's main heading, for screen readers and outlines; on screen,
   *  the windows' own titles say it. */
  headings: {
    home: 'Tom Piarulli, software engineer',
    notFound: 'File Not Found',
  },
  letter: [
    'Welcome to my small corner of the internet.',
    "I'm a software developer with 15+ years of experience across engineering, product, and design. Most recently I was CTO at Nerd Street, an esports events company.",
    "I'm also a former digital nomad and 90s kid who loves travel, movies, and pop culture.",
  ],
  signoff: '- Tom',
  /** The Work pages, at /work and in the Work window: a masthead, then
   *  every company, most recent first, by section, with a link at the foot
   *  to the full history on LinkedIn. Roles at one company are one entry. */
  workPage: {
    masthead: 'Work',
    blurb: "Where I've worked, and what I built there.",
  },
  work: (
    [
      {
        name: 'Nerd Street',
        section: 'Career',
        about:
          'Esports venues, events, and camps, funded by Founders Fund, Comcast, and Five Below',
        roles: [
          {
            role: 'Chief Technology Officer',
            start: '2023-07',
            end: '2026-09',
            summary:
              'Hands-on CTO who led architecture and development of the consumer platform, payments, and data infrastructure. The platform has powered 3,700+ events, including tournaments with Riot Games, Ubisoft, and BLAST.',
            highlights: [
              "Established a strategic plan spanning infrastructure consolidation, a new admin and CMS, BI, and a product roadmap, mapped to the company's annual priorities",
              'Rebuilt business intelligence from the ground up: Snowflake warehouse, Fivetran ETL, a custom connector for the venue PC-management system, and Hex dashboards for all-hands, board, and investor reporting',
              'Ran successive rounds of vendor and infrastructure consolidation, reducing recurring spend by $50K+ a year with no loss of product capability',
              'Built the foundation for Lobby, a multi-tenant events and ticketing platform: architecture, shared component library, draft/publish versioning, and WorkOS authentication on Next.js and Cloudflare',
              'Led an AI adoption initiative, building custom Slack agents integrated with company tools using Mastra',
            ],
          },
          {
            role: 'Head of Platform',
            start: '2023-01',
            end: '2023-06',
            summary:
              'Took over the platform after a company restructuring and owned it end to end, running product, engineering, and DevOps across two websites, a CMS, an events platform, a mobile app, and venue integrations.',
            highlights: [
              'Audited ~30 SaaS and cloud services, took over core accounts and infrastructure, and fixed a broken CI/CD pipeline in week one',
              'Stood up a Turborepo/tRPC monorepo with shared packages and GitHub Actions deployments alongside the legacy platform, cutting deploys from 25 minutes to 40 seconds',
              'Led the move to a new support platform, re-engineering its integrations and triage process while cutting costs by over 80%',
              'Designed and launched a private-event booking funnel, bringing in 220+ requests in its first year',
              'Ran the platform through the restructuring with no downtime or significant incidents while shipping product work',
            ],
          },
          {
            role: 'Development Lead',
            start: '2021-01',
            end: '2022-12',
            summary:
              "One of the technical leads on the web platform while Nerd Street ran Riot Games' North American VALORANT Challengers, with ~6,000 players competing across its tournaments in 2021.",
            highlights: [
              'Built tournament hubs end to end in three weeks: GraphQL schema, data model, admin with live preview, and frontend',
              'Launched the consumer app on both app stores, moving it to bare React Native and adding component, unit, and Detox end-to-end tests',
              'Optimized event page images, cutting background image sizes by 80%+ and the image CDN bill by 70%',
              "Audited the GraphQL API's access control and redesigned it around separate public and admin queries, enforced in the data layer",
              'Mentored three engineers through pairing and wrote 10 design docs on topics including data modeling and API access control',
            ],
          },
          {
            role: 'Mobile Developer',
            start: '2020-01',
            end: '2020-12',
            summary:
              "Built the consumer mobile app for the company's gaming venues from scratch in React Native as lead mobile engineer, with a Node.js API, Stripe payments, and PC-session integration.",
            highlights: [
              'Shipped the paid-session flow to TestFlight within 8 weeks of kickoff: signup, saved cards via Stripe, time-bundle checkout, and PC unlock through the venue management system',
              "Designed the app's data layer behind custom React hooks, so a later move from REST to GraphQL needed no UI changes",
              'Built a cross-platform design system in Storybook rendering every screen on web, iOS, and Android',
              'Designed a PCI-conscious payment flow: client-side tokenization only, with all card operations server-side',
            ],
          },
        ],
        showcase: [
          {
            name: 'Localhost App',
            summary:
              'The consumer app for gaming venues, from kickoff to paying for a PC in 8 weeks.',
            role: 'Mobile Developer',
            year: '2020–2021',
            stack: 'React Native, Node.js, Stripe',
          },
        ],
      },
      {
        name: 'TomOS (Portfolio)',
        section: 'Side Projects',
        about: 'This site: a portfolio styled as a late-90s desktop',
        roles: [
          {
            role: 'Creator',
            start: '2026-09',
            end: 'present',
            summary:
              'Designed and built this site, a portfolio styled as a late-90s desktop OS, in React 19, TanStack Start, and Tailwind 4, prerendered and served from Cloudflare Workers.',
            highlights: [
              'Four themes, each with its own colours, fonts, menu mark, backdrop, and restart sequence',
              "Backdrops hand-written in canvas and WebGL, lazy-loaded so the desktop's first paint stays small",
              'Every page prerendered to static HTML, held to Lighthouse budgets of 0.95 for performance and 1 for accessibility, best practices, and SEO',
              'A travel player of footage from my own trips, and this Work browser',
            ],
          },
        ],
        showcase: [],
      },
      {
        name: '2028 Games Guide',
        section: 'Side Projects',
        about:
          'A searchable guide to every session of the 2028 Summer Games in Los Angeles',
        roles: [
          {
            role: 'Creator',
            start: '2026-04',
            end: '2026-11',
            summary:
              'Built a guide to all 800+ sessions of the 2028 Summer Games to pick tickets in the local presale, then open-sourced it for Olympics planning communities on Reddit and Facebook.',
            highlights: [
              'Filters by sport, round, venue, and rating, with a shortlist of saved sessions and a page for each one',
              'An AI pipeline grounds each session in current news and Paris 2024 results, writes its summary, and scores it across five weighted dimensions',
              'Connects to Claude and ChatGPT, so people can ask about sessions in their own words and get linked back to the guide',
            ],
          },
        ],
        showcase: [],
      },
      {
        name: 'III Tech + STIIIZY',
        section: 'Career',
        about: 'Omnichannel delivery platform startup',
        roles: [
          {
            role: 'Senior Product Manager',
            start: '2019-07',
            end: '2020-01',
            summary:
              'Ran product and managed engineering for III Tech, a startup building a delivery platform in partnership with STIIIZY, the best-selling cannabis brand in the US.',
            highlights: [
              'Established the product process for a five-person team across two native iOS apps, an SMS ordering bot, a React web store, and a call-center CRM',
              'Ran field research with retail, hub, and delivery staff to define ordering and delivery workflows',
              'Managed pilot scope directly with the client, including data-integration boundaries and delivery and cancellation rules',
              'Owned QA and acceptance through beta: TestFlight build testing, sprint-card sign-off, and user-facing copy and flow decisions',
            ],
          },
        ],
        showcase: [],
      },
      {
        name: 'FS Investments',
        section: 'Career',
        about: 'Alternative asset manager, now Future Standard',
        roles: [
          {
            role: 'UX Designer, Software Consultant',
            start: '2017-04',
            end: '2018-03',
            summary:
              'Lead design contractor on a new alternatives trading platform at FS Investments, a $20B asset manager, from wireframes to pilots with two national broker-dealers.',
            highlights: [
              "Built coded React prototypes for the order workflow, account performance, and fund onboarding, used to debut the platform at a broker-dealer's home office",
              'Designed the UI for a ~300-screen platform, producing the phased mockups the engineering teams built from',
              "Designed and ran the team's design-sprint process, facilitating five sprints with 20+ expert interviews",
              'Co-authored the product roadmap with the digital strategy director and the CIO',
            ],
          },
        ],
        showcase: [],
      },
      {
        name: 'Sinq + BAYADA',
        section: 'Career',
        about: 'Home care visit and caregiver management startup',
        roles: [
          {
            role: 'Lead Software Architect',
            start: '2015-04',
            end: '2017-04',
            summary:
              "Built Sinq's platform from prototype to a live pilot with BAYADA, one of the world's largest home health providers. Sinq later became part of CareBridge, which Elevance Health bought for a reported $2.7B.",
            highlights: [
              'Shipped the HIPAA-compliant pilot end to end in 5 months: native iOS app, Ruby on Rails API on PostgreSQL, and admin portal, with offline support, GPS-verified check-ins, and Spanish localization',
              'Owned data integrations and security reviews with BAYADA and Horizon BCBS NJ, and presented the platform to NJ Medicaid leadership',
              "Led the platform's expansion beyond the pilot: multi-tenant backend, React Native, a React web portal, Node/GraphQL services, and a phone-based fallback for caregivers without smartphones",
              'Recruited and led a five-person distributed engineering team',
            ],
          },
        ],
        showcase: [],
      },
      {
        name: 'AMMO + World Bank',
        section: 'Career',
        roles: [
          {
            role: 'Full Stack Developer, UX Designer',
            start: '2015-01',
            end: '2015-06',
            summary:
              "Sole designer and developer on the redesign of The World Bank's WDR 2015 iPad app, covering client collaboration, research, UX design, and Objective-C development.",
            highlights: [
              'Refreshed the UI to modern iOS standards with targeted improvements to navigation and browsing',
              'Overhauled the legacy Objective-C codebase for performance and maintainability; later editions of the app were built on it',
              "Ran the client loop directly with the World Bank's product owner through beta, QA, and App Store submission",
            ],
          },
        ],
        showcase: [],
      },
      {
        name: 'CocoaLove',
        section: 'Community',
        about: 'An indie Apple developer conference in Philadelphia',
        roles: [
          {
            role: 'Co-Organizer',
            start: '2014',
            end: '2016',
            summary:
              'Co-organized three annual conferences, volunteer-run and homegrown out of the Philly CocoaHeads meetup. Our 2014 tagline was "A conference about people, not tech."',
            highlights: [
              'Built the conference website each year',
              'Organized six conference "adventures" in 2016: hand-picked group activities that let attendees explore Philadelphia together in the off-hours',
            ],
          },
        ],
        showcase: [],
      },
      {
        name: 'Philly CocoaHeads',
        section: 'Community',
        about: "Philadelphia's Apple developer meetup",
        roles: [
          {
            role: 'Co-Organizer',
            start: '2014',
            end: '2016',
            summary:
              "Ran the meetup's monthly side project sessions, mentoring developers on their own apps.",
            highlights: [],
          },
        ],
        showcase: [],
      },
      {
        name: 'THON',
        section: 'Community',
        about:
          "Penn State's student-run dance marathon for children with cancer",
        roles: [
          {
            role: 'Volunteer',
            start: '2006',
            end: '2011',
            summary:
              'Raised money for children with cancer on canning trips throughout college, and was elected a THON dancer.',
            highlights: [],
          },
        ],
        showcase: [],
      },
      {
        name: 'Freelance',
        section: 'Career',
        roles: [
          {
            role: 'Software Consultant',
            start: '2013-03',
            end: '2015-01',
            summary:
              'Ran an independent design and development practice for startups and small businesses, handling UX, design, and engineering as a one-person product team.',
            highlights: [
              'Designed and built responsive web apps and marketing sites in HTML, CSS, JavaScript, and AngularJS',
              'Built custom Ruby on Rails applications with third-party API integrations, including Instagram video ingestion and public voting',
              'Developed native iOS apps, both greenfield and overhauls of inherited codebases',
              'Led UX and UI design across onboarding, billing, e-commerce, and map-based search flows',
            ],
          },
        ],
        showcase: [],
      },
      {
        name: 'KPMG',
        section: 'Career',
        about: 'Big Four professional services firm',
        roles: [
          {
            role: 'Associate, IT Advisory',
            start: '2011-07',
            end: '2013-03',
            summary:
              'Ran security testing and IT controls reviews across 16 engagements for a dozen clients in energy, financial services, healthcare, and real estate, earning multiple Encore awards.',
            highlights: [
              'Ran penetration tests and phishing simulations for clients including a nuclear energy company and a Federal Home Loan Bank',
              'Delivered IT controls reviews, including two SOX audits, an access-control assessment, and a disaster recovery planning review',
              "Selected and set up Dradis Pro as the team's penetration-test collaboration and reporting platform",
            ],
          },
        ],
        showcase: [],
      },
    ] satisfies CompanyDraft[]
  ).map((c) => ({
    ...c,
    // A company goes by its own name alone, without its client or a
    // note: `III Tech + STIIIZY` is `iii-tech`, `TomOS (Portfolio)` is
    // `tomos`.
    slug: slug(c.name.split(/ \+ | \(/)[0]!),
    showcase: c.showcase.map((s) => ({ ...s, slug: slug(s.name) })),
  })) satisfies Company[],
  /** Before the link to LinkedIn under the Work list. */
  workLink: 'Connect on',
  os: `TomOS ${version}`,
  version,
  builtWith: 'React 19, TanStack Start, Tailwind 4',
  /** Status lines Orbital's shut down panel walks through. */
  shutdown: {
    down: [
      'Saving flight log',
      'Retracting antennas',
      'Sealing airlock',
      'Entering hibernation',
    ],
    /** Under the name above the title on Steamboat's start screen, like
     *  an old cartoon's title card. */
    presents: 'presents',
    /** OUTATIME's fuel gauge, running dry as it shuts down: its label,
     *  its warning lamp, and the marks at either end. */
    fuel: { label: 'Fuel', empty: 'Empty', low: 'E', high: 'F' },
    /** What White Rabbit's console prints as it halts, after root types
     *  the command. */
    halt: [
      'Broadcast message from root@tomos (tty1):',
      'The system is going down for halt NOW!',
      '',
      'Sending SIGTERM to all processes... done',
      'Sending SIGKILL to all processes... done',
      'Unmounting file systems... done',
      'Power down.',
    ],
    /** White Rabbit's start screen: the login banner in its top left, the
     *  session printed in its boot pane, the prompt the cursor waits
     *  after, and what its alert box says. */
    banner: [
      `* Welcome to TomOS ${version} *`,
      'Authorised users only.',
      '',
      'login:',
    ],
    session: ['syncing disks... done', 'all processes stopped', ''],
    prompt: 'press any key to wake up...',
    halted: 'System halted',
  },
}

export type Credit = {
  /** What it is, like a font or a library. */
  name: string
  by?: string
  url: string
  license?: string
}

/** Everything the site borrows, grouped and listed in System Info. */
export const credits: { group: string; items: Credit[] }[] = [
  {
    group: 'Inspired by',
    items: [{ name: 'Poolsuite', url: 'https://poolsuite.net' }],
  },
  {
    group: 'Fonts',
    items: [
      {
        name: 'Iosevka',
        by: 'Renzhi Li',
        url: 'https://github.com/be5invis/Iosevka',
        license: 'OFL 1.1',
      },
      {
        name: 'Geist and Geist Mono',
        by: 'the Geist Project Authors',
        url: 'https://github.com/vercel/geist-font',
        license: 'OFL 1.1',
      },
      {
        name: 'Grandstander',
        by: 'the Grandstander Project Authors',
        url: 'https://github.com/Etcetera-Type-Co/Grandstander',
        license: 'OFL 1.1',
      },
      {
        name: 'Recursive',
        by: 'the Recursive Project Authors',
        url: 'https://github.com/arrowtype/recursive',
        license: 'OFL 1.1',
      },
      {
        name: 'Righteous',
        by: 'Astigmatic',
        url: 'https://github.com/google/fonts/tree/main/ofl/righteous',
        license: 'OFL 1.1',
      },
      {
        name: 'Space Mono',
        by: 'the Space Mono Project Authors',
        url: 'https://github.com/google/fonts/tree/main/ofl/spacemono',
        license: 'OFL 1.1',
      },
      {
        name: 'Titan One',
        by: 'Rodrigo Fuenzalida',
        url: 'https://github.com/google/fonts/tree/main/ofl/titanone',
        license: 'OFL 1.1',
      },
      {
        name: 'Playfair Display',
        by: 'the Playfair Display Project Authors',
        url: 'https://github.com/google/fonts/tree/main/ofl/playfairdisplay',
        license: 'OFL 1.1',
      },
      {
        name: 'Jost',
        by: 'the Jost Project Authors',
        url: 'https://github.com/google/fonts/tree/main/ofl/jost',
        license: 'OFL 1.1',
      },
      {
        name: 'Saira Semi Condensed',
        by: 'the Saira Project Authors',
        url: 'https://github.com/google/fonts/tree/main/ofl/sairasemicondensed',
        license: 'OFL 1.1',
      },
      {
        name: 'Rubik Glitch',
        by: 'the Rubik Filtered Project Authors',
        url: 'https://github.com/google/fonts/tree/main/ofl/rubikglitch',
        license: 'OFL 1.1',
      },
    ],
  },
  {
    group: 'Built with',
    items: [
      { name: 'React', url: 'https://react.dev' },
      { name: 'TanStack Start', url: 'https://tanstack.com/start' },
      { name: 'Tailwind CSS', url: 'https://tailwindcss.com' },
      { name: 'Cloudflare Workers', url: 'https://workers.cloudflare.com' },
      { name: 'Claude Code', url: 'https://claude.com/claude-code' },
    ],
  },
]

export type Profile = {
  label: string
  /** What the link shows, like a username or address. */
  handle: string
  url: string
}

export const email = 'tom@tompiarulli.com'

/** Where to find me, in the order Contact lists them. */
export const profiles: Profile[] = [
  { label: 'Email', handle: email, url: `mailto:${email}` },
  {
    label: 'LinkedIn',
    handle: 'tompiarulli',
    url: 'https://www.linkedin.com/in/tompiarulli/',
  },
  {
    label: 'GitHub',
    handle: 'tompiarulli',
    url: 'https://github.com/tompiarulli',
  },
]

export type Clip = {
  /** The clip, an MP4 with no sound track, or a photo: its path under
   *  `travel/`, like `stanley/stanley-01.mp4`. */
  src: string
  /** A photo, not a video: it holds the screen for a few seconds of play,
   *  like a brief clip of the feed. */
  still?: boolean
  /** A still to show while a video loads. */
  poster?: string
  /** What the player's strip calls it, like `sardegna_1993.mp4`; else
   *  the file's own name. */
  name?: string
}

export type Channel = {
  /** The place, as the screen and the channel list name it. */
  place: string
  /** Where it is, freeform: a town and state, a country. */
  region: string
  /** What the place is, a paragraph per string, for the player's Info
   *  panel; without it, Info is off. */
  about?: string[]
  /** Where it was shot, in degrees, for the readouts some themes put on
   *  screen: north and east positive. */
  lat: number
  lon: number
  /** Its clips, dealt in a random order and round again: the ones
   *  `scripts/travel.mjs` made, from `travel` by the channel's folder
   *  name. With none, the channel shows a test card. */
  clips: Clip[]
  /** Kept off the player, footage and all, until it has enough to show. */
  disabled?: boolean
}

/** Every place, in the order they're tuned, disabled or not. */
const places: Channel[] = [
  {
    place: 'The Stanley Hotel',
    region: 'Estes Park, CO',
    about: [
      'A Colonial Revival hotel opened in 1909 by Freelan Oscar Stanley, of the Stanley Steamer, at the edge of the Rockies above Estes Park.',
      'Stephen King spent a night in room 217 in 1974, with the hotel all but empty at the end of the season, and left with the idea for The Shining. It leans into that now, ghost tours and all.',
    ],
    lat: 40.38,
    lon: -105.52,
    clips: travel.stanley ?? [],
  },
  {
    place: 'Seattle',
    region: 'Washington',
    lat: 47.61,
    lon: -122.33,
    clips: travel.seattle ?? [],
  },
  {
    place: 'Mexico City',
    region: 'Mexico',
    lat: 19.43,
    lon: -99.13,
    clips: travel.mexico_city ?? [],
  },
  {
    place: 'Kuala Lumpur',
    region: 'Malaysia',
    lat: 3.15,
    lon: 101.7,
    clips: travel.kuala_lumpur ?? [],
  },
  {
    place: 'Los Cabos',
    region: 'Baja California Sur, Mexico',
    lat: 22.98,
    lon: -109.76,
    clips: travel.los_cabos ?? [],
  },
  {
    place: 'Riviera Maya',
    region: 'Quintana Roo, Mexico',
    lat: 20.63,
    lon: -87.07,
    clips: travel.riviera_maya ?? [],
  },
]

/** The Player's channels: every place not disabled. */
export const channels = places.filter((c) => !c.disabled)
