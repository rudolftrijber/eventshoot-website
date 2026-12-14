<script setup lang="ts">
import { computed, onMounted } from 'vue'
import OptimizedImage from '@/components/OptimizedImage.vue'
import { useSeo } from '@/composables/useSeo'

/** Zoom-webinar registratie, maandag 4 januari 2027, 20:00. */
const ZOOM_REGISTRATION_URL = 'https://us06web.zoom.us/meeting/register/MCd9wYhJRMm22QQ8OfYxtA#/registration'

const PAGE_URL = 'https://eventshoot.nl/it-event-goudmijn'
const HERO = '/DATA_EVENTSHOOT/SITE_IMAGES/WERK/DSR_SUMMIT_18_6_2026-79.jpg'
const PAGE_TITLE = 'IT Event Goudmijn, gratis workshop | Eventshoot.nl'
const PAGE_DESCRIPTION =
  'Gratis online workshop op maandag 4 januari 2027, 20:00 uur. Hoe haal je een half jaar content uit één IT-event? Met Rolf Trijber, Sander Hulsman en Eric Luteijn.'

const signupExternal = computed(() => ZOOM_REGISTRATION_URL.startsWith('http'))
const signupHref = computed(() => (signupExternal.value ? ZOOM_REGISTRATION_URL : '#aanmelden'))

const fade = [
  {
    when: 'De eventdag',
    label: 'Online aandacht',
    detail: 'Telefoonfilmpjes van collega\'s, LinkedIn-posts en reposts van vakmedia.',
    level: 100,
  },
  {
    when: 'Week 1',
    label: 'Aftermovie en foto\'s',
    detail: 'Het materiaal van de dag gaat nog één keer de deur uit.',
    level: 64,
  },
  {
    when: 'Week 2',
    label: 'Het wordt stil',
    detail: 'Twee weken later is de aandacht weg.',
    level: 34,
  },
  {
    when: 'Week 3',
    label: 'Hebben we nog content?',
    detail: 'De vraag van marketing, drie weken later.',
    level: 16,
  },
  {
    when: 'Maand 2',
    label: 'Uit het geheugen',
    detail: 'Het event is voorbij. De kennis stond die dag wel in de zaal.',
    level: 6,
  },
]

const present = ['Partners', 'Keynote sprekers', 'Klanten', 'Deelnemers', 'Collega\'s']

const layers = [
  {
    name: 'Oppervlakte',
    kicker: 'Wat de meesten oogsten',
    note: 'Daar stopt het meestal.',
    items: ['Aftermovie', 'Eventfoto\'s', 'Telefoonfilmpjes', 'Reposts van vakmedia'],
  },
  {
    name: 'Dieper',
    kicker: 'Wat er onder ligt',
    note: 'Echte mensen, echte verhalen, opgenomen op het event zelf.',
    items: ['Interviews', 'Vodcasts', 'Long form video\'s', 'Short form video\'s'],
  },
  {
    name: 'Goudader',
    kicker: 'Kennis met blijvende waarde',
    note: 'Dit werkt door tot je volgende event.',
    items: ['Vakartikelen', 'Whitepapers', 'Vakmedia', 'Content voor je volgende event'],
  },
]

const months = [
  { when: 'De eventdag', items: ['Aftermovie'] },
  { when: 'Maand 1', items: ['Interview', 'Shorts'] },
  { when: 'Maand 2', items: ['Vakartikel'] },
  { when: 'Maand 3', items: ['Vodcast'] },
  { when: 'Maand 4', items: ['Shorts'] },
  { when: 'Maand 5', items: ['Whitepaper'] },
  { when: 'Maand 6', items: ['Volgend event'] },
]

const lessons = [
  'Welke onderwerpen je vooraf kiest, zodat je content na het event bruikbaar blijft.',
  'Hoe je van één video artikelen, shorts en whitepapers maakt.',
  'Hoe je die content bij je doelgroep krijgt.',
]

const speakers = [
  {
    name: 'Rolf Trijber',
    role: 'Eventshoot.nl',
    about: 'Event content productie',
  },
  {
    name: 'Sander Hulsman',
    role: 'Hoofdredacteur LuteijnMedia',
    about: 'Event redactie, onder andere DSR en Security Magazine',
  },
  {
    name: 'Eric Luteijn',
    role: 'ITchannelPRO',
    about: 'Event media bereik',
  },
]

const shareHref =
  'mailto:?subject=Gratis%20workshop%3A%20een%20half%20jaar%20content%20uit%20%C3%A9%C3%A9n%20IT-event&body=Maandag%204%20januari%202027%2C%2020%3A00%20uur%2C%20online.%0A' +
  encodeURIComponent(PAGE_URL)

onMounted(() => {
  useSeo({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    image: `https://eventshoot.nl${HERO}`,
    locale: 'nl',
  })

  const existing = document.getElementById('event-schema-goudmijn')
  if (existing) return
  const script = document.createElement('script')
  script.id = 'event-schema-goudmijn'
  script.type = 'application/ld+json'
  script.text = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: 'IT Event Goudmijn: hoe haal je een half jaar content uit één IT-event?',
    description: PAGE_DESCRIPTION,
    startDate: '2027-01-04T20:00:00+01:00',
    eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    inLanguage: 'nl',
    isAccessibleForFree: true,
    url: signupExternal.value ? ZOOM_REGISTRATION_URL : PAGE_URL,
    organizer: {
      '@type': 'Organization',
      name: 'Eventshoot.nl',
      url: 'https://eventshoot.nl',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: signupExternal.value ? ZOOM_REGISTRATION_URL : PAGE_URL,
    },
    performer: speakers.map((speaker) => ({
      '@type': 'Person',
      name: speaker.name,
      affiliation: speaker.role,
    })),
  })
  document.head.appendChild(script)
})
</script>

<template>
  <main class="goud">
    <section class="goud-hero">
      <div class="goud-hero__bg">
        <OptimizedImage
          :src="HERO"
          alt="Zaal tijdens een IT-congres, vastgelegd door Eventshoot.nl"
          preset="hero"
          :priority="true"
        />
        <div class="goud-hero__overlay"></div>
      </div>
      <div class="container goud-hero__content">
        <p class="goud-kicker">Gratis online workshop</p>
        <h1>Eén IT-event, een half jaar zichtbaar.</h1>
        <p>
          Op de dag gaat alles los. Drie weken later vraagt marketing of er nog content is.
          Maandag 4 januari 2027, 20:00 uur, laten we zien hoe je dat voorkomt.
        </p>
        <p class="goud-hero__meta">Online · circa 45 minuten · met Rolf Trijber, Sander Hulsman en Eric Luteijn</p>
        <a
          class="btn btn--primary btn--lg"
          :href="signupHref"
          :target="signupExternal ? '_blank' : undefined"
          :rel="signupExternal ? 'noopener noreferrer' : undefined"
        >Meld je gratis aan</a>
      </div>
    </section>

    <section class="goud-band goud-band--fade">
      <div class="container">
        <p class="goud-kicker">Herken je dit?</p>
        <h2>Op de dag gaat alles los. Daarna wordt het stil.</h2>
        <p class="goud-lead">
          Op de dag van je IT-event gaat alles los. Twee weken later is het stil, en drie weken later vraagt marketing: “Hebben we nog content?”
        </p>
        <ol class="goud-fade">
          <li v-for="step in fade" :key="step.when" class="goud-fade__item">
            <div class="goud-fade__bar" :style="{ '--level': step.level + '%' }" aria-hidden="true">
              <span></span>
            </div>
            <p class="goud-fade__when">{{ step.when }}</p>
            <p class="goud-fade__label">{{ step.label }}</p>
            <p class="goud-fade__detail">{{ step.detail }}</p>
          </li>
        </ol>
        <p class="goud-aside">Zonde, want de kennis is er al.</p>
      </div>
    </section>

    <section class="goud-band goud-band--dig">
      <div class="container">
        <p class="goud-kicker">Dieper delven</p>
        <h2>Goud delven in de diepere laag van je event.</h2>
        <p class="goud-lead">
          Sprekers, klanten, partners en collega’s zijn allemaal aanwezig. De meesten blijven aan de oppervlakte. Wie dieper graaft, haalt er content uit voor een half jaar.
        </p>
        <p class="goud-present__label">Op jouw IT-event is de kennis al aanwezig</p>
        <ul class="goud-present">
          <li v-for="name in present" :key="name">{{ name }}</li>
        </ul>
        <div class="goud-layers">
          <article
            v-for="(layer, index) in layers"
            :key="layer.name"
            class="goud-layer"
            :class="'goud-layer--' + (index + 1)"
          >
            <p class="goud-layer__name">{{ layer.name }}</p>
            <div>
              <h3>{{ layer.kicker }}</h3>
              <p>{{ layer.note }}</p>
            </div>
            <ul>
              <li v-for="item in layer.items" :key="item">{{ item }}</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section class="goud-band goud-band--year">
      <div class="container">
        <p class="goud-kicker">Een half jaar content</p>
        <h2>Eén event, een half jaar zichtbaar.</h2>
        <p class="goud-lead">
          Elke piek is content uit hetzelfde event. Zo blijf je top of mind bij je doelgroep, tot aan je volgende event.
        </p>
        <ol class="goud-months">
          <li v-for="month in months" :key="month.when">
            <p class="goud-months__when">{{ month.when }}</p>
            <p v-for="item in month.items" :key="item" class="goud-months__item">{{ item }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section id="aanmelden" class="goud-band goud-band--cta">
      <div class="container goud-cta">
        <p class="goud-kicker">Gratis online workshop</p>
        <h2>Hoe haal je een half jaar content uit één IT-event?</h2>
        <p class="goud-cta__when">Maandag 4 januari 2027, 20:00 uur, online, circa 45 minuten.</p>

        <div class="goud-cta__grid">
          <div>
            <h3>Je leert</h3>
            <ul class="goud-lessons">
              <li v-for="lesson in lessons" :key="lesson">{{ lesson }}</li>
            </ul>
          </div>
          <div>
            <h3>Van drie specialisten</h3>
            <ul class="goud-speakers">
              <li v-for="speaker in speakers" :key="speaker.name">
                <strong>{{ speaker.name }}</strong>
                <span>{{ speaker.role }}</span>
                <span>{{ speaker.about }}</span>
              </li>
            </ul>
          </div>
        </div>

        <a
          class="btn btn--primary btn--lg goud-cta__btn"
          :href="signupHref"
          :target="signupExternal ? '_blank' : undefined"
          :rel="signupExternal ? 'noopener noreferrer' : undefined"
        >Meld je gratis aan</a>
        <p class="goud-cta__forward">
          Geen tijd?
          <a :href="shareHref">Stuur dit door naar je marketeer.</a>
        </p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.goud-kicker {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-accent);
  margin-bottom: 0.85rem;
}

.goud-hero {
  position: relative;
  min-height: 78vh;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.goud-hero__bg {
  position: absolute;
  inset: 0;
}

.goud-hero__bg :deep(picture),
.goud-hero__bg :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 40%;
}

.goud-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(4, 12, 32, 0.9) 0%,
    rgba(4, 12, 32, 0.72) 42%,
    rgba(4, 12, 32, 0.28) 100%
  );
}

.goud-hero__content {
  position: relative;
  z-index: 1;
  max-width: 720px;
  padding-top: 8.5rem;
  padding-bottom: 4.5rem;
}

.goud-hero__content h1 {
  font-size: clamp(2rem, 4.2vw, 3.35rem);
  font-weight: 800;
  line-height: 1.12;
  margin-bottom: 1.25rem;
  max-width: 16ch;
}

.goud-hero__content p {
  font-size: 1.05rem;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.88);
  margin-bottom: 1rem;
  max-width: 38rem;
}

.goud-hero__meta {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.72);
  margin-bottom: 2rem;
}

.goud-band {
  padding: 5.5rem 0;
}

.goud-band--fade {
  background: rgba(0, 24, 82, 0.94);
}

.goud-band--dig {
  background: rgba(0, 8, 48, 0.96);
}

.goud-band--year {
  background: rgba(0, 45, 86, 0.94);
}

.goud-band--cta {
  background: rgba(0, 16, 72, 0.96);
}

.goud-band h2 {
  font-size: clamp(1.7rem, 3vw, 2.45rem);
  font-weight: 800;
  line-height: 1.15;
  margin-bottom: 1rem;
  max-width: 36rem;
}

.goud-lead {
  max-width: 40rem;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.75;
  margin-bottom: 2.5rem;
}

.goud-fade {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1rem;
  align-items: end;
}

.goud-fade__bar {
  height: 180px;
  display: flex;
  align-items: flex-end;
  margin-bottom: 1rem;
}

.goud-fade__bar span {
  display: block;
  width: 100%;
  height: var(--level);
  border-radius: 8px 8px 2px 2px;
  background: linear-gradient(180deg, #ff9a33 0%, #ff7b00 100%);
  opacity: 0.95;
}

.goud-fade__item:nth-child(3) .goud-fade__bar span,
.goud-fade__item:nth-child(4) .goud-fade__bar span,
.goud-fade__item:nth-child(5) .goud-fade__bar span {
  background: rgba(255, 255, 255, 0.28);
}

.goud-fade__when {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-blue);
  margin-bottom: 0.35rem;
}

.goud-fade__label {
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 0.4rem;
}

.goud-fade__detail {
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.92rem;
  line-height: 1.5;
}

.goud-aside {
  margin-top: 2rem;
  font-size: 1.15rem;
  font-weight: 700;
}

.goud-present__label {
  font-weight: 700;
  margin-bottom: 0.85rem;
}

.goud-present {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
  margin-bottom: 2.25rem;
}

.goud-present li {
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  padding: 0.4rem 0.85rem;
  font-size: 0.88rem;
  font-weight: 600;
}

.goud-layers {
  display: grid;
  gap: 1rem;
}

.goud-layer {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1.1fr) minmax(0, 1.4fr);
  gap: 1.25rem 2rem;
  align-items: center;
  padding: 1.35rem 1.5rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.goud-layer--2 {
  background: rgba(49, 159, 232, 0.12);
  border-color: rgba(49, 159, 232, 0.28);
}

.goud-layer--3 {
  background: rgba(255, 123, 0, 0.14);
  border-color: rgba(255, 123, 0, 0.45);
}

.goud-layer__name {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
}

.goud-layer--3 .goud-layer__name {
  color: #ffb067;
}

.goud-layer h3 {
  font-size: 1.15rem;
  margin-bottom: 0.3rem;
}

.goud-layer p {
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.5;
}

.goud-layer ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  list-style: none;
}

.goud-layer li {
  background: rgba(0, 0, 0, 0.22);
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  font-size: 0.86rem;
  font-weight: 600;
}

.goud-months {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.75rem;
  position: relative;
}

.goud-months::before {
  content: '';
  position: absolute;
  top: 0.55rem;
  left: 0.4rem;
  right: 0.4rem;
  height: 2px;
  background: linear-gradient(90deg, rgba(255, 123, 0, 0.2), #ff7b00 18%, #ffb067 100%);
}

.goud-months li {
  position: relative;
  padding-top: 1.6rem;
}

.goud-months li::before {
  content: '';
  position: absolute;
  top: 0.28rem;
  left: 0;
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: #ff7b00;
  box-shadow: 0 0 0 4px rgba(255, 123, 0, 0.2);
}

.goud-months__when {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-blue);
  margin-bottom: 0.55rem;
}

.goud-months__item {
  font-weight: 700;
  line-height: 1.35;
}

.goud-months__item + .goud-months__item {
  margin-top: 0.25rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.82);
}

.goud-cta {
  max-width: 920px;
}

.goud-cta h2 {
  max-width: 22rem;
}

.goud-cta__when {
  font-size: 1.1rem;
  font-weight: 700;
  margin: -0.4rem 0 2rem;
}

.goud-cta__grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 2.5rem;
  margin-bottom: 2.25rem;
}

.goud-cta h3 {
  font-size: 0.8rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-blue);
  margin-bottom: 0.9rem;
}

.goud-lessons,
.goud-speakers {
  list-style: none;
  display: grid;
  gap: 0.85rem;
}

.goud-lessons li {
  padding-left: 1.6rem;
  position: relative;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.9);
}

.goud-lessons li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.45rem;
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: var(--color-accent);
}

.goud-speakers li {
  display: grid;
  gap: 0.1rem;
}

.goud-speakers strong {
  font-size: 1.02rem;
}

.goud-speakers span {
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.92rem;
  line-height: 1.4;
}

.goud-cta__btn {
  margin-bottom: 1rem;
}

.goud-cta__forward {
  color: rgba(255, 255, 255, 0.75);
}

.goud-cta__forward a {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

@media (max-width: 980px) {
  .goud-fade {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .goud-fade__item {
    display: grid;
    grid-template-columns: 4.5rem 1fr;
    grid-template-areas:
      'bar when'
      'bar label'
      'bar detail';
    column-gap: 1rem;
    align-items: center;
  }

  .goud-fade__bar {
    grid-area: bar;
    height: 4.5rem;
    margin: 0;
    align-items: stretch;
  }

  .goud-fade__bar span {
    height: 100%;
    width: var(--level);
    border-radius: 6px;
  }

  .goud-fade__when { grid-area: when; }
  .goud-fade__label { grid-area: label; }
  .goud-fade__detail { grid-area: detail; }

  .goud-layer {
    grid-template-columns: 1fr;
    gap: 0.55rem;
  }

  .goud-months {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .goud-months::before {
    top: 0;
    bottom: 0;
    left: 0.28rem;
    right: auto;
    width: 2px;
    height: auto;
    background: linear-gradient(180deg, rgba(255, 123, 0, 0.2), #ffb067);
  }

  .goud-months li {
    padding: 0 0 1.4rem 1.5rem;
  }

  .goud-months li::before {
    top: 0.15rem;
  }

  .goud-cta__grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

@media (max-width: 700px) {
  .goud-hero {
    min-height: 0;
    align-items: flex-end;
  }

  .goud-hero__overlay {
    background: linear-gradient(
      180deg,
      rgba(4, 12, 32, 0.2) 0%,
      rgba(4, 12, 32, 0.55) 40%,
      rgba(4, 12, 32, 0.92) 100%
    );
  }

  .goud-hero__content {
    padding-top: 11rem;
  }

  .goud-hero__content h1,
  .goud-band h2 {
    max-width: none;
  }

  .goud-band {
    padding: 4rem 0;
  }
}
</style>
