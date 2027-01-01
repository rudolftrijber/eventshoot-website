<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ClientLogoCarousel from '@/components/ClientLogoCarousel.vue'
import SectionHeading from '@/components/SectionHeading.vue'
import UspGrid from '@/components/UspGrid.vue'
import FaqBlock from '@/components/FaqBlock.vue'
import OptimizedImage from '@/components/OptimizedImage.vue'
import { usePageSeo } from '@/composables/usePageSeo'
import ReviewsEmbed from '@/components/ReviewsEmbed.vue'

const { t, locale } = useI18n()

/** Vimeo-video komt later. Nu niets tonen, ook geen leeg vlak. */
const CONTENTMARKETING_VIMEO = ''

const PHOTO_TABLE = '/DATA_EVENTSHOOT/SITE_IMAGES/EVENTFOTOS/_RG10419.jpg'
const PHOTO_INTERVIEW = '/DATA_EVENTSHOOT/SITE_IMAGES/EVENTFOTOS/PAS_DenHaag_5_10_26-257.jpg'
const PHOTO_KNOWLEDGE = '/DATA_EVENTSHOOT/SITE_IMAGES/EVENTFOTOS/PAS_DenHaag_5_10_26-145.jpg'
const PHOTO_WORK = '/DATA_EVENTSHOOT/SITE_IMAGES/EVENTFOTOS/_RG10412.jpg'

const isEnglish = computed(() => locale.value.startsWith('en'))

const copy = computed(() =>
  isEnglish.value
    ? {
        h1: 'Content marketing for your event.',
        sub: 'Record one day, then a post every week for a year. We make the content, and we publish it too if you want.',
        ctaMeet: 'Get in touch',
        ctaRates: 'View pricing',
        motto: 'Your event is a goldmine of content.',
        explainTitle: 'No marketer? No problem.',
        explainText:
          'After an event, good content often sits unused, because nobody has time to publish it. We solve that. We record one day at your event and turn it into a year of content: videos, photos and posts.',
        processTitle: 'How it works.',
        steps: [
          {
            n: 1,
            title: 'Record one day',
            text: 'Table conversations or short interviews at your event, about the hot topics of that moment.',
          },
          {
            n: 2,
            title: 'We make the content',
            text: 'Long and short videos, photos and post texts, in your house style.',
          },
          {
            n: 3,
            title: 'You get a posting calendar',
            text: 'You see in advance what will be published when.',
          },
          {
            n: 4,
            title: 'A post every week',
            text: 'Your own marketer publishes the content, or we do it for you.',
          },
        ],
        yieldTitle: 'What it delivers.',
        yields: [
          {
            title: 'Visible every week',
            text: 'Record one day and post 52 times. We record one day at your event. From that we make a year of content: videos, photos and posts. That way you stay visible every week, with real conversations.',
            photo: PHOTO_TABLE,
            alt: 'Recording of a table conversation during an event',
            flip: false,
            blue: false,
          },
          {
            title: 'Real people',
            text: 'Your clients, speakers and colleagues speaking. No AI videos and no stock footage. The images are always genuinely recorded at your event.',
            photo: PHOTO_INTERVIEW,
            alt: 'Interview recording with camera crew at an event',
            flip: true,
            blue: true,
          },
          {
            title: 'Share knowledge',
            text: 'You show what you know. That works better than selling. You use the conversations, videos and photos from your event to share knowledge for a year. That way you stay visible, even after the event is over.',
            photo: PHOTO_KNOWLEDGE,
            alt: 'Panel conversation sharing knowledge at a business event',
            flip: false,
            blue: false,
          },
          {
            title: 'Less work',
            text: 'The planning and post texts are ready. We deliver everything ready to publish, with a posting calendar and post texts. We record on one day, at your event. After that we make the content.',
            photo: PHOTO_WORK,
            alt: 'Table conversation being recorded, with the edit monitor in view',
            flip: true,
            blue: true,
          },
        ],
        whoTitle: 'Who publishes the content?',
        whoCards: [
          {
            title: 'Your own marketer',
            label: 'Zilver',
            text: 'We deliver everything ready to publish, with a posting calendar and post texts.',
            features: [
              'Long and short videos, photos and post texts, in your house style',
              'Posting calendar: you see in advance what will be published when',
              'Your own marketer publishes the content',
            ],
          },
          {
            title: 'We publish',
            label: 'Goud',
            text: 'You do not have to look after it. No marketer? Then it still works.',
            features: [
              'Everything you get with Zilver',
              'We publish the content for you',
              'You do not have to look after it',
            ],
          },
        ],
        whoCta: 'View annual pricing',
        schemaName: 'Content marketing for your event',
        schemaDescription:
          'Record one day at your event, then a post every week for a year. We make the content and publish it too if you want.',
      }
    : {
        h1: 'Contentmarketing voor je event.',
        sub: 'Eén dag opnemen, een jaar lang iedere week een post. Wij maken de content, en plaatsen die ook als je dat wilt.',
        ctaMeet: 'Kennismaken',
        ctaRates: 'Bekijk de tarieven',
        motto: 'Jouw event is een goudmijn aan content.',
        explainTitle: 'Geen marketeer? Geen probleem.',
        explainText:
          'Na een event blijft goede content vaak liggen, omdat niemand tijd heeft om die te plaatsen. Dat lossen wij op. We nemen één dag op bij je event en maken daar een jaar lang content van: video\'s, foto\'s en posts.',
        processTitle: 'Hoe het werkt.',
        steps: [
          {
            n: 1,
            title: 'Eén dag opnemen',
            text: 'Tafelgesprekken of korte interviews op je event, over de hot topics van dat moment.',
          },
          {
            n: 2,
            title: 'Wij maken de content',
            text: 'Lange en korte video\'s, foto\'s en postteksten, in jouw huisstijl.',
          },
          {
            n: 3,
            title: 'Je krijgt een postagenda',
            text: 'Je ziet vooraf wat er wanneer geplaatst wordt.',
          },
          {
            n: 4,
            title: 'Iedere week een post',
            text: 'Je eigen marketeer plaatst de content, of wij doen het voor je.',
          },
        ],
        yieldTitle: 'Wat het oplevert.',
        yields: [
          {
            title: 'Iedere week zichtbaar',
            text: 'Eén dag opnemen en 52 keer posten. Wij nemen één dag op bij je event. Daar maken we een jaar lang content van: video\'s, foto\'s en posts. Zo ben je iedere week zichtbaar, met echte gesprekken.',
            photo: PHOTO_TABLE,
            alt: 'Opname van een tafelgesprek tijdens een event',
            flip: false,
            blue: false,
          },
          {
            title: 'Echte mensen',
            text: 'Je klanten, sprekers en collega\'s aan het woord. Geen AI-video\'s en geen stockbeelden. De beelden zijn altijd echt opgenomen op je event.',
            photo: PHOTO_INTERVIEW,
            alt: 'Interviewopname met cameraploeg tijdens een event',
            flip: true,
            blue: true,
          },
          {
            title: 'Kennis delen',
            text: 'Je laat zien wat je weet. Dat werkt beter dan verkopen. Je gebruikt de gesprekken, video\'s en foto\'s van je event om een jaar lang kennis te delen. Zo blijf je zichtbaar, ook als het event voorbij is.',
            photo: PHOTO_KNOWLEDGE,
            alt: 'Panelgesprek waarin kennis wordt gedeeld tijdens een zakelijk event',
            flip: false,
            blue: false,
          },
          {
            title: 'Minder werk',
            text: 'Planning en postteksten liggen klaar. Wij leveren alles kant-en-klaar, met postagenda en postteksten. De opnames doen we op één dag, op je event. Daarna maken wij de content.',
            photo: PHOTO_WORK,
            alt: 'Tafelgesprek wordt opgenomen, met de montagemonitor in beeld',
            flip: true,
            blue: true,
          },
        ],
        whoTitle: 'Wie plaatst de content?',
        whoCards: [
          {
            title: 'Je eigen marketeer',
            label: 'Zilver',
            text: 'Wij leveren alles kant-en-klaar, met postagenda en postteksten.',
            features: [
              'Lange en korte video\'s, foto\'s en postteksten, in jouw huisstijl',
              'Postagenda: je ziet vooraf wat er wanneer geplaatst wordt',
              'Je eigen marketeer plaatst de content',
            ],
          },
          {
            title: 'Wij plaatsen',
            label: 'Goud',
            text: 'Jij hebt er geen omkijken naar. Geen marketeer? Dan kan het ook.',
            features: [
              'Alles wat je bij Zilver krijgt',
              'Wij plaatsen de content voor je',
              'Jij hebt er geen omkijken naar',
            ],
          },
        ],
        whoCta: 'Bekijk de tarieven per jaar',
        schemaName: 'Contentmarketing voor je event',
        schemaDescription:
          'Eén dag opnemen op je event, een jaar lang iedere week een post. Wij maken de content en plaatsen die ook als je dat wilt.',
      },
)

usePageSeo('contentmarketing', {
  url: 'https://eventshoot.nl/diensten/contentmarketing',
  image: 'https://eventshoot.nl/eventshoot-95.jpg',
})

function applySchema() {
  const existing = document.getElementById('service-schema-contentmarketing')
  existing?.remove()
  const script = document.createElement('script')
  script.id = 'service-schema-contentmarketing'
  script.type = 'application/ld+json'
  script.text = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: isEnglish.value ? 'Content marketing' : 'Contentmarketing',
    name: copy.value.schemaName,
    provider: { '@type': 'LocalBusiness', name: 'Eventshoot.nl' },
    areaServed: isEnglish.value ? 'The Netherlands' : 'Nederland',
    description: copy.value.schemaDescription,
    url: 'https://eventshoot.nl/diensten/contentmarketing',
  })
  document.head.appendChild(script)
}

onMounted(applySchema)
watch(copy, applySchema)

onUnmounted(() => {
  document.getElementById('service-schema-contentmarketing')?.remove()
})
</script>

<template>
  <main>
    <section class="cm-hero">
      <div class="cm-hero__bg">
        <OptimizedImage
          src="/DATA_EVENTSHOOT/SITE_IMAGES/NEW/DSR_SUMMIT_18_6_2026-79.jpg"
          alt="Camera filmt een volle zaal tijdens een zakelijk event"
          preset="hero"
          :priority="true"
        />
        <div class="cm-hero__overlay"></div>
      </div>
      <div class="container cm-hero__content">
        <h1>{{ copy.h1 }}</h1>
        <p>{{ copy.sub }}</p>
        <div class="cm-hero__btns">
          <RouterLink to="/kennismaken" class="btn btn--primary btn--lg">{{ copy.ctaMeet }}</RouterLink>
          <RouterLink to="/tarieven/per-jaar" class="btn btn--outline btn--lg">{{ copy.ctaRates }}</RouterLink>
        </div>
      </div>
    </section>

    <section class="cm-explain section">
      <div class="container">
        <h2 class="cm-explain__title">{{ copy.explainTitle }}</h2>
        <p class="cm-explain__text">{{ copy.explainText }}</p>
        <div v-if="CONTENTMARKETING_VIMEO" class="cm-explain__media">
          <iframe
            :src="CONTENTMARKETING_VIMEO"
            :title="copy.h1"
            allow="autoplay; fullscreen; picture-in-picture"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
      </div>
    </section>

    <section class="process section section--blue">
      <div class="container">
        <SectionHeading :title="copy.processTitle" />
        <div class="process__grid">
          <div v-for="step in copy.steps" :key="step.n" class="process__card">
            <div class="process__num">{{ step.n }}</div>
            <h3 class="process__title">{{ step.title }}</h3>
            <p class="process__text">{{ step.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="motto-bar">
      <div class="container motto-bar__inner">
        <p class="motto-bar__text">{{ copy.motto }}</p>
      </div>
    </section>

    <section class="cm-yield-head section">
      <div class="container">
        <SectionHeading :title="copy.yieldTitle" />
      </div>
    </section>

    <section
      v-for="item in copy.yields"
      :key="item.title"
      class="cm-yield section"
      :class="{ 'section--blue': item.blue }"
    >
      <div class="container cm-yield__row" :class="{ 'cm-yield__row--flip': item.flip }">
        <div class="cm-yield__copy">
          <h2>{{ item.title }}</h2>
          <p>{{ item.text }}</p>
        </div>
        <div class="cm-yield__photo">
          <OptimizedImage :src="item.photo" :alt="item.alt" preset="content" />
        </div>
      </div>
    </section>

    <section class="cm-who">
      <div class="container">
        <h2 class="cm-who__title">{{ copy.whoTitle }}</h2>
        <div class="cm-who__grid">
          <article v-for="card in copy.whoCards" :key="card.title" class="cm-who__card">
            <p class="cm-who__label">{{ card.label }}</p>
            <h3>{{ card.title }}</h3>
            <p>{{ card.text }}</p>
            <ul class="cm-who__list">
              <li v-for="feature in card.features" :key="feature">
                <span class="cm-who__check">✓</span>
                <span>{{ feature }}</span>
              </li>
            </ul>
          </article>
        </div>
        <div class="cm-who__cta">
          <RouterLink to="/tarieven/per-jaar" class="btn btn--primary btn--lg">{{ copy.whoCta }}</RouterLink>
        </div>
      </div>
    </section>

    <ClientLogoCarousel :label="t('ev.trust')" />

    <UspGrid />

    <FaqBlock page="contentmarketing" />

    <section class="reviews">
      <div class="container">
        <SectionHeading :title="t('ev.reviewsTitle')" />
        <ReviewsEmbed />
      </div>
    </section>
  </main>
</template>

<style scoped>
.cm-hero {
  position: relative;
  aspect-ratio: 16/9;
  min-height: 420px;
  display: flex;
  align-items: center;
}

.cm-hero__bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.cm-hero__bg :deep(picture) {
  display: block;
  width: 100%;
  height: 100%;
}

.cm-hero__bg :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 50%;
}

.cm-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgba(0,0,0,0.80) 0%, rgba(0,0,0,0.25) 100%);
}

.cm-hero__content {
  position: relative;
  z-index: 1;
  padding-top: 8rem;
  padding-bottom: 4rem;
  max-width: 680px;
}

.cm-hero__content h1 {
  font-size: clamp(1.75rem, 3.5vw, 3rem);
  font-weight: 800;
  margin-bottom: 1.25rem;
  line-height: 1.15;
}

.cm-hero__content p {
  font-size: 1.05rem;
  color: rgba(255,255,255,0.82);
  margin-bottom: 2rem;
  line-height: 1.75;
}

.cm-hero__btns {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.motto-bar {
  background: rgba(255, 140, 0, 0.42);
  padding: 3rem 0;
}

.motto-bar__inner {
  text-align: center;
}

.motto-bar__text {
  font-size: clamp(1.4rem, 3vw, 2.25rem);
  font-weight: 800;
  color: #fff;
  font-style: italic;
}

.cm-explain {
  padding: 5rem 0;
}

.cm-explain__title {
  font-size: clamp(1.4rem, 2.5vw, 2rem);
  font-weight: 800;
  text-align: center;
  margin-bottom: 1.25rem;
}

.cm-explain__text {
  font-size: 1.05rem;
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.75;
  text-align: center;
  max-width: 42rem;
  margin: 0 auto;
}

.cm-explain__media {
  position: relative;
  width: 85%;
  margin: 2.5rem auto 0;
  aspect-ratio: 16/9;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.35);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}

.cm-explain__media iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: none;
}

.process__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
  margin-top: 2rem;
}

.process__card {
  background: rgba(0, 0, 0, 0.35);
  border-radius: 12px;
  padding: 1.75rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: background var(--transition);
}

.process__card:hover {
  background: rgba(0, 0, 0, 0.50);
}

.process__num {
  width: 36px;
  height: 36px;
  background: var(--color-accent);
  color: #0f0f0f;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.95rem;
  flex-shrink: 0;
}

.process__title {
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
}

.process__text {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.7;
}

.cm-yield-head {
  padding: 4.5rem 0 1rem;
}

.cm-yield__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5rem;
  align-items: center;
}

.cm-yield__row--flip .cm-yield__photo {
  order: -1;
}

.cm-yield__copy h2 {
  font-size: clamp(1.4rem, 2.5vw, 2rem);
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 1.5rem;
}

.cm-yield__copy p {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.85;
}

.cm-yield__photo :deep(picture),
.cm-yield__photo :deep(img) {
  display: block;
  width: 100%;
  border-radius: 16px;
  object-fit: cover;
  aspect-ratio: 16/9;
}

.cm-who {
  background: rgba(255, 140, 0, 0.42);
  padding: 5rem 0;
}

.cm-who__title {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 800;
  color: #fff;
  text-align: center;
  margin: 0 0 2.5rem;
  line-height: 1.15;
}

.cm-who__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.cm-who__card {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 2rem 1.75rem;
}

.cm-who__label {
  color: var(--color-accent);
  font-weight: 800;
  font-size: 0.85rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.cm-who__card h3 {
  font-size: 1.5rem;
  font-weight: 800;
  margin-bottom: 0.85rem;
  color: #fff;
}

.cm-who__card > p:not(.cm-who__label) {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.7;
  margin-bottom: 1.25rem;
}

.cm-who__list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.cm-who__list li {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.55;
}

.cm-who__check {
  color: var(--color-accent);
  font-weight: 700;
  flex-shrink: 0;
}

.cm-who__cta {
  display: flex;
  justify-content: center;
  margin-top: 2.5rem;
}

.reviews {
  padding: 4rem 0;
}

@media (max-width: 900px) {
  .process__grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .cm-yield__row {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .cm-yield__row--flip .cm-yield__photo {
    order: 0;
  }
}

@media (max-width: 768px) {
  .cm-hero { aspect-ratio: unset; width: 100%; }

  .cm-hero__bg :deep(img) {
    object-position: 75% 50%;
  }

  .process__grid,
  .cm-who__grid {
    grid-template-columns: 1fr;
  }
}
</style>
