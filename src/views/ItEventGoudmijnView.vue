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

    <section class="goud-band goud-band--orange">
      <div class="container">
        <h2 class="goud-hook">Herken je dit?</h2>
        <p class="goud-hook-sub">Op de dag gaat alles los. Daarna wordt het stil.</p>
        <p class="goud-lead">
          Op de dag van je IT-event gaat alles los. Twee weken later is het stil, en drie weken later vraagt marketing: “Hebben we nog content?”
        </p>
        <figure class="goud-plate">
          <img
            src="/images/it-event-goudmijn/herken-je-dit.png"
            alt="Grafiek: online aandacht piekt op de eventdag en zakt daarna weg. In week 3 vraagt marketing: hebben we nog content?"
          />
        </figure>
      </div>
    </section>

    <section class="goud-band goud-band--clear">
      <div class="container">
        <p class="goud-kicker">Dieper delven</p>
        <h2>Goud delven in de diepere laag van je event.</h2>
        <p class="goud-lead">
          Sprekers, klanten, partners en collega’s zijn allemaal aanwezig. De meesten blijven aan de oppervlakte. Wie dieper graaft, haalt er content uit voor een half jaar.
        </p>
        <figure class="goud-plate">
          <img
            src="/images/it-event-goudmijn/de-goudmijn.png"
            alt="Drie lagen van een IT-event: wat de meesten oogsten, wat er onder ligt, en de goudader met vakartikelen, whitepapers en vakmedia."
          />
        </figure>
      </div>
    </section>

    <section class="goud-band goud-band--blue">
      <div class="container">
        <p class="goud-kicker">Een half jaar content</p>
        <h2>Eén event, een half jaar zichtbaar.</h2>
        <p class="goud-lead">
          Elke piek is content uit hetzelfde event. Zo blijf je top of mind bij je doelgroep, tot aan je volgende event.
        </p>
        <figure class="goud-plate">
          <img
            src="/images/it-event-goudmijn/een-half-jaar.png"
            alt="Grafiek over zes maanden: alleen de oppervlakte zakt weg, dieper graven houdt pieken tot het volgende event."
          />
        </figure>
        <div class="goud-partner">
          <p>LuteijnMedia is vaste mediapartner van Eventshoot.nl.</p>
          <ul>
            <li><img src="/images/it-event-goudmijn/itchannelpro.png" alt="ITchannelPRO" /></li>
            <li><img src="/images/it-event-goudmijn/circulaire-it.png" alt="Circulaire IT" /></li>
            <li><img src="/images/it-event-goudmijn/dsr.png" alt="DSR" /></li>
          </ul>
        </div>
      </div>
    </section>

    <section id="aanmelden" class="goud-band goud-band--orange">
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

.goud-band--orange {
  background: rgba(255, 140, 0, 0.42);
}

.goud-band--orange .goud-kicker {
  color: #fff;
}

.goud-band--clear {
  background: transparent;
}

.goud-band--blue {
  background: rgba(49, 159, 232, 0.25);
}

.goud-band h2 {
  font-size: clamp(1.7rem, 3vw, 2.45rem);
  font-weight: 800;
  line-height: 1.15;
  margin-bottom: 1rem;
  max-width: 36rem;
}

.goud-band h2.goud-hook {
  font-size: clamp(2.75rem, 6.5vw, 4.5rem);
  line-height: 1.02;
  letter-spacing: -0.02em;
  margin-bottom: 0.65rem;
  max-width: none;
}

.goud-hook-sub {
  font-size: clamp(1.15rem, 2vw, 1.4rem);
  font-weight: 600;
  line-height: 1.35;
  margin-bottom: 0.85rem;
  max-width: 36rem;
}

.goud-lead {
  max-width: 40rem;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.75;
  margin-bottom: 2.5rem;
}

.goud-plate {
  margin: 0;
  background: #fff;
  border-radius: 16px;
  overflow: auto;
  line-height: 0;
}

.goud-plate img {
  display: block;
  width: 100%;
  height: auto;
}

.goud-partner {
  margin-top: 2.5rem;
  text-align: center;
}

.goud-partner p {
  font-weight: 700;
  margin-bottom: 1.15rem;
}

.goud-partner ul {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 1.75rem 2.25rem;
}

.goud-partner img {
  display: block;
  height: 56px;
  width: auto;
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
  .goud-plate img {
    width: 860px;
    max-width: none;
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
