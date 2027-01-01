<script setup lang="ts">
import { computed } from 'vue'
import ClientLogoCarousel from '@/components/ClientLogoCarousel.vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PricingCard from '@/components/PricingCard.vue'
import UspGrid from '@/components/UspGrid.vue'
import FaqBlock from '@/components/FaqBlock.vue'
import OptimizedImage from '@/components/OptimizedImage.vue'
import { usePageSeo } from '@/composables/usePageSeo'
import { SHOW_PRICE_PDF_DOWNLOADS, VODCAST_ONEPAGER_EN, VODCAST_ONEPAGER_NL, vodcastPath } from '@/data/vodcastPage'

const { t, locale } = useI18n()

const isEnglish = computed(() => locale.value.startsWith('en'))

const onepagerPdf = computed(() =>
  isEnglish.value
    ? '/DATA_EVENTSHOOT/FILES/Eventpackages_pricing_2026_EN.pdf?v=5'
    : '/DATA_EVENTSHOOT/FILES/Eventpakketten_prijzen_2026_NL.pdf?v=5',
)

const onepagerDownloadName = computed(() =>
  isEnglish.value
    ? 'Eventpackages_pricing_2026_EN.pdf'
    : 'Eventpakketten_prijzen_2026_NL.pdf',
)

const vodcastPdf = computed(() =>
  isEnglish.value ? VODCAST_ONEPAGER_EN : VODCAST_ONEPAGER_NL,
)

const vodcastDownloadName = computed(() =>
  isEnglish.value
    ? 'Event_Vodcast_Recording_Pricing_EN.pdf'
    : 'Event_Vodcast_Recording_Prijzen_NL.pdf',
)

usePageSeo('tarieven', { url: 'https://eventshoot.nl/tarieven' })

const packages = computed(() => {
  if (!isEnglish.value) {
    return [
      {
        name: 'Highlight',
        price: '€975',
        description: t('pkg.highlightDesc'),
        features: [
          '4 uur aanwezig, 1 crew.',
          '50 tot 100 impressiefoto\'s.',
          '1x korte aftermovie.',
          'Foto\'s en aftermovie binnen 48 uur op werkdagen.',
        ],
        image: '/DATA_EVENTSHOOT/SITE_IMAGES/PRIJZEN/PHOTO.png',
        highlighted: false,
      },
      {
        name: 'Headline',
        price: '€2.825',
        description: t('pkg.headlineDesc'),
        features: [
          '8 uur aanwezig, 2 crew.',
          '100 tot 150 impressiefoto\'s.',
          '2x aftermovies (één korte en één wat langere).',
          'Circa 20x video-interviews.',
          'Foto\'s en aftermovies binnen 48 uur op werkdagen, interviews binnen 5 werkdagen.',
        ],
        image: '/DATA_EVENTSHOOT/SITE_IMAGES/PRIJZEN/VIDEO.png',
        highlighted: true,
      },
      {
        name: 'Heroes',
        price: '€3.950',
        description: t('pkg.heroesDesc'),
        features: [
          '10 uur aanwezig, 3 crew.',
          '150 tot 200 impressiefoto\'s.',
          '2x aftermovies (één korte en één wat langere).',
          'Circa 30x video-interviews.',
          'Foto\'s en aftermovies binnen 48 uur op werkdagen, interviews binnen 5 werkdagen.',
        ],
        image: '/DATA_EVENTSHOOT/SITE_IMAGES/PRIJZEN/INTERVIEWS.png',
        highlighted: false,
      },
    ]
  }

  return [
    {
      name: 'Highlight',
      price: '€975',
      description: t('pkg.highlightDesc'),
      features: [
        '4 hours present, 1 crew.',
        '50 to 100 impression photos.',
        '1x short aftermovie.',
        'Photos and aftermovie within 48 hours on working days.',
      ],
      image: '/DATA_EVENTSHOOT/SITE_IMAGES/PRIJZEN/PHOTO.png',
      highlighted: false,
    },
    {
      name: 'Headline',
      price: '€2.825',
      description: t('pkg.headlineDesc'),
      features: [
        '8 hours present, 2 crew.',
        '100 to 150 impression photos.',
        '2x aftermovies (one short and one a bit longer).',
        'About 20x video interviews.',
        'Photos and aftermovies within 48 hours on working days, interviews within 5 working days.',
      ],
      image: '/DATA_EVENTSHOOT/SITE_IMAGES/PRIJZEN/VIDEO.png',
      highlighted: true,
    },
    {
      name: 'Heroes',
      price: '€3.950',
      description: t('pkg.heroesDesc'),
      features: [
        '10 hours present, 3 crew.',
        '150 to 200 impression photos.',
        '2x aftermovies (one short and one a bit longer).',
        'About 30x video interviews.',
        'Photos and aftermovies within 48 hours on working days, interviews within 5 working days.',
      ],
      image: '/DATA_EVENTSHOOT/SITE_IMAGES/PRIJZEN/INTERVIEWS.png',
      highlighted: false,
    },
  ]
})

const vodcastPriceLines = computed(() =>
  [
    { text: t('tarieven.vodcastPriceLine1'), amount: t('tarieven.vodcastPriceAmount1') },
    { text: t('tarieven.vodcastPriceLine2'), amount: t('tarieven.vodcastPriceAmount2') },
    { text: t('tarieven.vodcastPriceLine3'), amount: t('tarieven.vodcastPriceAmount3') },
    { text: t('tarieven.vodcastPriceLine4'), amount: '' },
  ].filter(line => line.text),
)

</script>

<template>
  <main>
    <!-- Hero -->
    <section class="tarieven-hero">
      <div class="tarieven-hero__bg">
        <OptimizedImage src="/eventshoot-84.jpg" alt="Eventfotografie tarieven Eventshoot.nl" preset="hero" :priority="true" />
        <div class="tarieven-hero__overlay"></div>
      </div>
      <div class="container tarieven-hero__content">
        <h1>{{ t('tarieven.h1') }}</h1>
        <p>{{ t('tarieven.sub') }}</p>
        <RouterLink to="/kennismaken" class="btn btn--primary btn--lg">{{ t('tarieven.cta') }}</RouterLink>
      </div>
    </section>

    <!-- Pakketten -->
    <section id="event" class="pricing section">
      <div class="container">
        <div class="pricing-grid">
          <PricingCard
            v-for="pkg in packages"
            :key="pkg.name"
            v-bind="pkg"
          />
        </div>
        <p class="package-note">{{ t('tarieven.packageNote') }}</p>
        <div v-if="SHOW_PRICE_PDF_DOWNLOADS" class="download-cta">
          <p class="download-cta__sub">{{ t('tarieven.downloadText') }}</p>
          <a
            :href="onepagerPdf"
            :download="onepagerDownloadName"
            class="btn btn--primary"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16" style="flex-shrink:0">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {{ t('tarieven.downloadBtn') }}
          </a>
        </div>
      </div>
    </section>

    <!-- Motto strook -->
    <section class="motto-bar">
      <div class="container motto-bar__inner">
        <p class="motto-bar__text">{{ t('tarieven.motto') }}</p>
      </div>
    </section>

    <!-- Event Vodcast Recording -->
    <section class="vodcast section section--dark">
      <div class="container vodcast__grid">

        <!-- Links: inleiding -->
        <div class="vodcast__left">
          <h2 class="vodcast__title">{{ t('tarieven.vodcastTitle') }}</h2>
          <p class="vodcast__intro">{{ t('tarieven.vodcastIntro') }}</p>
          <h3 class="vodcast__why-title">{{ t('tarieven.vodcastWhyTitle') }}</h3>
          <ul class="vodcast__why-list">
            <li>{{ t('tarieven.vodcastWhy1') }}</li>
            <li>{{ t('tarieven.vodcastWhy2') }}</li>
            <li>{{ t('tarieven.vodcastWhy3') }}</li>
            <li>{{ t('tarieven.vodcastWhy4') }}</li>
          </ul>
        </div>

        <!-- Rechts: pakket + prijs + CTA -->
        <div class="vodcast__right">
          <div class="vodcast__card">
            <p class="vodcast__card-eyebrow">{{ t('tarieven.vodcastWhatTitle') }}</p>
            <ul class="vodcast__list">
              <li>{{ t('tarieven.vodcastFeature1') }}</li>
              <li>{{ t('tarieven.vodcastFeature2') }}</li>
              <li>{{ t('tarieven.vodcastFeature3') }}</li>
              <li>{{ t('tarieven.vodcastFeature4') }}</li>
            </ul>
            <div class="vodcast__meta-rows">
              <div
                v-for="line in vodcastPriceLines"
                :key="line.text"
                class="vodcast__price-row"
              >
                <span>{{ line.text }}</span>
                <span v-if="line.amount">{{ line.amount }}</span>
              </div>
            </div>
            <div class="vodcast__price-block">
              <p class="vodcast__price">{{ t('tarieven.vodcastPrice') }} <span>{{ t('tarieven.vodcastPricePer') }}</span></p>
              <p class="vodcast__sub">{{ t('tarieven.vodcastSub') }}</p>
            </div>
            <RouterLink :to="vodcastPath(locale)" class="btn btn--primary btn--full">{{ t('tarieven.vodcastMore') }}</RouterLink>
            <RouterLink to="/kennismaken" class="btn btn--outline btn--full">{{ t('tarieven.vodcastCta') }}</RouterLink>
            <a
              v-if="SHOW_PRICE_PDF_DOWNLOADS"
              :href="vodcastPdf"
              :download="vodcastDownloadName"
              class="vodcast__download"
            >
              {{ t('tarieven.vodcastDownload') }}
            </a>
          </div>
        </div>

      </div>
    </section>

    <UspGrid />

    <FaqBlock page="tarieven" />

    <ClientLogoCarousel :label="t('tarieven.trust')" />
  </main>
</template>

<style scoped>
.tarieven-hero {
  position: relative;
  aspect-ratio: 16/9;
  min-height: 420px;
  display: flex;
  align-items: center;
}

.tarieven-hero__bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.tarieven-hero__bg :deep(picture) {
  display: block;
  width: 100%;
  height: 100%;
}

.tarieven-hero__bg :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tarieven-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.25) 100%);
}

.tarieven-hero__content {
  position: relative;
  z-index: 1;
  padding-top: 8rem;
  padding-bottom: 4rem;
  max-width: 680px;
}

.tarieven-hero__content h1 {
  font-size: clamp(1.75rem, 3.5vw, 3rem);
  font-weight: 800;
  margin-bottom: 1.25rem;
  line-height: 1.15;
}

.tarieven-hero__content p {
  font-size: 1.05rem;
  color: rgba(255,255,255,0.82);
  margin-bottom: 2rem;
  line-height: 1.75;
}

.choice__title {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 800;
  color: #fff;
  text-align: center;
  margin: 0 0 2.5rem;
  line-height: 1.15;
}

.choice-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  align-items: stretch;
}

.choice-card {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  text-align: center;
}

.choice-card__media {
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  flex-shrink: 0;
  background: #000814;
}

.choice-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
}

.choice-card--event .choice-card__media img {
  object-position: center 10%;
}

.choice-card--year .choice-card__media img {
  object-position: center 6%;
}

.choice-card__body {
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  justify-items: center;
  align-items: start;
  flex: 1;
  padding: 1.75rem 1.75rem 2rem;
  gap: 0.85rem;
}

.choice-card__title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
  margin: 0;
  line-height: 1.25;
  min-height: 1.25em;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.choice-card__text {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.7;
  margin: 0;
  max-width: 28rem;
  align-self: stretch;
}

.choice-card__price-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 0.15rem;
  min-height: 3.15em;
}

.choice-card__price {
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--color-accent);
  margin: 0;
  line-height: 1.3;
}

.choice-card__price-note {
  font-size: 0.85rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  line-height: 1.3;
  min-height: 1.3em;
}

.choice-card__price-note--spacer {
  visibility: hidden;
}

.choice-card .btn {
  margin-top: 0;
  white-space: normal;
  text-align: center;
}

.choice__note {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.65);
  text-align: center;
  margin: 2rem 0 0;
}

.pricing,
.jaar,
.pricing__title {
  scroll-margin-top: 8.5rem;
}

.pricing__title {
  margin-bottom: 2.5rem;
}

.jaar__title {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 800;
  color: #fff;
  margin: 0 0 2.5rem;
  text-align: center;
  line-height: 1.15;
}

.jaar__note {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.65);
  text-align: center;
  margin: 0 0 0.5rem;
}

.pricing-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  align-items: stretch;
  margin: 3rem 0 2rem;
}

.pricing-grid--after-title {
  margin-top: 0;
}

.pricing-grid--year {
  grid-template-columns: repeat(2, 1fr);
}

.download-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1rem;
  padding-top: 1rem;
  padding-bottom: 1rem;
}

.download-cta__sub,
.package-note {
  font-size: 0.9rem;
  color: rgba(255,255,255,0.65);
  margin: 0;
}

.package-note {
  text-align: center;
  padding-top: 1rem;
  padding-bottom: 1rem;
}

.download-cta .btn {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  white-space: nowrap;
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

.vodcast {
}

.vodcast__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5rem;
  align-items: start;
}

.vodcast__title {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 800;
  color: #fff;
  margin: 0 0 1.5rem;
  line-height: 1.15;
}

.vodcast__intro {
  font-size: 0.95rem;
  color: rgba(255,255,255,0.75);
  line-height: 1.8;
  margin-bottom: 1rem;
}

.vodcast__why-title {
  font-size: 1rem;
  font-weight: 700;
  color: #fff;
  margin: 1.75rem 0 0.75rem;
}

.vodcast__why-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.vodcast__why-list li {
  font-size: 0.9rem;
  color: rgba(255,255,255,0.75);
  padding-left: 1.5rem;
  position: relative;
  line-height: 1.5;
}

.vodcast__why-list li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: var(--color-blue);
  font-weight: 700;
}

.vodcast__card {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.vodcast__card-eyebrow {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.4);
  margin: 0;
}

.vodcast__list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin: 0;
}

.vodcast__list li {
  font-size: 0.9rem;
  color: rgba(255,255,255,0.85);
  padding-left: 1.5rem;
  position: relative;
  line-height: 1.5;
}

.vodcast__list li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: var(--color-accent);
  font-weight: 700;
}

.vodcast__meta-rows {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-top: 1px solid rgba(255,255,255,0.1);
  padding-top: 1.25rem;
}

.vodcast__price-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.9rem;
  color: rgba(255,255,255,0.75);
}

.vodcast__price-row span:last-child {
  color: rgba(255,255,255,0.9);
  font-weight: 600;
  white-space: nowrap;
}

.vodcast__price-block {
  border-top: 1px solid rgba(255,255,255,0.1);
  padding-top: 1.25rem;
}

.vodcast__price {
  font-size: 2.75rem;
  font-weight: 900;
  color: var(--color-accent);
  line-height: 1;
  margin: 0 0 0.25rem;
}

.vodcast__price span {
  font-size: 1rem;
  font-weight: 400;
  color: rgba(255,255,255,0.55);
}

.vodcast__sub {
  font-size: 0.85rem;
  color: rgba(255,255,255,0.45);
  margin: 0;
}

.vodcast__download {
  font-size: 0.85rem;
  color: rgba(255,255,255,0.55);
  text-align: center;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.vodcast__download:hover {
  color: #fff;
}

.btn--outline.btn--full {
  margin-top: 0.75rem;
}

.btn--full {
  width: 100%;
  text-align: center;
  justify-content: center;
}

@media (max-width: 768px) {
  .tarieven-hero { aspect-ratio: unset; width: 100%; }
}

@media (max-width: 900px) {
  .choice-grid {
    grid-template-columns: 1fr;
    max-width: 460px;
    margin: 0 auto;
  }

  .pricing-grid,
  .pricing-grid--year {
    grid-template-columns: 1fr;
    max-width: 460px;
    margin: 0 auto;
  }

  .vodcast__grid {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }
}
</style>
