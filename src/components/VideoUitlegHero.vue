<script setup lang="ts">
import OptimizedImage from '@/components/OptimizedImage.vue'

const HERO = '/DATA_EVENTSHOOT/SITE_IMAGES/EVENTFOTOS/PAS_DenHaag_5_10_26-257.jpg'
</script>

<template>
  <section class="vu-hero">
    <div class="vu-hero__bg">
      <OptimizedImage
        :src="HERO"
        alt="Interview tijdens een zakelijk event, opgenomen door Eventshoot.nl"
        preset="hero"
        :priority="true"
      />
      <div class="vu-hero__overlay"></div>
    </div>
    <div class="container vu-hero__content">
      <h1>Resultaten boeken met video</h1>
    </div>
  </section>
</template>

<style scoped>
.vu-hero {
  position: relative;
  aspect-ratio: 16 / 9;
  min-height: 420px;
  display: flex;
  align-items: center;
}

.vu-hero__bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.vu-hero__bg :deep(picture) {
  display: block;
  width: 100%;
  height: 100%;
}

.vu-hero__bg :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vu-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.25) 100%);
}

.vu-hero__content {
  position: relative;
  z-index: 1;
  width: 100%;
  padding-top: 8rem;
  padding-bottom: 4rem;
  max-width: 680px;
}

.vu-hero__content h1 {
  font-size: clamp(1.75rem, 3.5vw, 3rem);
  font-weight: 800;
  margin-bottom: 1.25rem;
  line-height: 1.15;
}

@media (max-width: 768px) {
  .vu-hero {
    aspect-ratio: unset;
    width: 100%;
  }
}
</style>
