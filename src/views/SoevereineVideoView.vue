<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import OptimizedImage from '@/components/OptimizedImage.vue'
import FaqBlock from '@/components/FaqBlock.vue'
import { useSeo } from '@/composables/useSeo'

const HERO = '/DATA_EVENTSHOOT/SITE_IMAGES/SOEVEREIN/rolf_trijber_interview_5.jpg'
const PHOTO_DATA = '/DATA_EVENTSHOOT/SITE_IMAGES/SOEVEREIN/DSR_SUMMIT_18_6_2026-79.jpg'
const PHOTO_TERMS = '/DATA_EVENTSHOOT/SITE_IMAGES/SOEVEREIN/PAS_DenHaag_5_10_26-257.jpg'
const PHOTO_SOLUTION = '/DATA_EVENTSHOOT/SITE_IMAGES/SOEVEREIN/soevereine_kanaal.jpg'

const PAGE_URL = 'https://eventshoot.nl/soevereinevideo'
const PAGE_TITLE = 'Soevereine video | Eventshoot.nl'
const PAGE_DESCRIPTION =
  'Video is ook data. Eventshoot.nl en LuteijnMedia bieden een soevereine oplossing, van opname tot bereik. Hosting in Europese datacenters.'

const channels = [
  'ITchannelPRO',
  'DSR',
  'Circulaire IT',
  'Infosecurity Magazine',
  'Cloud Expo',
]

const faqItems = [
  {
    question: 'Is video ook data?',
    answer:
      'Ja. Organisaties verhuizen hun mail, bestanden en klantgegevens naar Europese clouds, en terecht. Hun video\'s blijven vaak achter bij YouTube, Vimeo of Wistia. Juist daar staan hun klantverhalen, hun kennis en hun experts op beeld.',
  },
  {
    question: 'Waarom is dat een probleem?',
    answer:
      'Zo blijft hun meest zichtbare data in Amerikaanse handen, onder Amerikaanse wetgeving zoals de CLOUD Act. De rest van de data gaat naar Europa, de video\'s niet.',
  },
  {
    question: 'Van wie is mijn video op YouTube?',
    answer:
      'Je blijft eigenaar, maar lees de voorwaarden. Bij YouTube geef je met elke upload een wereldwijde, kosteloze licentie om je video te gebruiken, te bewerken en te verspreiden, en die licentie mag YouTube ook doorgeven. Andere platformen vragen vergelijkbare rechten.',
  },
  {
    question: 'Waar staan de video\'s in deze oplossing?',
    answer:
      'LuteijnMedia host ze bij Blue Billywig, een Nederlands bedrijf zonder Amerikaanse moeder, met opslag in Europese datacenters. Je video\'s blijven altijd van jou.',
  },
  {
    question: 'Wie maakt de video\'s en wie zorgt voor bereik?',
    answer:
      'Eventshoot.nl maakt je video\'s, van vodcast tot interview. LuteijnMedia zorgt daarna voor bereik via ITchannelPRO, DSR, Circulaire IT, Infosecurity Magazine en het Cloud Expo kanaal. Eén aanspreekpunt, één factuur.',
  },
  {
    question: 'Hoe spreek ik jullie op de Cloud Expo?',
    answer:
      'Spreek ons op de Cloud Expo na de beurs. Plan een gesprek, of bel Rolf op 06 251 777 28.',
  },
]

onMounted(() => {
  useSeo({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    image: `https://eventshoot.nl${HERO}`,
    locale: 'nl',
  })

  const existing = document.getElementById('service-schema-soeverein')
  if (!existing) {
    const script = document.createElement('script')
    script.id = 'service-schema-soeverein'
    script.type = 'application/ld+json'
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Soevereine video',
      serviceType: 'Soevereine videohosting en productie',
      provider: { '@type': 'LocalBusiness', name: 'Eventshoot.nl' },
      areaServed: 'Nederland',
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
    })
    document.head.appendChild(script)
  }
})
</script>

<template>
  <main class="sov">
    <!-- Strook 1, hero -->
    <section class="sov-hero">
      <div class="sov-hero__bg">
        <OptimizedImage
          :src="HERO"
          alt="Interview op een zakelijk event, opgenomen door Eventshoot.nl"
          preset="hero"
          :priority="true"
        />
        <div class="sov-hero__overlay"></div>
      </div>
      <div class="container sov-hero__content">
        <p class="sov-kicker">Soevereine video</p>
        <h1>Je data haal je naar Europa. Je video's niet?</h1>
        <p>
          Video is ook data. Toch laten veel organisaties hun video's in Amerikaanse handen achter, terwijl de rest van hun data al naar Europa verhuist. Eventshoot.nl en LuteijnMedia bieden een soevereine oplossing, van opname tot bereik.
        </p>
        <RouterLink to="/kennismaken" class="btn btn--primary btn--lg">Kennismaken</RouterLink>
      </div>
    </section>

    <!-- Strook 2, soevereine video in Europa -->
    <section class="sov-band sov-band--data">
      <div class="container sov-split">
        <div class="sov-copy">
          <p class="sov-kicker">Soevereine video in Europa</p>
          <h2>Video is ook data</h2>
          <p>
            Organisaties verhuizen hun mail, bestanden en klantgegevens naar Europese clouds, en terecht. Maar hun video's blijven achter bij YouTube, Vimeo of Wistia. Juist daar staan hun klantverhalen, hun kennis en hun experts op beeld. Zo blijft hun meest zichtbare data in Amerikaanse handen, onder Amerikaanse wetgeving zoals de CLOUD Act.
          </p>
        </div>
        <figure class="sov-photo">
          <OptimizedImage
            :src="PHOTO_DATA"
            alt="Opname van een congreszaal tijdens een zakelijk event"
            preset="content"
          />
        </figure>
      </div>
    </section>

    <!-- Strook 3, de kleine lettertjes -->
    <section class="sov-band sov-band--terms">
      <div class="container sov-split sov-split--flip">
        <div class="sov-copy">
          <p class="sov-kicker">De kleine lettertjes</p>
          <h2>Van wie is jouw video eigenlijk?</h2>
          <p>
            Je blijft eigenaar, maar lees de voorwaarden. Bij YouTube geef je met elke upload een wereldwijde, kosteloze licentie om je video te gebruiken, te bewerken en te verspreiden, en die licentie mag YouTube ook doorgeven. Andere platformen vragen vergelijkbare rechten. Weet jij precies waar je mee akkoord bent gegaan?
          </p>
        </div>
        <figure class="sov-photo">
          <OptimizedImage
            :src="PHOTO_TERMS"
            alt="Interview op locatie, vastgelegd door Eventshoot.nl"
            preset="content"
          />
        </figure>
      </div>
    </section>

    <!-- Strook 4, de oplossing -->
    <section class="sov-band sov-band--solution">
      <div class="container sov-split">
        <div class="sov-copy">
          <p class="sov-kicker">De oplossing</p>
          <h2>Soeverein van opname tot bereik</h2>
          <p>
            Eventshoot.nl maakt je video's, van vodcast tot interview. LuteijnMedia host ze bij Blue Billywig, een Nederlands bedrijf zonder Amerikaanse moeder, met opslag in Europese datacenters. Je video's blijven altijd van jou.
          </p>
          <p>
            LuteijnMedia zorgt daarna voor bereik via ITchannelPRO, DSR, Circulaire IT, Infosecurity Magazine en het Cloud Expo kanaal.
          </p>
          <p class="sov-promise">Eén aanspreekpunt, één factuur.</p>
          <ul class="sov-channels">
            <li v-for="name in channels" :key="name">{{ name }}</li>
          </ul>
          <p class="sov-expo">Spreek ons op de Cloud Expo na de beurs.</p>
          <RouterLink to="/kennismaken" class="btn btn--primary btn--lg sov-cta">Plan een gesprek</RouterLink>
        </div>
        <figure class="sov-photo sov-photo--channel">
          <OptimizedImage
            :src="PHOTO_SOLUTION"
            alt="Het DSR-kanaal met congresvideo en interviews"
            preset="content"
          />
        </figure>
      </div>
    </section>

    <FaqBlock
      :items="faqItems"
      subtitle="Antwoorden op de vragen rond soevereine video."
    />
  </main>
</template>

<style scoped>
.sov {
  display: flex;
  flex-direction: column;
  gap: 4.5rem;
}

.sov-kicker {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-accent);
  margin-bottom: 0.85rem;
}

.sov-hero {
  position: relative;
  min-height: 78vh;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.sov-hero__bg {
  position: absolute;
  inset: 0;
}

.sov-hero__bg :deep(picture),
.sov-hero__bg :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 68% 42%;
}

.sov-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(4, 12, 32, 0.9) 0%,
    rgba(4, 12, 32, 0.72) 38%,
    rgba(4, 12, 32, 0.28) 68%,
    rgba(4, 12, 32, 0.18) 100%
  );
}

.sov-hero__content {
  position: relative;
  z-index: 1;
  max-width: 680px;
  margin-left: max(1.5rem, calc((100% - var(--max-width)) / 2));
  margin-right: 1.5rem;
  padding-top: 8.5rem;
  padding-bottom: 4.5rem;
}

.sov-hero__content h1 {
  font-size: clamp(2rem, 4.2vw, 3.35rem);
  font-weight: 800;
  line-height: 1.12;
  margin-bottom: 1.25rem;
  max-width: 14ch;
}

.sov-hero__content p {
  font-size: 1.05rem;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.88);
  margin-bottom: 2rem;
  max-width: 38rem;
}

.sov-band {
  padding: 7.5rem 0;
}

.sov-band--data {
  background: rgba(0, 24, 82, 0.92);
}

.sov-band--terms {
  background: rgba(0, 8, 48, 0.94);
}

.sov-band--solution {
  background: rgba(0, 45, 86, 0.94);
}

.sov-split {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 5rem;
  align-items: center;
}

.sov-split--flip .sov-photo {
  order: -1;
}

.sov-copy h2 {
  font-size: clamp(1.7rem, 3vw, 2.45rem);
  font-weight: 800;
  margin-bottom: 1.15rem;
  line-height: 1.15;
}

.sov-copy p {
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.8;
  margin-bottom: 1rem;
}

.sov-copy p:last-of-type {
  margin-bottom: 0;
}

.sov-promise {
  font-size: 1.2rem;
  font-weight: 700;
  color: #fff;
  margin-top: 0.35rem;
}

.sov-channels {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
  margin: 1.35rem 0 1.5rem;
}

.sov-channels li {
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  padding: 0.35rem 0.8rem;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: #fff;
}

.sov-copy p.sov-expo {
  color: rgba(255, 255, 255, 0.82);
  margin-bottom: 0;
}

.sov-cta {
  margin-top: 3.2rem;
}

.sov-photo {
  margin: 0;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 22px 50px rgba(0, 0, 0, 0.35);
  aspect-ratio: 3 / 2;
}

.sov-photo :deep(picture),
.sov-photo :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sov-photo--channel {
  aspect-ratio: auto;
  background: #05070d;
}

.sov-photo--channel :deep(picture),
.sov-photo--channel :deep(img) {
  height: auto;
  object-fit: contain;
  object-position: top center;
}

@media (max-width: 860px) {
  .sov-hero {
    min-height: 0;
    align-items: flex-end;
  }

  .sov-hero__overlay {
    background: linear-gradient(
      180deg,
      rgba(4, 12, 32, 0.25) 0%,
      rgba(4, 12, 32, 0.55) 38%,
      rgba(4, 12, 32, 0.9) 100%
    );
  }

  .sov-hero__content {
    margin-left: 0;
    max-width: none;
    padding-top: 11rem;
  }

  .sov-hero__content h1 {
    max-width: none;
  }

  .sov {
    gap: 2.75rem;
  }

  .sov-split,
  .sov-split--flip {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }

  .sov-split--flip .sov-photo {
    order: 0;
  }

  .sov-band {
    padding: 5rem 0;
  }
}
</style>
