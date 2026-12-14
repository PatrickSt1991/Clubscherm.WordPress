<template>
  <p v-if="visible" class="scv-powered-by">
    <a :href="REPO_URL" target="_blank" rel="noopener">Powered by Sportlink Club Viewer</a>
  </p>
</template>

<script setup>
import { computed } from 'vue';
import { useConfig } from '@/config';

const REPO_URL = 'https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer.WordPress';

const config = useConfig();
const visible = computed(() => config.value.poweredBy !== false);
</script>
