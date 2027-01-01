<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import {
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  LightBulbIcon,
  ClipboardDocumentCheckIcon,
} from '@heroicons/vue/24/outline'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ClientLogoCarousel from '@/components/ClientLogoCarousel.vue'
import SectionHeading from '@/components/SectionHeading.vue'
import UspGrid from '@/components/UspGrid.vue'
import FaqBlock from '@/components/FaqBlock.vue'
import OptimizedImage from '@/components/OptimizedImage.vue'
import { usePageSeo } from '@/composables/usePageSeo'
import ReviewsEmbed from '@/components/ReviewsEmbed.vue'

const { t } = useI18n()

/** Vimeo-video komt later. Nu niets tonen, ook geen leeg vlak. */
const CONTENTMARKETING_VIMEO = ''

usePageSeo('contentmarketing', {
  url: 'https://eventshoot.nl/diensten/contentmarketing',
  image: 'https://eventshoot.nl/eventshoot-95.jpg',
  fixedLocale: 'nl',
})

onMounted(() => {
  const existing = document.getElementById('service-schema-contentmarketing')
  if (existing) return
  const script = document.createElement('script')
  script.id = 'service-schema-contentmarketing'
  script.type = 'application/ld+json'
  script.text = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Contentmarketing',
    name: 'Contentmarketing voor je event',
    provider: { '@type': 'LocalBusiness', name: 'Eventshoot.nl' },
    areaServed: 'Nederland',
    description:
      'Eén dag opnemen op je event, een jaar lang iedere week een post. Wij maken de content en plaatsen die ook als je dat wilt.',
    url: 'https://eventshoot.nl/diensten/contentmarketing',
  })
  document.head.appendChild(script)
})

onUnmounted(() => {
  document.getElementById('service-schema-contentmarketing')?.remove()
})

const steps = [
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
]

const yieldItems = computed(() => [
  {
    icon: CalendarDaysIcon,
    title: 'Iedere week zichtbaar',
    text: 'Eén dag opnemen en 52 keer posten.',
  },
  {
    icon: ChatBubbleLeftRightIcon,
    title: 'Echte mensen',
    text: 'Je klanten, sprekers en collega\'s aan het woord. Geen AI-video\'s en geen stockbeelden.',
  },
  {
    icon: LightBulbIcon,
    title: 'Kennis delen',
    text: 'Je laat zien wat je weet. Dat werkt beter dan verkopen.',
  },
  {
    icon: ClipboardDocumentCheckIcon,
    title: 'Minder werk',
    text: 'Planning en postteksten liggen klaar.',
  },
])
</script>

<template>
  <main>
    <!-- 1. Hero -->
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
        <h1>Contentmarketing voor je event.</h1>
        <p>Eén dag opnemen, een jaar lang iedere week een post. Wij maken de content, en plaatsen die ook als je dat wilt.</p>
        <div class="cm-hero__btns">
          <RouterLink to="/kennismaken" class="btn btn--primary btn--lg">Kennismaken</RouterLink>
          <RouterLink to="/tarieven/per-jaar" class="btn btn--outline btn--lg">Bekijk de tarieven</RouterLink>
        </div>
      </div>
    </section>

    <!-- 2. Mottostrook -->
    <section class="motto-bar">
      <div class="container motto-bar__inner">
        <p class="motto-bar__text">Jouw event is een goudmijn aan content.</p>
      </div>
    </section>

    <!-- 3. Uitleg -->
    <section class="cm-explain section">
      <div class="container">
        <h2 class="cm-explain__title">Geen marketeer? Geen probleem.</h2>
        <p class="cm-explain__text">Na een event blijft goede content vaak liggen, omdat niemand tijd heeft om die te plaatsen. Dat lossen wij op. We nemen één dag op bij je event en maken daar een jaar lang content van: video's, foto's en posts.</p>
        <div v-if="CONTENTMARKETING_VIMEO" class="cm-explain__media">
          <iframe
            :src="CONTENTMARKETING_VIMEO"
            title="Contentmarketing voor je event"
            allow="autoplay; fullscreen; picture-in-picture"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
      </div>
    </section>

    <!-- 4. Hoe het werkt -->
    <section class="process section section--blue">
      <div class="container">
        <SectionHeading title="Hoe het werkt." />
        <div class="process__grid">
          <div v-for="step in steps" :key="step.n" class="process__card">
            <div class="process__num">{{ step.n }}</div>
            <h3 class="process__title">{{ step.title }}</h3>
            <p class="process__text">{{ step.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. Wat het oplevert -->
    <section class="cm-yield section">
      <div class="container">
        <SectionHeading title="Wat het oplevert." />
        <div class="cm-yield__grid">
          <article v-for="item in yieldItems" :key="item.title" class="cm-yield__card">
            <component :is="item.icon" class="cm-yield__icon" aria-hidden="true" />
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- 6. Wie plaatst de content? -->
    <section class="cm-who">
      <div class="container">
        <h2 class="cm-who__title">Wie plaatst de content?</h2>
        <div class="cm-who__grid">
          <article class="cm-who__card">
            <h3>Je eigen marketeer</h3>
            <p>Wij leveren alles kant-en-klaar, met postagenda en postteksten. Dit is Zilver.</p>
          </article>
          <article class="cm-who__card">
            <h3>Wij plaatsen</h3>
            <p>Jij hebt er geen omkijken naar. Dit is Goud.</p>
          </article>
        </div>
        <div class="cm-who__cta">
          <RouterLink to="/tarieven/per-jaar" class="btn btn--primary btn--lg">Bekijk de tarieven per jaar</RouterLink>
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

.cm-yield {
  padding: 5rem 0;
}

.cm-yield__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.25rem;
  margin-top: 0.5rem;
}

.cm-yield__card {
  background: rgba(0, 0, 0, 0.35);
  border-radius: 12px;
  padding: 1.75rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  transition: background var(--transition);
}

.cm-yield__card:hover {
  background: rgba(0, 0, 0, 0.50);
}

.cm-yield__icon {
  width: 28px;
  height: 28px;
  color: #fff;
  stroke-width: 1.5;
  flex-shrink: 0;
}

.cm-yield__card h3 {
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1.3;
}

.cm-yield__card p {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.7;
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
  background: rgba(0, 0, 0, 0.35);
  border-radius: 12px;
  padding: 2rem 1.75rem;
}

.cm-who__card h3 {
  font-size: 1.5rem;
  font-weight: 800;
  margin-bottom: 1rem;
  color: var(--color-accent);
}

.cm-who__card p {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.7;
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
  .process__grid,
  .cm-yield__grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .cm-hero { aspect-ratio: unset; width: 100%; }

  .cm-hero__bg :deep(img) {
    object-position: 75% 50%;
  }

  .process__grid,
  .cm-yield__grid,
  .cm-who__grid {
    grid-template-columns: 1fr;
  }
}
</style>
