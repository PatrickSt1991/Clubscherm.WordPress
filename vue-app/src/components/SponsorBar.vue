<template>
  <div class="sponsor-bar-container" v-if="isVisible">
    <div class="sponsor-bar">
      <div class="sponsor-images">
        <img
          v-for="(image, index) in sponsorImages"
          :key="index"
          :src="image"
          class="sponsor-image"
          alt=""
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useConfig } from '@/config';

const config = useConfig();
const sponsorImages = computed(() => (Array.isArray(config.value.sponsorImages) ? config.value.sponsorImages : []));
const isVisible = computed(() => config.value.activeSponsors && sponsorImages.value.length > 0);
</script>
