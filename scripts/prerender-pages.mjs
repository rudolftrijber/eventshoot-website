/**
 * Genereert per marketingpagina een index.html met OG-meta voor WhatsApp/LinkedIn.
 * Draait na vite build → dist/[pad]/index.html
 *
 * Crawlers voeren geen Vue uit, dus zonder dit zien ze altijd de algemene titel
 * uit index.html ("Eventfotograaf Nederland").
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const BASE_URL = 'https://eventshoot.nl'
const DIST_INDEX = join('dist', 'index.html')

const PAGES = [
  {
    path: '/diensten/event-vodcast-recording',
    title: 'Event Vodcast Recording | Eventshoot.nl',
    description:
      'Ca. 40 branded video\'s uit één eventdag, voor € 3.850. Ca. 8 vodcasts van ca. 20 minuten en een BTS. Geen studio, geen cameraploeg.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/VODCAST/RT202570.jpg`,
    locale: 'nl_NL',
  },
  {
    path: '/diensten/contentmarketing',
    title: 'Contentmarketing voor je event | Eventshoot.nl',
    description:
      'Eén dag opnemen op je event, een jaar lang iedere week een post. Wij maken de content en plaatsen die ook als je dat wilt.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/NEW/DSR_SUMMIT_18_6_2026-79.jpg`,
    locale: 'nl_NL',
  },
  {
    path: '/video-zelftest',
    title: 'Ben jij klaar voor B2B video? Doe de zelftest | Eventshoot.nl',
    description:
      'Zeven vragen, twee minuten. Ontdek of jouw bedrijf klaar is om met B2B video echt resultaat te halen.',
    image: `${BASE_URL}/images/video-uitleg/waarom-10-redenen.png`,
    locale: 'nl_NL',
  },
  {
    path: '/video-uitleg',
    title: 'Hoe win je nieuwe klanten met video? | Eventshoot.nl',
    description:
      'Video levert alleen iets op als je het lang genoeg en regelmatig doet. Zo werken de funnel, long en short form en de videokringloop.',
    image: `${BASE_URL}/images/video-uitleg/hoe-funnel.png`,
    locale: 'nl_NL',
    robots: 'noindex, nofollow',
  },
  {
    path: '/soevereinevideo',
    title: 'Soevereine video | Eventshoot.nl',
    description:
      'Video is ook data. Eventshoot.nl en LuteijnMedia bieden een soevereine oplossing, van opname tot bereik. Hosting in Europese datacenters.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/SOEVEREIN/rolf_trijber_interview_5.jpg`,
    locale: 'nl_NL',
  },
  {
    path: '/it-event-goudmijn',
    title: 'IT Event Goudmijn, gratis workshop | Eventshoot.nl',
    description:
      'Gratis online workshop op maandag 4 januari 2027, 20:00 uur. Hoe haal je een half jaar content uit één IT-event? Met Rolf Trijber, Sander Hulsman en Eric Luteijn.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/WERK/DSR_SUMMIT_18_6_2026-79.jpg`,
    locale: 'nl_NL',
  },
  {
    path: '/tarieven',
    title: 'Tarieven voor eventcontent | Eventshoot.nl',
    description:
      'Drie pakketten voor eventfotografie en eventvideo. Highlight vanaf €975, Headline €2.825, Heroes €3.950. Plus Event Vodcast Recording € 3.850.',
    image: `${BASE_URL}/eventshoot-84.jpg`,
    locale: 'nl_NL',
  },
  {
    path: '/tarieven/per-jaar',
    title: 'Een jaar lang wekelijks zichtbaar | Eventshoot.nl',
    description:
      'Eén dag opnemen en 52 keer posten. Wij nemen één dag op bij je event. Daar maken we een jaar lang content van, video\'s, foto\'s en posts.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/NEW/_RG10413.jpg`,
    locale: 'nl_NL',
  },
  {
    path: '/en/diensten/event-vodcast-recording',
    title: 'Event Vodcast Recording | Eventshoot.nl',
    description:
      'About 40 branded videos from one event day, for € 3,850. About 8 vodcasts of about 20 minutes and a BTS. No studio, no camera crew.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/VODCAST/RT202570.jpg`,
    locale: 'en_GB',
  },
  {
    path: '/gbl-praag',
    title: 'GBL interviews, Prague | Eventshoot.nl',
    description: 'Private signup for GBL interviews in Prague.',
    image: `${BASE_URL}/images/logos/logo.svg`,
    locale: 'en_GB',
    robots: 'noindex, nofollow',
  },
  {
    path: '/gbl-praag/beheer',
    title: 'Overzicht GBL-interviews Praag | Eventshoot.nl',
    description: 'Privé-overzicht voor de GBL-interviews in Praag.',
    image: `${BASE_URL}/images/logos/logo.svg`,
    locale: 'nl_NL',
    robots: 'noindex, nofollow',
  },
  {
    path: '/gbl-debrief/participants',
    title: 'Debrief for participants | Eventshoot.nl',
    description: 'Anonymous debrief for participants of the GBL conference.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/OPDRACHTGEVERS/gbl.png`,
    locale: 'en_GB',
    robots: 'noindex, nofollow',
  },
  {
    path: '/gbl-debrief/host',
    title: 'Debrief for the host firm | Eventshoot.nl',
    description: 'Short debrief for the office that organised the GBL conference.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/OPDRACHTGEVERS/gbl.png`,
    locale: 'en_GB',
    robots: 'noindex, nofollow',
  },
  {
    path: '/gbl-debrief/beheer',
    title: 'GBL-debrief overzicht | Eventshoot.nl',
    description: 'Privé-overzicht van de GBL-debrief.',
    image: `${BASE_URL}/DATA_EVENTSHOOT/SITE_IMAGES/OPDRACHTGEVERS/gbl.png`,
    locale: 'nl_NL',
    robots: 'noindex, nofollow',
  },
]

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
}

function injectMeta(html, { title, description, image, url, locale, robots }) {
  const robotsTag = robots ? `\n    <meta name="robots" content="${escapeAttr(robots)}" />` : ''
  const ogTags = `
    <meta property="og:title" content="${escapeAttr(title)}" />
    <meta property="og:description" content="${escapeAttr(description)}" />
    <meta property="og:image" content="${escapeAttr(image)}" />
    <meta property="og:url" content="${escapeAttr(url)}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="${escapeAttr(locale || 'nl_NL')}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(title)}" />
    <meta name="twitter:description" content="${escapeAttr(description)}" />
    <meta name="twitter:image" content="${escapeAttr(image)}" />
    <link rel="canonical" href="${escapeAttr(url)}" />${robotsTag}`

  let result = html
    .replace(/<html lang="[^"]*">/, `<html lang="${(locale || 'nl_NL').startsWith('en') ? 'en' : 'nl'}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeAttr(description)}" />`,
    )

  if (result.includes('</head>')) {
    result = result.replace('</head>', `${ogTags}\n  </head>`)
  }

  return result
}

if (!existsSync(DIST_INDEX)) {
  console.warn('prerender-pages: dist/index.html niet gevonden, overgeslagen.')
  process.exit(0)
}

const template = readFileSync(DIST_INDEX, 'utf8')

for (const page of PAGES) {
  const url = `${BASE_URL}${page.path}`
  const html = injectMeta(template, {
    title: page.title,
    description: page.description,
    image: page.image,
    url,
    locale: page.locale,
    robots: page.robots,
  })
  const outDir = join('dist', ...page.path.replace(/^\//, '').split('/'))
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, 'index.html'), html)
  console.log(`✓ OG-prerender: ${page.path}`)
}

console.log(`prerender-pages: ${PAGES.length} pagina('s) klaar.`)
