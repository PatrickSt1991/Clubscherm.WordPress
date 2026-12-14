<template>
  <section class="scv-widget scv-results-page" aria-label="Uitslagen">
    <form class="scv-filters" role="search" aria-label="Uitslagen filteren" @submit.prevent>
      <label class="scv-filter">
        <span class="scv-filter__label">Team</span>
        <select v-model="team" class="scv-filter__control" name="scv-team">
          <option value="">Alle teams</option>
          <option v-for="name in teamOptions" :key="name" :value="name">{{ name }}</option>
        </select>
      </label>
      <label class="scv-filter">
        <span class="scv-filter__label">Thuis / uit</span>
        <select v-model="side" class="scv-filter__control" name="scv-side">
          <option value="">Thuis en uit</option>
          <option value="thuis">Thuis</option>
          <option value="uit">Uit</option>
        </select>
      </label>
      <label class="scv-filter">
        <span class="scv-filter__label">Periode</span>
        <select v-model="period" class="scv-filter__control" name="scv-period">
          <option v-for="option in PERIODS" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>
      <p class="scv-filters__count" aria-live="polite">{{ countLabel }}</p>
    </form>

    <MatchView
      kind="results"
      :columns="RESULT_COLUMNS"
      :rows="filtered"
      :loading="loading"
      :error="error"
      :auto-scroll="false"
      loading-text="Uitslagen worden geladen..."
      empty-title="Geen uitslagen"
      empty-message="Er zijn geen uitslagen die aan je filters voldoen."
    />
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import MatchView from '@/components/MatchView.vue';
import { RESULT_COLUMNS } from '@/components/matchColumns';
import { useMatchData } from '@/composables/useMatchData';
import { ALL_DAYS, fetchMatches } from '@/utils/matchFetchHelpers';
import { filterResults, PERIODS, teamMatches, teamsInRows } from '@/utils/teams';

const { config, rows, loading, error } = useMatchData((cfg) => fetchMatches('results', cfg, { days: ALL_DAYS }), {
  errorMessage: 'Fout bij het laden van de uitslagen.',
  demo: 'results',
});

const team = ref('');
const side = ref('');
const period = ref(config.value.resultsPeriod || '30');

const teamOptions = computed(() => teamsInRows(rows.value));

// Pre-select the team from the shortcode (team="JO11-1") once the data is in.
watch(teamOptions, (options) => {
  if (team.value || !config.value.teamName) return;
  team.value = options.find((name) => teamMatches(name, config.value.teamName)) || '';
});

const filtered = computed(() => filterResults(rows.value, { team: team.value, side: side.value, period: period.value }));

const countLabel = computed(() => {
  if (loading.value || error.value) return '';
  const n = filtered.value.length;
  return n === 1 ? '1 uitslag' : `${n} uitslagen`;
});
</script>
