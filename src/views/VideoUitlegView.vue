<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useSeo } from '@/composables/useSeo'

const NAV = [
  { id: 'funnel', label: 'Funnel' },
  { id: 'long-short', label: 'Long en short form' },
  { id: 'kringloop', label: 'Kringloop' },
  { id: 'zelftest', label: 'Zelftest' },
  { id: 'redenen', label: '10 redenen' },
] as const

const featured = [
  {
    stat: '95%',
    title: 'Video helpt kopen',
    text: 'B2B kopers zeggen dat video een rol speelt bij de beslissing om door te gaan.',
    source: 'Brightcove, 2022',
  },
  {
    stat: '93%',
    title: 'Video geeft vertrouwen',
    text: 'Kopers vinden video belangrijk om een bedrijf te gaan vertrouwen.',
    source: 'Brightcove, 2022',
  },
  {
    stat: '85%',
    title: 'Beslissers kiezen video',
    text: 'Directeuren leren een bedrijf liever kennen via video dan via tekst.',
    source: 'Brightcove, 2022',
  },
  {
    stat: '+78%',
    title: 'Echte mensen werken',
    text: 'Video met echte emotie krijgt veel meer reacties.',
    source: 'LinkedIn, 2025',
  },
]

const moreReasons = [
  {
    stat: '94,6%',
    title: 'Bijna iedereen kijkt',
    text: 'Van alle volwassenen online keek bijna iedereen de afgelopen maand video.',
    source: 'DataReportal, 2026',
  },
  {
    stat: '70%',
    title: 'Beter dan een whitepaper',
    text: 'Video maakt een probleem duidelijker dan rapporten, webinars of whitepapers.',
    source: 'Brightcove, 2022',
  },
  {
    stat: '93%',
    title: 'Je blijft hangen',
    text: 'B2B marketeers zien dat video beter onthouden wordt dan een foto.',
    source: 'LinkedIn',
  },
  {
    stat: '20x',
    title: 'Vaker gedeeld',
    text: "Video's op LinkedIn worden veel vaker gedeeld dan andere posts.",
    source: 'LinkedIn',
  },
  {
    stat: '73%',
    title: 'Het verhaal telt',
    text: 'Of mensen tot het einde kijken, hangt vooral af van hoe je het vertelt.',
    source: 'LinkedIn, 2025',
  },
  {
    stat: '82%',
    title: 'Het levert op',
    text: 'Marketeers zeggen dat video een goed rendement oplevert.',
    source: 'Wyzowl, 2026',
  },
]

const shortPoints = [
  { label: 'Wat is het', text: 'Eén sterk moment uit de hele video, van 20 tot 40 seconden. Vaak bekeken op je telefoon, tussendoor.' },
  { label: 'Hoort op', text: 'LinkedIn en andere social media.' },
  { label: 'Niet', text: 'Los op je website. Een fragment van 30 seconden vertelt daar te weinig.' },
  { label: 'Doet dit', text: 'Haalt de kijker binnen.' },
]

const longPoints = [
  { label: 'Wat is het', text: 'Een interview of een vodcast, van 3 tot 25 minuten. Je kijkt hem rustig op je desktop, laptop of soms zelfs op tv.' },
  { label: 'Hoort op', text: 'Je eigen website, je eigen video- of podcastkanaal, en bij een artikel in de vakmedia.' },
  { label: 'Niet', text: 'Op LinkedIn. Een video van 15 minuten kijkt daar bijna niemand af.' },
  { label: 'Doet dit', text: 'Houdt de kijker vast.' },
]

const outcomes = [
  'Ze leren je kennen, via short form.',
  'Ze gaan je vertrouwen, via long form.',
  'Ze blijven je zien, via short form en long form, liefst elke week.',
  'Hebben ze iets nodig waar jij goed in bent, dan is de kans groot dat ze aan jou denken.',
]

const funnelSteps = [
  { title: 'Onbekend', text: 'Veel mogelijke klanten willen zaken doen, maar weten nog niet dat je bestaat.' },
  { title: 'Zichtbaar', text: 'Een korte video op social media laat je zien aan mensen die je nog niet kennen. Eén video is geen video: blijf dat wekelijks doen.' },
  { title: 'Interesse', text: 'Met long form deel je kennis en echte verhalen, zodat mensen meer willen weten.' },
  { title: 'Vertrouwen', text: 'Long form is de basis. Mensen zien wie je bent en hoe je werkt.' },
  { title: 'Top of mind', text: 'Short form en long form samen zorgen dat jouw naam valt als er een vraag op tafel ligt.' },
  { title: 'Contact', text: 'Na een reeks weken voelt contact opnemen niet meer als een stap in het onbekende.' },
  { title: 'Klant', text: 'Ze kiezen jou, omdat ze je al kennen en vertrouwen.' },
]

const loopSteps = [
  { title: 'Video strategie', who: 'Strateeg', text: 'Kies bewust voor video. Eén video is geen video. Plan minimaal een half jaar, liever een heel jaar, en post elke week.' },
  { title: 'Video productie', who: 'Videomaker', text: 'Welke formats kies je, en wat werkt bij jouw doelgroep? Een interview, een aftermovie of een vodcast.' },
  { title: 'Video content', who: 'Editor + AI', text: "Welke long form en short form video's haal je uit één opname?" },
  { title: 'Video bereik', who: 'Marketeer + AI', text: 'Hoe bereik je jouw doelgroep? Via vakmedia en LinkedIn.' },
  { title: 'Video publiceren', who: 'Marketeer + AI', text: "Plaats je video's op de juiste plek, op vaste momenten." },
  { title: 'Video traffic', who: 'Marketeer', text: "Meet wat je video's opleveren en stuur bij. Dan begin je weer bij stap 1." },
]

const funnelAlt = 'Trechter van onbekend naar klant. Korte video\'s maken je zichtbaar, lange video\'s bouwen vertrouwen, tot mensen contact opnemen en klant worden.'
const formatAlt = 'Verschil tussen short form en long form. Short form is een kort fragment voor LinkedIn. Long form is het hele gesprek, voor je eigen website.'
const loopAlt = 'De videokringloop in zes stappen: strategie, productie, content, bereik, publiceren en traffic. Onder elke stap staat wie het doet. Valt er één stap weg, dan werkt video niet.'
const reasonsAlt = 'Tien onderzoekscijfers waarom B2B video werkt, met bronnen als Brightcove, LinkedIn, DataReportal en Wyzowl.'

const active = ref('funnel')
const moreOpen = ref({ funnel: false, formats: false, loop: false, reasons: false })
const lightbox = ref<{ src: string; alt: string } | null>(null)
const dialogEl = ref<HTMLDialogElement | null>(null)
const navEl = ref<HTMLElement | null>(null)

let observer: IntersectionObserver | null = null

function openDrawing(src: string, alt: string) {
  lightbox.value = { src, alt }
}

function closeLightbox() {
  lightbox.value = null
}

function onDialogClick(event: MouseEvent) {
  if (event.target === dialogEl.value) closeLightbox()
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'auto' })
}

function onHashChange() {
  if (window.location.hash === '#waar') scrollToTop()
}

watch(lightbox, async (value) => {
  await nextTick()
  const dialog = dialogEl.value
  if (!dialog) return
  if (value && !dialog.open) dialog.showModal()
  if (!value && dialog.open) dialog.close()
})

watch(active, (id) => {
  const link = navEl.value?.querySelector<HTMLAnchorElement>(`a[href="#${id}"]`)
  link?.scrollIntoView({ inline: 'center', block: 'nearest' })
})

onMounted(() => {
  useSeo({
    title: 'Hoe win je nieuwe klanten met video? | Eventshoot.nl',
    description: 'Video levert alleen iets op als je het lang genoeg en regelmatig doet. Zo werken de funnel, long en short form en de videokringloop. Met gratis PDF\'s.',
    image: 'https://eventshoot.nl/images/video-uitleg/hoe-funnel.png',
    url: 'https://eventshoot.nl/video-uitleg',
  })
  if (window.location.hash === '#waar') scrollToTop()
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible?.target.id) active.value = visible.target.id
    },
    { rootMargin: '-20% 0px -55% 0px', threshold: [0.15, 0.4, 0.7] },
  )
  for (const item of NAV) {
    const el = document.getElementById(item.id)
    if (el) observer.observe(el)
  }
  window.addEventListener('hashchange', onHashChange)
})

onUnmounted(() => {
  observer?.disconnect()
  window.removeEventListener('hashchange', onHashChange)
})
</script>

<template>
  <main class="vu">
    <span id="waar" class="vu-alias"></span>
    <nav ref="navEl" class="vu-nav" aria-label="Onderdelen van deze pagina">
      <div class="vu-nav__row">
        <a
          v-for="item in NAV"
          :key="item.id"
          :href="`#${item.id}`"
          :aria-current="active === item.id ? 'true' : undefined"
        >
          {{ item.label }}
        </a>
      </div>
    </nav>

    <div class="container vu__inner">
      <section id="funnel" class="vu-section">
        <span id="hoe" class="vu-alias"></span>
        <h1>Hoe win je nieuwe klanten met video?</h1>
        <p class="vu-lead">Video levert alleen iets op als je het lang genoeg en regelmatig doet.</p>
        <figure class="vu-figure">
          <button type="button" class="vu-zoom" aria-label="Vergroot de tekening van de funnel" @click="openDrawing('/images/video-uitleg/hoe-funnel.png', funnelAlt)">
            <picture>
              <source
                type="image/webp"
                srcset="/opt/images/video-uitleg/hoe-funnel.w800.webp 800w, /opt/images/video-uitleg/hoe-funnel.w1200.webp 1200w, /opt/images/video-uitleg/hoe-funnel.w1600.webp 1600w"
                sizes="(max-width: 700px) 100vw, 900px"
              />
              <img
                src="/images/video-uitleg/hoe-funnel.png"
                :alt="funnelAlt"
                width="1600"
                height="1133"
                loading="eager"
                fetchpriority="high"
                decoding="async"
              />
            </picture>
          </button>
          <figcaption>Klik op de tekening om hem groter te zien.</figcaption>
        </figure>
        <p>Van onbekend tot klant, in zeven stappen. Met korte video's word je zichtbaar, met lange video's gaan mensen je vertrouwen. Wie je elke week ziet, denkt aan jou als er een vraag komt.</p>
        <button type="button" class="vu-more" :aria-expanded="moreOpen.funnel" aria-controls="funnel-more" @click="moreOpen.funnel = !moreOpen.funnel">
          {{ moreOpen.funnel ? 'Lees minder' : 'Lees meer' }}
        </button>
        <div id="funnel-more" class="vu-more__body" :hidden="!moreOpen.funnel">
          <ol class="vu-steps">
            <li v-for="(step, index) in funnelSteps" :key="step.title">
              <span>{{ index + 1 }}</span>
              <div>
                <h3>{{ step.title }}</h3>
                <p>{{ step.text }}</p>
              </div>
            </li>
          </ol>
        </div>
        <p class="vu-pdf"><a href="/downloads/long-en-short-form-video.pdf" download>Download als PDF</a></p>
      </section>

      <section id="long-short" class="vu-section">
        <span id="wat" class="vu-alias"></span>
        <h2>Long form en short form, wat is het?</h2>
        <figure class="vu-figure">
          <button type="button" class="vu-zoom" aria-label="Vergroot de tekening over long form en short form" @click="openDrawing('/images/video-uitleg/wat-long-en-short-form.png', formatAlt)">
            <picture>
              <source
                type="image/webp"
                srcset="/opt/images/video-uitleg/wat-long-en-short-form.w800.webp 800w, /opt/images/video-uitleg/wat-long-en-short-form.w1200.webp 1200w, /opt/images/video-uitleg/wat-long-en-short-form.w1600.webp 1600w"
                sizes="(max-width: 700px) 100vw, 900px"
              />
              <img src="/images/video-uitleg/wat-long-en-short-form.png" :alt="formatAlt" width="1600" height="1133" loading="lazy" decoding="async" />
            </picture>
          </button>
          <figcaption>Klik op de tekening om hem groter te zien.</figcaption>
        </figure>
        <p>Het gaat om de lengte, niet om liggend of staand. Short form haalt de kijker binnen op LinkedIn. Long form houdt de kijker vast, op je eigen website.</p>
        <button type="button" class="vu-more" :aria-expanded="moreOpen.formats" aria-controls="formats-more" @click="moreOpen.formats = !moreOpen.formats">
          {{ moreOpen.formats ? 'Lees minder' : 'Lees meer' }}
        </button>
        <div id="formats-more" class="vu-more__body" :hidden="!moreOpen.formats">
          <div class="vu-cols">
            <article>
              <h3>Short form</h3>
              <p class="vu-kicker">Het korte fragment, meestal staand.</p>
              <dl>
                <template v-for="point in shortPoints" :key="`s-${point.label}`">
                  <dt>{{ point.label }}</dt>
                  <dd>{{ point.text }}</dd>
                </template>
              </dl>
            </article>
            <article>
              <h3>Long form</h3>
              <p class="vu-kicker">De hele video, meestal liggend.</p>
              <dl>
                <template v-for="point in longPoints" :key="`l-${point.label}`">
                  <dt>{{ point.label }}</dt>
                  <dd>{{ point.text }}</dd>
                </template>
              </dl>
            </article>
          </div>
          <h3>Wat levert het op</h3>
          <ol class="vu-outcomes">
            <li v-for="item in outcomes" :key="item">{{ item }}</li>
          </ol>
          <p>Long form hoort op je eigen website of videokanaal, niet op LinkedIn.</p>
        </div>
        <p class="vu-pdf"><a href="/downloads/long-en-short-form-video.pdf" download>Download als PDF</a></p>
      </section>

      <section id="kringloop" class="vu-section">
        <h2>De videokringloop</h2>
        <figure class="vu-figure">
          <button type="button" class="vu-zoom" aria-label="Vergroot de tekening van de videokringloop" @click="openDrawing('/images/video-uitleg/hoe-videokringloop.png', loopAlt)">
            <picture>
              <source
                type="image/webp"
                srcset="/opt/images/video-uitleg/hoe-videokringloop.w800.webp 800w, /opt/images/video-uitleg/hoe-videokringloop.w1200.webp 1200w, /opt/images/video-uitleg/hoe-videokringloop.w1600.webp 1600w"
                sizes="(max-width: 700px) 100vw, 900px"
              />
              <img src="/images/video-uitleg/hoe-videokringloop.png" :alt="loopAlt" width="1600" height="1133" loading="lazy" decoding="async" />
            </picture>
          </button>
          <figcaption>Klik op de tekening om hem groter te zien.</figcaption>
        </figure>
        <p>Zes stappen, en elke stap is een eigen vak. Valt er één weg, dan werkt video niet. Geen marketeer? Dan blijft je content liggen.</p>
        <button type="button" class="vu-more" :aria-expanded="moreOpen.loop" aria-controls="loop-more" @click="moreOpen.loop = !moreOpen.loop">
          {{ moreOpen.loop ? 'Lees minder' : 'Lees meer' }}
        </button>
        <div id="loop-more" class="vu-more__body" :hidden="!moreOpen.loop">
          <ol class="vu-steps">
            <li v-for="(step, index) in loopSteps" :key="step.title">
              <span>{{ index + 1 }}</span>
              <div>
                <h3>{{ step.title }}</h3>
                <p class="vu-kicker">{{ step.who }}</p>
                <p>{{ step.text }}</p>
              </div>
            </li>
          </ol>
        </div>
        <p class="vu-pdf"><a href="/downloads/de-videokringloop.pdf" download>Download als PDF</a></p>
      </section>
    </div>

    <section id="zelftest" class="vu-band">
      <div class="container vu-band__inner">
        <h2>Ben jij er klaar voor?</h2>
        <p>Zeven vragen, twee minuten. Ontdek of video bij jouw bedrijf past.</p>
        <RouterLink class="btn btn--lg vu-band__btn" to="/video-zelftest">Doe de zelftest</RouterLink>
      </div>
    </section>

    <div class="container vu__inner">
      <section id="redenen" class="vu-section">
        <span id="waarom" class="vu-alias"></span>
        <h2>Waarom B2B video werkt</h2>
        <p>Uit onderzoek onder kopers, beslissers en marketeers.</p>
        <ul class="vu-stats">
          <li v-for="reason in featured" :key="reason.title">
            <p class="vu-stat">{{ reason.stat }}</p>
            <h3>{{ reason.title }}</h3>
            <p>{{ reason.text }}</p>
            <p class="vu-kicker">Bron: {{ reason.source }}</p>
          </li>
        </ul>
        <button type="button" class="vu-more" :aria-expanded="moreOpen.reasons" aria-controls="reasons-more" @click="moreOpen.reasons = !moreOpen.reasons">
          {{ moreOpen.reasons ? 'Toon minder' : 'Toon alle 10' }}
        </button>
        <div id="reasons-more" class="vu-more__body" :hidden="!moreOpen.reasons">
          <ul class="vu-stats">
            <li v-for="reason in moreReasons" :key="reason.title">
              <p class="vu-stat">{{ reason.stat }}</p>
              <h3>{{ reason.title }}</h3>
              <p>{{ reason.text }}</p>
              <p class="vu-kicker">Bron: {{ reason.source }}</p>
            </li>
          </ul>
          <figure class="vu-figure">
            <button type="button" class="vu-zoom" aria-label="Vergroot de tekening met tien redenen" @click="openDrawing('/images/video-uitleg/waarom-10-redenen.png', reasonsAlt)">
              <picture>
                <source
                  type="image/webp"
                  srcset="/opt/images/video-uitleg/waarom-10-redenen.w800.webp 800w, /opt/images/video-uitleg/waarom-10-redenen.w1200.webp 1200w, /opt/images/video-uitleg/waarom-10-redenen.w1600.webp 1600w"
                  sizes="(max-width: 700px) 100vw, 900px"
                />
                <img src="/images/video-uitleg/waarom-10-redenen.png" :alt="reasonsAlt" width="1600" height="1133" loading="lazy" decoding="async" />
              </picture>
            </button>
            <figcaption>Klik op de tekening om hem groter te zien.</figcaption>
          </figure>
        </div>
        <p class="vu-pdf"><a href="/downloads/10-redenen-b2b-video.pdf" download>Download als PDF</a></p>
      </section>

      <aside class="vu-cta">
        <h2>Vragen of zelf aan de slag?</h2>
        <RouterLink class="btn btn--primary btn--lg" to="/kennismaken">Neem contact op</RouterLink>
      </aside>
    </div>

    <dialog ref="dialogEl" class="vu-dialog" @click="onDialogClick" @close="closeLightbox">
      <div v-if="lightbox" class="vu-dialog__frame">
        <button type="button" class="vu-dialog__close" @click="closeLightbox">Sluiten</button>
        <img :src="lightbox.src" :alt="lightbox.alt" width="1600" height="1133" />
      </div>
    </dialog>
  </main>
</template>

<style scoped>
.vu {
  padding: 8.5rem 0 4rem;
  color: #fff;
}

.vu__inner {
  max-width: 980px;
}

.vu-alias {
  display: block;
  height: 0;
  scroll-margin-top: 12rem;
}

.vu-nav {
  position: sticky;
  top: 112px;
  z-index: 40;
  margin: 0 0 1.5rem;
  background: #000740;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.vu-nav__row {
  display: flex;
  gap: 0.35rem;
  overflow-x: auto;
  max-width: 980px;
  margin: 0 auto;
  padding: 0.55rem 1rem;
  -webkit-overflow-scrolling: touch;
}

.vu-nav a {
  flex: 0 0 auto;
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.92rem;
  border-radius: 999px;
  padding: 0.4rem 0.8rem;
  border: 1px solid transparent;
}

.vu-nav a[aria-current='true'] {
  background: var(--color-accent);
  border-color: var(--color-accent);
}

.vu-section {
  scroll-margin-top: 12rem;
  margin-bottom: 3.5rem;
}

.vu-section h1,
.vu-section h2,
.vu-cta h2 {
  font-size: clamp(1.7rem, 3.4vw, 2.6rem);
  font-weight: 800;
  line-height: 1.15;
  margin-bottom: 0.75rem;
}

.vu-lead {
  font-size: clamp(1.15rem, 2vw, 1.45rem);
  line-height: 1.45;
  font-weight: 700;
  max-width: 38rem;
  margin-bottom: 1.25rem;
}

.vu-section > p,
.vu-more__body p {
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.92);
  max-width: 42rem;
}

.vu-figure {
  width: min(100%, 900px);
  margin: 0 auto 0.8rem;
  background: #fff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
  overflow: hidden;
}

.vu-zoom {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: #fff;
  cursor: zoom-in;
}

.vu-zoom img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
}

.vu-figure figcaption {
  color: #243056;
  font-size: 0.85rem;
  padding: 0.35rem 0.8rem 0.7rem;
  background: #fff;
}

.vu-more {
  margin-top: 0.8rem;
  border: 1px solid rgba(255, 255, 255, 0.4);
  background: transparent;
  color: #fff;
  font: inherit;
  font-weight: 700;
  border-radius: 999px;
  padding: 0.45rem 0.95rem;
  cursor: pointer;
}

.vu-more__body {
  margin-top: 1rem;
}

.vu-more__body[hidden] {
  display: none;
}

.vu-steps {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.65rem;
}

.vu-steps li,
.vu-stats li,
.vu-cols article {
  background: rgba(0, 8, 40, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 0.9rem 1rem;
}

.vu-steps li {
  display: flex;
  gap: 0.8rem;
  align-items: flex-start;
}

.vu-steps span {
  flex: 0 0 auto;
  width: 1.8rem;
  height: 1.8rem;
  border-radius: 999px;
  background: var(--color-accent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}

.vu-steps h3,
.vu-cols h3,
.vu-stats h3 {
  margin: 0 0 0.25rem;
  font-size: 1rem;
}

.vu-kicker {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  margin: 0.15rem 0 0.35rem;
}

.vu-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.vu-cols dt {
  font-weight: 700;
  margin-top: 0.65rem;
}

.vu-cols dd {
  margin: 0.15rem 0 0;
  color: rgba(255, 255, 255, 0.92);
  line-height: 1.5;
}

.vu-outcomes {
  margin: 0.4rem 0 1rem;
  padding-left: 1.2rem;
}

.vu-outcomes li + li {
  margin-top: 0.35rem;
}

.vu-pdf {
  margin-top: 0.85rem;
}

.vu-pdf a {
  color: #fff;
  font-weight: 700;
}

.vu-band {
  scroll-margin-top: 12rem;
  background: var(--color-accent);
  color: #fff;
  padding: 2.4rem 0;
  margin: 0 0 3.5rem;
}

.vu-band h2 {
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  font-weight: 800;
  margin-bottom: 0.45rem;
}

.vu-band p {
  font-size: 1.05rem;
  margin-bottom: 1rem;
  max-width: 36rem;
}

.vu-band__btn {
  background: #fff;
  color: #000740;
  border-color: #fff;
}

.vu-stats {
  list-style: none;
  padding: 0;
  margin: 0 0 1rem;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.vu-stat {
  color: var(--color-accent);
  font-size: 3rem;
  font-weight: 800;
  line-height: 1;
  margin-bottom: 0.4rem;
}

.vu-cta {
  padding-top: 0.5rem;
}

.vu-dialog {
  width: min(1600px, calc(100vw - 1rem));
  max-height: calc(100vh - 1rem);
  overflow: auto;
  border: 0;
  border-radius: 14px;
  padding: 0.75rem;
  background: #fff;
}

.vu-dialog::backdrop {
  background: rgba(0, 4, 24, 0.82);
}

.vu-dialog img {
  display: block;
  width: 1600px;
  max-width: none;
  height: auto;
  touch-action: pinch-zoom;
}

.vu-dialog__close {
  position: sticky;
  top: 0;
  margin-left: auto;
  display: block;
  margin-bottom: 0.45rem;
  border: 0;
  background: #000740;
  color: #fff;
  border-radius: 999px;
  padding: 0.4rem 0.9rem;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.vu-more:focus-visible,
.vu-zoom:focus-visible,
.vu-nav a:focus-visible,
.vu-dialog__close:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

@media (max-width: 700px) {
  .vu {
    padding-top: 7.5rem;
  }

  .vu-nav {
    top: 108px;
  }

  .vu-figure {
    width: 100vw;
    max-width: none;
    margin-left: calc(50% - 50vw);
    margin-right: calc(50% - 50vw);
    border-radius: 0;
  }

  .vu-cols,
  .vu-stats {
    grid-template-columns: 1fr;
  }

  .vu-stat {
    font-size: 2.6rem;
  }
}

@media (min-width: 900px) {
  .vu-dialog img {
    width: 100%;
  }
}
</style>
