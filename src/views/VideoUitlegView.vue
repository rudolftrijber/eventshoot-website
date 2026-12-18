<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import OptimizedImage from '@/components/OptimizedImage.vue'
import { useSeo } from '@/composables/useSeo'

type TabId = 'waarom' | 'wat' | 'hoe' | 'waar'

const TABS: { id: TabId; label: string }[] = [
  { id: 'waarom', label: 'Waarom' },
  { id: 'wat', label: 'Wat' },
  { id: 'hoe', label: 'Hoe' },
  { id: 'waar', label: 'Waar' },
]

const TAB_IDS = TABS.map((tab) => tab.id)

const reasons = [
  {
    stat: '94,6%',
    title: 'Bijna iedereen kijkt',
    text: 'Van alle volwassenen online keek bijna iedereen de afgelopen maand video.',
    source: 'DataReportal, 2026',
  },
  {
    stat: '85%',
    title: 'Beslissers kiezen video',
    text: 'Directeuren leren een bedrijf liever kennen via video dan via tekst.',
    source: 'Brightcove, 2022',
  },
  {
    stat: '70%',
    title: 'Beter dan een whitepaper',
    text: 'Video maakt een probleem duidelijker dan rapporten, webinars of whitepapers.',
    source: 'Brightcove, 2022',
  },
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
    stat: '+78%',
    title: 'Echte mensen werken',
    text: 'Video met echte emotie krijgt veel meer reacties.',
    source: 'LinkedIn, 2025',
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
  { title: 'Video strategie', who: 'Eventshoot.nl', text: 'Kies bewust voor video. Eén video is geen video. Plan minimaal een half jaar, liever een heel jaar, en post elke week.' },
  { title: 'Video productie', who: 'Eventshoot.nl', text: 'Welke formats kies je, en wat werkt bij jouw doelgroep? Een interview, een aftermovie of een vodcast.' },
  { title: 'Video content', who: 'Eventshoot.nl', text: "Welke long form en short form video's haal je uit één opname?" },
  { title: 'Video bereik', who: 'ITchannelPRO', text: 'Hoe bereik je jouw doelgroep? Via vakmedia en LinkedIn.' },
  { title: 'Video publiceren', who: 'ITchannelPRO', text: "Plaats je video's op de juiste plek, op vaste momenten." },
  { title: 'Video traffic', who: 'Blue Billywig', text: "Meet wat je video's opleveren en stuur bij. Dan begin je weer bij stap 1." },
]

const channelBlocks = [
  { title: 'Kanaal', text: "Jouw eigen videokanaal, zoals NPO Start of Netflix, maar dan van jou. In de kleuren van jouw huisstijl, op elke website, en alleen met jouw video's." },
  { title: 'Soeverein', text: "Je video's staan in Europa, en jij bepaalt wat eromheen staat. Jouw video's, jouw regels." },
  { title: 'Meetbaar', text: 'Je ziet hoe vaak er gekeken wordt en hoeveel bezoekers het oplevert.' },
]

const strips = [
  { title: 'Hero', text: 'Een groot beeld bovenaan de pagina, dat vanzelf wisselt en met één klik naar een video, speellijst of project leidt.' },
  { title: 'Speellijst', text: "Video's die bij elkaar horen, van een serie, een event, een persoon of een afdeling." },
  { title: 'Project', text: 'Alles van één event of project bij elkaar, zoals Cloud Expo 2026.' },
  { title: 'Banner', text: 'Een strook tussen de speellijsten die de kijker ergens heen stuurt, altijd met een link.' },
]

const waarSlides = [
  { file: 'waar-videokanaal-01.png', alt: 'Overzicht van een soeverein videokanaal: kanaal, pagina\'s, soeverein, meetbaar, en de stroken hero, speellijst, project en banner.' },
  { file: 'waar-videokanaal-02.png', alt: 'Voorbeeld van een eigen videokanaal op itchannelpro.nl/video, in de kleuren van de huisstijl, met een eigen link, op elk scherm.' },
  { file: 'waar-videokanaal-03.png', alt: 'Vergelijking tussen een Amerikaans platform en een soeverein kanaal in Europa, bij Blue Billywig in Hilversum, waar jij eigenaar van de content blijft.' },
  { file: 'waar-videokanaal-04.png', alt: 'Opbouw van een kanaalpagina: hero, speellijsten, een project en een banner.' },
  { file: 'waar-videokanaal-05.png', alt: 'De hero bovenaan de pagina: een groot beeld dat vanzelf wisselt en met één klik naar een video, speellijst of project leidt.' },
  { file: 'waar-videokanaal-06.png', alt: 'Speellijsten per serie, event, persoon en afdeling, als doorschuiven, carrousel of raster.' },
  { file: 'waar-videokanaal-07.png', alt: 'Een banner tussen de speellijsten, bijvoorbeeld Annual Dinner 2027, altijd met een link en steeds een nieuwe boodschap.' },
  { file: 'waar-videokanaal-08.png', alt: 'Wat je wel en niet doet: begin met volle speellijsten en plaats de player op je eigen pagina, in plaats van alleen een link te delen.' },
  { file: 'waar-videokanaal-09.png', alt: 'Het verschil tussen een link die de kijker wegstuurt en een player die hem op je eigen pagina houdt.' },
  { file: 'waar-videokanaal-10.png', alt: 'Verklaring van de woorden kanaal, strook, hero, speellijst, serie, project, banner, videoplayer, link, insluitcode, bron, eindscherm, soeverein en Blue Billywig.' },
]

function isTabId(value: string): value is TabId {
  return (TAB_IDS as string[]).includes(value)
}

function tabFromHash(hash: string): TabId | null {
  const id = hash.replace(/^#/, '')
  return isTabId(id) ? id : null
}

const active = ref<TabId>(
  typeof window === 'undefined' ? 'waarom' : (tabFromHash(window.location.hash) ?? 'waarom'),
)
const tabButtons = ref<Partial<Record<TabId, HTMLButtonElement>>>({})
const waarIndex = ref(0)
const dialogEl = ref<HTMLDialogElement | null>(null)

type Lightbox =
  | { kind: 'single'; src: string; alt: string }
  | { kind: 'series'; index: number }

const lightbox = ref<Lightbox | null>(null)

const currentSlide = computed(() => waarSlides[waarIndex.value]!)

function setHash(id: TabId) {
  const next = `${window.location.pathname}${window.location.search}#${id}`
  if (`${window.location.pathname}${window.location.search}${window.location.hash}` === next) return
  history.replaceState(history.state, '', next)
}

function selectTab(id: TabId, focus = false) {
  active.value = id
  setHash(id)
  if (focus) {
    nextTick(() => tabButtons.value[id]?.focus())
  }
}

function onTabKeydown(event: KeyboardEvent) {
  const index = TAB_IDS.indexOf(active.value)
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % TAB_IDS.length
  else if (event.key === 'ArrowLeft') next = (index - 1 + TAB_IDS.length) % TAB_IDS.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = TAB_IDS.length - 1
  else return
  event.preventDefault()
  const id = TAB_IDS[next]
  if (id) selectTab(id, true)
}

function onHashChange() {
  const id = tabFromHash(window.location.hash)
  if (id) active.value = id
}

function openSingle(src: string, alt: string) {
  lightbox.value = { kind: 'single', src, alt }
}

function openSeries() {
  lightbox.value = { kind: 'series', index: waarIndex.value }
}

function closeLightbox() {
  lightbox.value = null
}

function shiftSlide(delta: number) {
  const count = waarSlides.length
  waarIndex.value = (waarIndex.value + delta + count) % count
  if (lightbox.value?.kind === 'series') {
    lightbox.value = { kind: 'series', index: waarIndex.value }
  }
}

function onDialogClick(event: MouseEvent) {
  if (event.target === dialogEl.value) closeLightbox()
}

const lightboxSrc = computed(() => {
  const item = lightbox.value
  if (!item) return ''
  if (item.kind === 'single') return item.src
  return `/images/video-uitleg/${waarSlides[item.index]?.file ?? ''}`
})

const lightboxAlt = computed(() => {
  const item = lightbox.value
  if (!item) return ''
  if (item.kind === 'single') return item.alt
  return waarSlides[item.index]?.alt ?? ''
})

watch(lightbox, async (value) => {
  await nextTick()
  const dialog = dialogEl.value
  if (!dialog) return
  if (value && !dialog.open) dialog.showModal()
  if (!value && dialog.open) dialog.close()
})

onMounted(() => {
  useSeo({
    title: 'Video uitleg: zo werkt B2B video | Eventshoot.nl',
    description:
      "Waarom B2B video werkt, wat long en short form is, hoe je met video klanten wint en waar je je video's het beste kwijt kunt. Met gratis PDF's.",
    image: 'https://eventshoot.nl/images/video-uitleg/waarom-10-redenen.png',
    url: 'https://eventshoot.nl/video-uitleg',
  })
  const id = tabFromHash(window.location.hash)
  if (id) active.value = id
  window.addEventListener('hashchange', onHashChange)
})

onUnmounted(() => {
  window.removeEventListener('hashchange', onHashChange)
})
</script>

<template>
  <main class="vu">
    <div class="container vu__inner">
      <header class="vu-hero">
        <h1>Video uitleg</h1>
        <p>Alles wat je moet weten om met B2B video aan de slag te gaan, in vier stappen.</p>
      </header>

      <div
        class="vu-tabs"
        role="tablist"
        aria-label="Video uitleg"
        @keydown="onTabKeydown"
      >
        <button
          v-for="tab in TABS"
          :id="`tab-${tab.id}`"
          :key="tab.id"
          :ref="(el) => { if (el) tabButtons[tab.id] = el as HTMLButtonElement }"
          type="button"
          role="tab"
          class="vu-tab"
          :aria-selected="active === tab.id"
          :aria-controls="`panel-${tab.id}`"
          :tabindex="active === tab.id ? 0 : -1"
          @click="selectTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <section
        v-if="active === 'waarom'"
        id="panel-waarom"
        role="tabpanel"
        aria-labelledby="tab-waarom"
        class="vu-panel"
        tabindex="0"
      >
        <h2>10 redenen waarom B2B video werkt</h2>
        <p class="vu-lead">Uit onderzoek onder kopers, beslissers en marketeers.</p>
        <ol class="vu-reasons">
          <li v-for="reason in reasons" :key="reason.title" class="vu-card">
            <p class="vu-card__stat">{{ reason.stat }}</p>
            <h3>{{ reason.title }}</h3>
            <p>{{ reason.text }}</p>
            <p class="vu-card__source">Bron: {{ reason.source }}</p>
          </li>
        </ol>
        <p class="vu-close-line">Video werkt, als je er iets mee doet. Elke week, met echte mensen, op de juiste plek.</p>
        <figure class="vu-figure">
          <button
            type="button"
            class="vu-zoom"
            aria-label="Vergroot de afbeelding met tien redenen waarom B2B video werkt"
            @click="openSingle('/images/video-uitleg/waarom-10-redenen.png', 'Infographic met tien redenen waarom B2B video werkt, met percentages en bronnen.')"
          >
            <OptimizedImage
              src="/images/video-uitleg/waarom-10-redenen.png"
              alt="Infographic met tien redenen waarom B2B video werkt, met percentages en bronnen."
              preset="content"
              sizes="(max-width: 800px) 100vw, 1100px"
              width="1600"
              height="900"
              priority
            />
          </button>
          <figcaption>Klik op de afbeelding om hem groter te zien.</figcaption>
        </figure>
        <p class="vu-downloads">
          <a class="btn btn--primary" href="/downloads/10-redenen-b2b-video.pdf" download>Download de PDF</a>
        </p>
      </section>

      <section
        v-else-if="active === 'wat'"
        id="panel-wat"
        role="tabpanel"
        aria-labelledby="tab-wat"
        class="vu-panel"
        tabindex="0"
      >
        <h2>Long form en short form</h2>
        <p class="vu-lead">Long form en short form gaan over de lengte, niet over liggend of staand. Ze horen op een andere plek en hebben een ander doel.</p>
        <div class="vu-cols">
          <article class="vu-card">
            <h3>Short form</h3>
            <p class="vu-kicker">Het korte fragment, meestal staand.</p>
            <dl>
              <template v-for="point in shortPoints" :key="point.label">
                <dt>{{ point.label }}</dt>
                <dd>{{ point.text }}</dd>
              </template>
            </dl>
          </article>
          <article class="vu-card">
            <h3>Long form</h3>
            <p class="vu-kicker">De hele video, meestal liggend.</p>
            <dl>
              <template v-for="point in longPoints" :key="point.label">
                <dt>{{ point.label }}</dt>
                <dd>{{ point.text }}</dd>
              </template>
            </dl>
          </article>
        </div>
        <h3 class="vu-subhead">Wat levert het op</h3>
        <ol class="vu-outcomes">
          <li v-for="item in outcomes" :key="item">{{ item }}</li>
        </ol>
        <figure class="vu-figure">
          <button
            type="button"
            class="vu-zoom"
            aria-label="Vergroot de afbeelding over long form en short form"
            @click="openSingle('/images/video-uitleg/wat-long-en-short-form.png', 'Infographic over het verschil tussen long form en short form video.')"
          >
            <OptimizedImage
              src="/images/video-uitleg/wat-long-en-short-form.png"
              alt="Infographic over het verschil tussen long form en short form video."
              preset="content"
              sizes="(max-width: 800px) 100vw, 1100px"
              width="1600"
              height="900"
            />
          </button>
          <figcaption>Klik op de afbeelding om hem groter te zien.</figcaption>
        </figure>
        <p class="vu-downloads">
          <a class="btn btn--primary" href="/downloads/long-en-short-form-video.pdf" download>Download de PDF</a>
        </p>
      </section>

      <section
        v-else-if="active === 'hoe'"
        id="panel-hoe"
        role="tabpanel"
        aria-labelledby="tab-hoe"
        class="vu-panel"
        tabindex="0"
      >
        <h2>De funnel en de videokringloop</h2>

        <h3>Hoe win je nieuwe klanten met video's?</h3>
        <p class="vu-lead">Van onbekend tot klant: zo werken short form en long form samen.</p>
        <ol class="vu-steps">
          <li v-for="(step, index) in funnelSteps" :key="step.title" class="vu-card vu-step">
            <span class="vu-step__nr">{{ index + 1 }}</span>
            <div>
              <h4>{{ step.title }}</h4>
              <p>{{ step.text }}</p>
            </div>
          </li>
        </ol>
        <figure class="vu-figure">
          <button
            type="button"
            class="vu-zoom"
            aria-label="Vergroot de funnel van onbekend naar klant"
            @click="openSingle('/images/video-uitleg/hoe-funnel.png', 'Trechter van onbekend naar klant, met de rol van short form en long form video.')"
          >
            <OptimizedImage
              src="/images/video-uitleg/hoe-funnel.png"
              alt="Trechter van onbekend naar klant, met de rol van short form en long form video."
              preset="content"
              sizes="(max-width: 800px) 100vw, 1100px"
              width="1600"
              height="900"
            />
          </button>
          <figcaption>Klik op de afbeelding om hem groter te zien.</figcaption>
        </figure>

        <h3>De videokringloop</h3>
        <p class="vu-lead">Zes stappen die samen resultaat opleveren, en steeds weer rond gaan. Valt er één stap weg, dan werkt video niet. Elke stap is een specialisatie, een eigen vak.</p>
        <ol class="vu-steps">
          <li v-for="(step, index) in loopSteps" :key="step.title" class="vu-card vu-step">
            <span class="vu-step__nr">{{ index + 1 }}</span>
            <div>
              <h4>{{ step.title }}</h4>
              <p class="vu-kicker">{{ step.who }}</p>
              <p>{{ step.text }}</p>
            </div>
          </li>
        </ol>
        <figure class="vu-figure">
          <button
            type="button"
            class="vu-zoom"
            aria-label="Vergroot de videokringloop"
            @click="openSingle('/images/video-uitleg/hoe-videokringloop.png', 'De videokringloop in zes stappen: strategie, productie, content, bereik, publiceren en traffic.')"
          >
            <OptimizedImage
              src="/images/video-uitleg/hoe-videokringloop.png"
              alt="De videokringloop in zes stappen: strategie, productie, content, bereik, publiceren en traffic."
              preset="content"
              sizes="(max-width: 800px) 100vw, 1100px"
              width="1600"
              height="900"
            />
          </button>
          <figcaption>Klik op de afbeelding om hem groter te zien.</figcaption>
        </figure>
        <p class="vu-downloads">
          <a class="btn btn--primary" href="/downloads/long-en-short-form-video.pdf" download>Download de PDF, long form en short form</a>
          <a class="btn btn--primary" href="/downloads/de-videokringloop.pdf" download>Download de PDF, de videokringloop</a>
        </p>
      </section>

      <section
        v-else
        id="panel-waar"
        role="tabpanel"
        aria-labelledby="tab-waar"
        class="vu-panel"
        tabindex="0"
      >
        <h2>Je eigen soevereine videokanaal</h2>
        <p class="vu-lead">Al je video's op één plek, op je eigen website, op een Europees platform.</p>
        <div class="vu-blocks">
          <article v-for="block in channelBlocks" :key="block.title" class="vu-card">
            <h3>{{ block.title }}</h3>
            <p>{{ block.text }}</p>
          </article>
        </div>
        <p class="vu-lead">Een pagina bestaat uit stroken. Vul elke strook met een element:</p>
        <ul class="vu-strips">
          <li v-for="strip in strips" :key="strip.title">
            <strong>{{ strip.title }}.</strong> {{ strip.text }}
          </li>
        </ul>

        <figure class="vu-figure vu-series">
          <button
            type="button"
            class="vu-zoom"
            :aria-label="`Vergroot afbeelding ${waarIndex + 1} van ${waarSlides.length}`"
            @click="openSeries"
          >
            <OptimizedImage
              :key="currentSlide.file"
              :src="`/images/video-uitleg/${currentSlide.file}`"
              :alt="currentSlide.alt"
              preset="content"
              sizes="(max-width: 800px) 100vw, 1100px"
              width="1600"
              height="900"
            />
          </button>
          <figcaption>
            Afbeelding {{ waarIndex + 1 }} van {{ waarSlides.length }}. Klik om hem groter te zien.
          </figcaption>
          <div class="vu-series__nav">
            <button type="button" class="btn btn--outline" @click="shiftSlide(-1)">Vorige</button>
            <button type="button" class="btn btn--outline" @click="shiftSlide(1)">Volgende</button>
          </div>
        </figure>
        <p class="vu-downloads">
          <a class="btn btn--primary" href="/downloads/je-eigen-soevereine-videokanaal.pdf" download>Download de PDF</a>
        </p>
      </section>

      <aside class="vu-cta">
        <p class="vu-cta__title">Vragen of zelf aan de slag? Neem contact op.</p>
        <RouterLink class="btn btn--primary btn--lg" to="/kennismaken">Neem contact op</RouterLink>
      </aside>
    </div>

    <dialog ref="dialogEl" class="vu-dialog" @click="onDialogClick" @close="closeLightbox">
      <div v-if="lightbox" class="vu-dialog__frame">
        <button type="button" class="vu-dialog__close" @click="closeLightbox">Sluiten</button>
        <img :src="lightboxSrc" :alt="lightboxAlt" />
        <div v-if="lightbox.kind === 'series'" class="vu-dialog__nav">
          <button type="button" class="btn btn--outline" @click="shiftSlide(-1)">Vorige</button>
          <span>{{ waarIndex + 1 }} van {{ waarSlides.length }}</span>
          <button type="button" class="btn btn--outline" @click="shiftSlide(1)">Volgende</button>
        </div>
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
  max-width: 1100px;
}

.vu-hero h1 {
  font-size: clamp(2.1rem, 4vw, 3.2rem);
  font-weight: 800;
  line-height: 1.1;
  margin-bottom: 0.85rem;
}

.vu-hero p {
  font-size: 1.15rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.9);
  max-width: 40rem;
  margin-bottom: 1.75rem;
}

.vu-tabs {
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding-bottom: 0.35rem;
  margin-bottom: 1.5rem;
  -webkit-overflow-scrolling: touch;
}

.vu-tab {
  flex: 0 0 auto;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(0, 8, 40, 0.55);
  color: #fff;
  border-radius: 999px;
  padding: 0.6rem 1.15rem;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.vu-tab[aria-selected='true'] {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: #fff;
}

.vu-tab:focus-visible,
.vu-zoom:focus-visible,
.vu-dialog button:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.vu-panel h2,
.vu-cta__title {
  font-size: clamp(1.45rem, 2.4vw, 2rem);
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 0.75rem;
}

.vu-panel h3,
.vu-subhead {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 1.75rem 0 0.5rem;
}

.vu-lead,
.vu-close-line {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.65;
  max-width: 46rem;
  margin-bottom: 1.25rem;
}

.vu-close-line {
  font-weight: 700;
  margin-top: 1.25rem;
}

.vu-reasons,
.vu-cols,
.vu-blocks {
  display: grid;
  gap: 0.75rem;
}

.vu-reasons {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  list-style: none;
  padding: 0;
  margin: 0 0 0.5rem;
}

.vu-cols {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.vu-blocks {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 1.5rem;
}

.vu-card {
  background: rgba(0, 8, 40, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 1rem 1rem 0.9rem;
}

.vu-card h3,
.vu-step h4 {
  font-size: 1rem;
  font-weight: 700;
  margin: 0.2rem 0 0.4rem;
}

.vu-card p,
.vu-step p,
.vu-outcomes li,
.vu-strips li {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.55;
  font-size: 0.95rem;
}

.vu-card__stat {
  color: var(--color-accent);
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1;
  margin-bottom: 0.45rem;
}

.vu-card__source,
.vu-kicker {
  color: var(--color-text-muted);
  font-size: 0.82rem;
  margin-top: 0.55rem;
}

.vu-card dl {
  margin: 0.6rem 0 0;
}

.vu-card dt {
  font-weight: 700;
  margin-top: 0.7rem;
}

.vu-card dd {
  margin: 0.15rem 0 0;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.5;
}

.vu-outcomes,
.vu-strips,
.vu-steps {
  margin: 0 0 1.25rem;
  padding: 0;
}

.vu-outcomes {
  list-style: decimal;
  padding-left: 1.3rem;
}

.vu-outcomes li + li,
.vu-strips li + li {
  margin-top: 0.45rem;
}

.vu-strips {
  list-style: none;
  margin-bottom: 1.4rem;
}

.vu-steps {
  list-style: none;
  display: grid;
  gap: 0.65rem;
}

.vu-step {
  display: flex;
  gap: 0.85rem;
  align-items: flex-start;
}

.vu-step__nr {
  flex: 0 0 auto;
  width: 1.8rem;
  height: 1.8rem;
  border-radius: 999px;
  background: var(--color-accent);
  color: #fff;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.vu-figure {
  margin: 1.25rem 0 0.4rem;
  background: #f6f4ef;
  border-radius: 14px;
  padding: 0.45rem;
}

.vu-zoom {
  display: block;
  width: 100%;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: zoom-in;
}

.vu-zoom :deep(img) {
  display: block;
  width: 100%;
  height: auto;
}

.vu-figure figcaption {
  color: #243056;
  font-size: 0.85rem;
  padding: 0.45rem 0.4rem 0.2rem;
}

.vu-series__nav,
.vu-downloads,
.vu-dialog__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
}

.vu-series__nav {
  padding: 0.35rem 0.3rem 0.45rem;
}

.vu-series__nav .btn,
.vu-dialog__nav .btn {
  background: #fff;
  color: #000740;
}

.vu-downloads {
  margin: 1rem 0 0.25rem;
}

.vu-downloads .btn {
  white-space: normal;
  text-align: center;
}

.vu-cta {
  margin-top: 2.5rem;
  padding-top: 1.75rem;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.vu-dialog {
  width: min(1120px, calc(100vw - 1.5rem));
  max-height: calc(100vh - 1.5rem);
  border: 0;
  border-radius: 14px;
  padding: 0.75rem;
  background: #f6f4ef;
  color: #111;
}

.vu-dialog::backdrop {
  background: rgba(0, 4, 24, 0.82);
}

.vu-dialog img {
  display: block;
  width: 100%;
  height: auto;
  max-height: calc(100vh - 8rem);
  object-fit: contain;
}

.vu-dialog__close {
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

.vu-dialog__nav {
  justify-content: space-between;
  margin-top: 0.6rem;
  color: #243056;
  font-weight: 700;
}

@media (max-width: 1000px) {
  .vu-reasons,
  .vu-blocks {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .vu {
    padding-top: 7.5rem;
  }

  .vu-reasons,
  .vu-cols,
  .vu-blocks {
    grid-template-columns: 1fr;
  }
}
</style>
