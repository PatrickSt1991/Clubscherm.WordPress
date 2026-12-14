<template>
  <div
    class="scv-display-wrapper scv-root"
    :class="[`scv-theme--${theme}`, `scv-scheme--${scheme}`, `scv-layout--${layout}`, { 'scv-kiosk': isKiosk }]"
    :data-scv-theme="theme"
    :data-scv-scheme="scheme"
    :data-scv-layout="layout"
    :data-scv-screen="route.name"
    :style="vars"
  >
    <p v-if="pageTitle" id="topbar" class="scv-topbar">{{ pageTitle }}</p>
    <router-view />
    <SponsorBar />
    <PoweredBy />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import PoweredBy from './components/PoweredBy.vue';
import SponsorBar from './components/SponsorBar.vue';
import { useConfig } from '@/config';
import { useTheme } from '@/composables/useTheme';

/** Full-screen display screens; the newer widgets sit inside normal page content. */
const KIOSK_SCREENS = ['PreMatchInfo', 'MatchInfo', 'MatchResults', 'StandingsList', 'StandingsOverview'];
const HIDDEN_TITLES = ['no', 'nee', '0', 'false', 'off'];

const route = useRoute();
const config = useConfig();
const { theme, scheme, layout, vars } = useTheme(config);

const isKiosk = computed(() => KIOSK_SCREENS.includes(route.name));

const defaultTitle = computed(() => {
  const cfg = config.value;
  switch (route.name) {
    case 'PreMatchInfo':  return 'Wedstrijd Informatie';
    case 'MatchInfo':     return `Wedstrijd programma aankomende ${cfg.programmaDagen ?? ''} dagen`;
    case 'MatchResults':  return `Wedstrijduitslagen afgelopen ${cfg.uitslagDagen ?? ''} dagen`;
    case 'ResultsPage':   return 'Uitslagen';
    case 'TeamPage':      return cfg.teamName || null;
    default:              return null;
  }
});

const pageTitle = computed(() => {
  const custom = (config.value.title || '').trim();
  if (custom && HIDDEN_TITLES.includes(custom.toLowerCase())) return null;
  return custom || defaultTitle.value;
});
</script>
