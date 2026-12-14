<template>
  <section class="scv-widget scv-next-match" aria-label="Volgende wedstrijd">
    <div v-if="loading" class="scv-message" role="status"><h1>Volgende wedstrijd wordt geladen…</h1></div>
    <div v-else-if="error" class="scv-message" role="alert"><h1>{{ error }}</h1></div>
    <NoMatchesDisplay
      v-else-if="cards.length === 0"
      title="Geen komende wedstrijden"
      :message="teamFilter.length ? `Er staan geen wedstrijden gepland voor ${teamFilter.join(', ')}.` : 'Er staan geen wedstrijden gepland.'"
    />
    <div v-else class="scv-card-grid scv-next-match__grid">
      <MatchCard
        v-for="card in cards"
        :key="card.team + ':' + card.row.id"
        :row="card.row"
        kind="program"
        :title="card.team"
        :show-logos="config.showLogos !== false"
        :data-next-team="card.team"
      >
        <p v-if="config.freeText" class="scv-card__note">{{ config.freeText }}</p>
      </MatchCard>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import MatchCard from '@/components/MatchCard.vue';
import NoMatchesDisplay from '@/components/NoMatchesDisplay.vue';
import { useMatchData } from '@/composables/useMatchData';
import { ALL_DAYS, fetchMatches } from '@/utils/matchFetchHelpers';
import { filterByTeams, nextMatchPerTeam, parseTeamList, teamMatches } from '@/utils/teams';

const { config, rows, loading, error } = useMatchData((cfg) => fetchMatches('info', cfg, { days: ALL_DAYS }), {
  errorMessage: 'Fout bij het laden van de volgende wedstrijd.',
  demo: 'program',
});

const teamFilter = computed(() => parseTeamList(config.value.teamName));

const cards = computed(() => {
  let list = nextMatchPerTeam(filterByTeams(rows.value, teamFilter.value));
  // A match against another own team must not add a card for a team that was not asked for.
  if (teamFilter.value.length) {
    list = list.filter((card) => teamFilter.value.some((filter) => teamMatches(card.team, filter)));
  }
  const max = Number(config.value.maxItems) || 0;
  return max > 0 ? list.slice(0, max) : list;
});
</script>
