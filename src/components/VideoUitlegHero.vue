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
  align-items: flex-end;
}

.vu-hero__bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.vu-hero__bg :deep(picture),
.vu-hero__bg :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
}

.vu-hero__bg :deep(img) {
  object-fit: cover;
  object-position: 70% 32%;
}

.vu-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.28) 100%);
}

.vu-hero__content {
  position: relative;
  z-index: 1;
  padding-top: 8rem;
  padding-bottom: 2.4rem;
  max-width: 760px;
}

.vu-hero__content h1 {
  margin: 0;
  font-size: clamp(1.75rem, 3.5vw, 3rem);
  font-weight: 800;
  line-height: 1.15;
  color: #fff;
}

@media (max-width: 700px) {
  .vu-hero {
    aspect-ratio: unset;
    min-height: 460px;
  }

  .vu-hero__bg :deep(img) {
    object-position: 74% 8%;
  }

  .vu-hero__content {
    padding-top: 7.5rem;
    padding-bottom: 1.6rem;
  }
}
</style>
