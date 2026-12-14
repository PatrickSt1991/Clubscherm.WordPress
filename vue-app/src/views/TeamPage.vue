<template>
  <section class="scv-widget scv-team-page" :data-team="config.teamName || undefined" aria-label="Teampagina">
    <div v-if="!config.teamName" class="scv-message" role="alert">
      <h1>Geen team opgegeven</h1>
      <p>Gebruik bijvoorbeeld <code>[sportlink_team_page team="JO11-1"]</code>.</p>
    </div>

    <template v-else>
      <div class="scv-tabs" role="tablist" aria-label="Teamonderdelen" @keydown="onTabKey">
        <button
          v-for="tab in tabs"
          :id="tabId(tab.key)"
          :key="tab.key"
          ref="tabButtons"
          type="button"
          role="tab"
          class="scv-tab"
          :class="{ 'scv-tab--active': active === tab.key }"
          :aria-selected="active === tab.key ? 'true' : 'false'"
          :aria-controls="panelId(tab.key)"
          :tabindex="active === tab.key ? 0 : -1"
          @click="active = tab.key"
        >{{ tab.label }}</button>
      </div>

      <div
        :id="panelId(active)"
        class="scv-tab-panel"
        :class="`scv-tab-panel--${active}`"
        role="tabpanel"
        :aria-labelledby="tabId(active)"
        tabindex="0"
      >
        <div v-if="loading && active !== 'standings'" class="scv-message" role="status"><h1>Teamgegevens worden geladen…</h1></div>
        <div v-else-if="error && active !== 'standings'" class="scv-message" role="alert"><h1>{{ error }}</h1></div>

        <div v-else-if="active === 'overview'" class="scv-team-overview">
          <div class="scv-card-grid">
            <MatchCard v-if="nextMatch" :row="nextMatch" kind="program" title="Volgende wedstrijd" :show-logos="showLogos" />
            <div v-else class="scv-card scv-card--empty"><h3 class="scv-card__title">Volgende wedstrijd</h3><p>Nog niet gepland.</p></div>

            <MatchCard v-if="lastResult" :row="lastResult" kind="results" title="Laatste uitslag" :show-logos="showLogos" />
            <div v-else class="scv-card scv-card--empty"><h3 class="scv-card__title">Laatste uitslag</h3><p>Nog geen uitslagen.</p></div>

            <div v-if="standingEntry" class="scv-card scv-team-standing">
              <h3 class="scv-card__title">Stand</h3>
              <p v-if="ownStanding" class="scv-team-standing__position">
                <span class="scv-team-standing__rank">{{ ownStanding.Position }}<sup>e</sup></span>
                <span class="scv-team-standing__points">{{ ownStanding.TotalPoints }} punten uit {{ ownStanding.TotalMatches }} wedstrijden</span>
              </p>
              <p v-else class="scv-team-standing__pending">{{ standingLoaded ? 'Positie onbekend.' : 'Stand wordt geladen…' }}</p>
              <button type="button" class="scv-link-button" @click="active = 'standings'">Bekijk de stand</button>
            </div>
          </div>
        </div>

        <MatchView
          v-else-if="active === 'program'"
          kind="program"
          :columns="PROGRAM_COLUMNS"
          :rows="teamProgram"
          :auto-scroll="false"
          empty-title="Geen wedstrijden"
          :empty-message="`Er staan geen wedstrijden gepland voor ${config.teamName}.`"
        />

        <MatchView
          v-else-if="active === 'results'"
          kind="results"
          :columns="RESULT_COLUMNS"
          :rows="teamResults"
          :auto-scroll="false"
          empty-title="Geen uitslagen"
          :empty-message="`Er zijn nog geen uitslagen voor ${config.teamName}.`"
        />

        <!-- Stays mounted (hidden) so the overview can show the position. -->
        <div v-if="standingEntry" v-show="active === 'standings'" class="scv-team-standings-table">
          <StandingsTable :entry="standingEntry" :auto-scroll="false" @loaded="onStandings" />
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, nextTick, ref, useId } from 'vue';
import MatchCard from '@/components/MatchCard.vue';
import MatchView from '@/components/MatchView.vue';
import StandingsTable from '@/components/StandingsTable.vue';
import { PROGRAM_COLUMNS, RESULT_COLUMNS } from '@/components/matchColumns';
import { useMatchData } from '@/composables/useMatchData';
import { ALL_DAYS, fetchMatches } from '@/utils/matchFetchHelpers';
import { filterByTeams, sortByDate, teamMatches } from '@/utils/teams';

const instance = useId();

const { config, rows, loading, error } = useMatchData(
  async (cfg) => {
    const [program, results] = await Promise.all([
      fetchMatches('info', cfg, { days: ALL_DAYS }),
      fetchMatches('results', cfg, { days: ALL_DAYS }),
    ]);
    return { program, results };
  },
  { errorMessage: 'Fout bij het laden van de teamgegevens.', demo: 'team' }
);

const showLogos = computed(() => config.value.showLogos !== false);
const teams = computed(() => (config.value.teamName ? [config.value.teamName] : []));

const teamProgram = computed(() => sortByDate(filterByTeams(rows.value?.program ?? [], teams.value)));
const teamResults = computed(() => sortByDate(filterByTeams(rows.value?.results ?? [], teams.value), true));

const nextMatch = computed(() => teamProgram.value.find((row) => row.datumIso && Date.parse(row.datumIso) >= Date.now()) || null);
const lastResult = computed(() => teamResults.value[0] || null);

/** Pool from the shortcode, otherwise from the "Standen overzicht" list in the settings. */
const standingEntry = computed(() => {
  const cfg = config.value;
  if (cfg.preview) return null;
  const listed = (cfg.standingsList || []).find((entry) => teamMatches(entry.teamName, cfg.teamName));
  const poolId = cfg.teamPoolId || listed?.poolId;
  if (!poolId) return null;
  return { poolId, teamId: cfg.teamId || listed?.teamId || '', teamName: '', poolName: listed?.poolName || '', matchName: cfg.teamName };
});

const standings = ref([]);
const standingLoaded = ref(false);
function onStandings(list) {
  standings.value = list;
  standingLoaded.value = true;
}
const ownStanding = computed(() => {
  const teamId = String(standingEntry.value?.teamId || '');
  return (
    standings.value.find((row) => row.LocalTeam === true) ||
    standings.value.find((row) => teamId && String(row.PublicTeamId) === teamId) ||
    standings.value.find((row) => teamMatches(row.TeamName, config.value.teamName)) ||
    null
  );
});

// ── Tabs (WAI-ARIA tabs pattern: arrow keys, Home/End) ────────────────────
const tabs = computed(() => [
  { key: 'overview', label: 'Overzicht' },
  { key: 'program', label: 'Programma' },
  { key: 'results', label: 'Uitslagen' },
  ...(standingEntry.value ? [{ key: 'standings', label: 'Stand' }] : []),
]);
const active = ref('overview');
const tabButtons = ref([]);

const tabId = (key) => `scv-tab-${instance}-${key}`;
const panelId = (key) => `scv-panel-${instance}-${key}`;

async function onTabKey(event) {
  const keys = tabs.value.map((tab) => tab.key);
  const index = keys.indexOf(active.value);
  const target = {
    ArrowRight: (index + 1) % keys.length,
    ArrowLeft: (index - 1 + keys.length) % keys.length,
    Home: 0,
    End: keys.length - 1,
  }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  active.value = keys[target];
  await nextTick();
  tabButtons.value[target]?.focus();
}
</script>
