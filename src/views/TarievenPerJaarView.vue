<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PricingCard from '@/components/PricingCard.vue'
import OptimizedImage from '@/components/OptimizedImage.vue'
import FaqBlock from '@/components/FaqBlock.vue'
import { useSeo } from '@/composables/useSeo'

const { locale } = useI18n()

const isEnglish = computed(() => locale.value.startsWith('en'))

const copy = computed(() =>
  isEnglish.value
    ? {
        seoTitle: 'Visible every week for a year | Eventshoot.nl',
        seoDescription:
          'Record one day and post 52 times. We record one day at your event. From that we make a year of content, videos, photos and posts.',
        h1: 'Visible every week for a year.',
        sub: 'Record one day and post 52 times.',
        cta: 'Get in touch without obligation',
        explainTitle: 'What is the Contentgoudmijn?',
        explainText:
          'We record one day at your event. From that we make a year of content, videos, photos and posts. That way you are visible every week, with real conversations.',
        vodcastTitle: 'Contentgoudmijn Vodcast',
        heroesTitle: 'Contentgoudmijn Heroes',
        silver: 'Zilver',
        gold: 'Goud',
        perMonth: 'average per month',
        ownMarketer: 'Own marketer',
        wePublish: 'We publish',
        recommended: 'Recommended',
        vodcastSilver: [
          '1x behind the scenes video',
          'About 8x long videos',
          'About 30x short videos',
          '50 to 100 impression photos',
          'Audio also suitable for Spotify and Apple Podcasts',
          'Social media posting calendar',
          'Photo and video post texts',
        ],
        vodcastGold: [
          'Everything from Zilver, plus:',
          'About 5x knowledge articles',
          '1x whitepaper',
          'Publish short videos',
          'Publish long videos',
        ],
        heroesSilver: [
          '2x aftermovies (one short and one a bit longer)',
          'About 30x video interviews',
          '150 to 200 impression photos',
          'About 10x quotes on photo',
          'Social media posting calendar',
          'Photo and video post texts',
        ],
        heroesGold: [
          'Everything from Zilver, plus:',
          'Publish aftermovies and video interviews',
          'Publish photo and quote posts',
        ],
        note: 'Quantities with about depend on the actual recordings. Annual contract. Recording day: 50% in advance, 50% after the recording. The rest per month. Excluding VAT, travel hours and travel costs.',
        download: 'Download the complete offer (PDF)',
      }
    : {
        seoTitle: 'Een jaar lang wekelijks zichtbaar | Eventshoot.nl',
        seoDescription:
          'Eén dag opnemen en 52 keer posten. Wij nemen één dag op bij je event. Daar maken we een jaar lang content van, video\'s, foto\'s en posts.',
        h1: 'Een jaar lang wekelijks zichtbaar.',
        sub: 'Eén dag opnemen en 52 keer posten.',
        cta: 'Vrijblijvend kennismaken',
        explainTitle: 'Wat is de Contentgoudmijn?',
        explainText:
          'Wij nemen één dag op bij je event. Daar maken we een jaar lang content van, video\'s, foto\'s en posts. Zo ben je iedere week zichtbaar, met echte gesprekken.',
        vodcastTitle: 'Contentgoudmijn Vodcast',
        heroesTitle: 'Contentgoudmijn Heroes',
        silver: 'Zilver',
        gold: 'Goud',
        perMonth: 'gemiddeld per maand',
        ownMarketer: 'Eigen marketeer',
        wePublish: 'Wij plaatsen',
        recommended: 'Aanrader',
        vodcastSilver: [
          '1x behind the scenes video',
          'Circa 8x lange video\'s',
          'Circa 30x korte video\'s',
          '50 tot 100 impressiefoto\'s',
          'Audio ook geschikt voor Spotify en Apple Podcasts',
          'Social media postagenda',
          'Foto- en videopostteksten',
        ],
        vodcastGold: [
          'Alles van Zilver, plus:',
          'Circa 5x kennisartikelen',
          '1x whitepaper',
          'Korte video\'s plaatsen',
          'Lange video\'s plaatsen',
        ],
        heroesSilver: [
          '2x aftermovies (één korte en één wat langere)',
          'Circa 30x video-interviews',
          '150 tot 200 impressiefoto\'s',
          'Circa 10x quotes op foto',
          'Social media postagenda',
          'Foto- en videopostteksten',
        ],
        heroesGold: [
          'Alles van Zilver, plus:',
          'Aftermovies en video-interviews plaatsen',
          'Foto- en quoteposts plaatsen',
        ],
        note: 'Aantallen met circa zijn afhankelijk van de werkelijke opnames. Jaarcontract. Opnamedag: 50% vooraf, 50% na de opname. De rest per maand. Exclusief btw, reisuren en reiskosten.',
        download: 'Download het complete aanbod (PDF)',
      },
)

watch(
  copy,
  (c) => {
    useSeo({
      title: c.seoTitle,
      description: c.seoDescription,
      url: 'https://eventshoot.nl/tarieven/per-jaar',
      locale: isEnglish.value ? 'en' : 'nl',
    })
  },
  { immediate: true },
)

const yearPdf = '/DATA_EVENTSHOOT/FILES/Contentgoudmijn_compleet.pdf?v=2'
const yearDownloadName = 'Contentgoudmijn_compleet.pdf'

const vodcastPackages = computed(() => [
  {
    name: copy.value.silver,
    price: '€ 525',
    description: copy.value.perMonth,
    label: copy.value.ownMarketer,
    features: copy.value.vodcastSilver,
    image: '/DATA_EVENTSHOOT/SITE_IMAGES/NEW/_RG10450.jpg',
    imagePosition: '60% 50%',
    highlighted: false,
  },
  {
    name: copy.value.gold,
    price: '€ 785',
    description: copy.value.perMonth,
    label: copy.value.wePublish,
    features: copy.value.vodcastGold,
    image: '/DATA_EVENTSHOOT/SITE_IMAGES/EVENTFOTOS/_RG10419.jpg',
    imagePosition: '50% 42%',
    highlighted: true,
    badge: copy.value.recommended,
  },
])

const heroesPackages = computed(() => [
  {
    name: copy.value.silver,
    price: '€ 555',
    description: copy.value.perMonth,
    label: copy.value.ownMarketer,
    features: copy.value.heroesSilver,
    image: '/images/tarieven/contentgoudmijn-heroes.jpg',
    imagePosition: '30% 50%',
    highlighted: false,
  },
  {
    name: copy.value.gold,
    price: '€ 695',
    description: copy.value.perMonth,
    label: copy.value.wePublish,
    features: copy.value.heroesGold,
    image: '/DATA_EVENTSHOOT/SITE_IMAGES/NEW/PAS_DenHaag_5_10_26-216.jpg',
    imagePosition: '80% 50%',
    highlighted: true,
    badge: copy.value.recommended,
  },
])
</script>

<template>
  <main>
    <section class="tarieven-hero">
      <div class="tarieven-hero__bg">
        <OptimizedImage
          src="/DATA_EVENTSHOOT/SITE_IMAGES/NEW/_RG10413.jpg"
          alt="Vodcastopname op locatie, met de technicus achter de regie"
          preset="hero"
          :priority="true"
        />
        <div class="tarieven-hero__overlay"></div>
      </div>
      <div class="container tarieven-hero__content">
        <h1>{{ copy.h1 }}</h1>
        <p>{{ copy.sub }}</p>
        <RouterLink to="/kennismaken" class="btn btn--primary btn--lg">{{ copy.cta }}</RouterLink>
      </div>
    </section>

    <section class="explain section">
      <div class="container">
        <h2 class="strip__title">{{ copy.explainTitle }}</h2>
        <p class="explain__text">{{ copy.explainText }}</p>
      </div>
    </section>

    <section class="packages section section--blue">
      <div class="container">
        <h2 class="strip__title">{{ copy.vodcastTitle }}</h2>
        <div class="pricing-grid pricing-grid--year">
          <PricingCard
            v-for="pkg in vodcastPackages"
            :key="pkg.name"
            v-bind="pkg"
          />
        </div>
      </div>
    </section>

    <section class="packages section">
      <div class="container">
        <h2 class="strip__title">{{ copy.heroesTitle }}</h2>
        <div class="pricing-grid pricing-grid--year">
          <PricingCard
            v-for="pkg in heroesPackages"
            :key="pkg.name"
            v-bind="pkg"
          />
        </div>
      </div>
    </section>

    <section class="closing section closing--orange">
      <div class="container">
        <p class="closing__note">{{ copy.note }}</p>
        <div class="download-cta">
          <a
            :href="yearPdf"
            :download="yearDownloadName"
            class="btn btn--primary"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16" style="flex-shrink:0">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {{ copy.download }}
          </a>
        </div>
      </div>
    </section>

    <FaqBlock page="tarieven-per-jaar" />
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
  object-position: 50% 60%;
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

.strip__title {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
  font-weight: 800;
  color: #fff;
  text-align: center;
  margin: 0 0 2.5rem;
  line-height: 1.15;
}

.explain__text {
  font-size: 1.05rem;
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.75;
  text-align: center;
  max-width: 42rem;
  margin: 0 auto;
}

.pricing-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  align-items: stretch;
  margin: 0 0 2rem;
}

.closing--orange {
  background: rgba(255, 140, 0, 0.42) !important;
}

.closing__note {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.65);
  text-align: center;
  margin: 0 0 0.5rem;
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

.download-cta .btn {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .tarieven-hero { aspect-ratio: unset; width: 100%; }

  .tarieven-hero__bg :deep(img) {
    object-position: 85% 60%;
  }
}

@media (max-width: 900px) {
  .pricing-grid,
  .pricing-grid--year {
    grid-template-columns: 1fr;
    max-width: 460px;
    margin: 0 auto;
  }
}
</style>
