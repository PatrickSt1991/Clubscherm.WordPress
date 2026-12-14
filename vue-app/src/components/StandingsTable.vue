<template>
  <div class="scv-standings-box">
    <div v-if="entry.teamName || entry.poolName" class="scv-standings-box-title">
      <span class="scv-standings-box-team">{{ entry.teamName }}</span>
      <span v-if="entry.poolName" class="scv-standings-box-pool">{{ entry.poolName }}</span>
    </div>

    <div v-if="loading" class="scv-standings-msg">
      <h2>Stand wordt geladen…</h2>
    </div>
    <div v-else-if="error" class="scv-standings-msg scv-standings-error">
      <h2>{{ error }}</h2>
    </div>
    <template v-else-if="rows.length">
      <div class="matchEntry match-header">
        <div class="scv-sec-left" :style="posStyle">#</div>
        <div class="scv-sec-left-mid" :style="nameStyle">Team</div>
        <div v-if="cols.totalMatches" class="scv-sec-mid" :style="statStyle">M</div>
        <div v-if="cols.won"          class="scv-sec-mid" :style="statStyle">W</div>
        <div v-if="cols.draw"         class="scv-sec-mid" :style="statStyle">G</div>
        <div v-if="cols.lost"         class="scv-sec-mid" :style="statStyle">V</div>
        <div v-if="cols.goalsFor"     class="scv-goal-for scv-sec-right-mid" :style="goalStyle">+</div>
        <div v-if="cols.goalsAgainst" class="scv-goal-against scv-sec-right-mid" :style="goalStyle">-</div>
        <div v-if="cols.goalsDiff"    class="scv-sec-right-mid" :style="goalStyle">+/-</div>
        <div v-if="cols.points"       class="scv-sec-right" :style="ptsStyle">Pts</div>
      </div>

      <div ref="scrollEl" class="scrollingContainer" :class="{ 'scv-scroll-manual': !autoScroll }" :style="{ height: containerHeight }">
        <div
          v-for="team in rows"
          :key="team.PublicTeamId || team.Position"
          class="matchEntry scv-standing-row"
          :class="{ 'scv-standing-row--own': isOwnTeam(team) }"
          :data-position="team.Position"
        >
          <div :class="cellClass('scv-sec-left', team)" :style="posStyle">{{ team.Position }}</div>
          <div :class="cellClass('scv-sec-left-mid', team)" :style="nameStyle">{{ team.TeamName }}</div>
          <div v-if="cols.totalMatches" :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.TotalMatches }}</div>
          <div v-if="cols.won"          :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.Won }}</div>
          <div v-if="cols.draw"         :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.Draw }}</div>
          <div v-if="cols.lost"         :class="cellClass('scv-sec-mid', team)" :style="statStyle">{{ team.Lost }}</div>
          <div v-if="cols.goalsFor"     :class="cellClass('scv-goal-for scv-sec-right-mid', team)" :style="goalStyle">{{ team.GoalsFor }}</div>
          <div v-if="cols.goalsAgainst" :class="cellClass('scv-goal-against scv-sec-right-mid', team)" :style="goalStyle">{{ team.GoalsAgainst }}</div>
          <div v-if="cols.goalsDiff"    :class="cellClass('scv-sec-right-mid', team)" :style="goalStyle">{{ fmtDiff(team.GoalsDifference) }}</div>
          <div v-if="cols.points"       :class="cellClass('scv-sec-right', team)" :style="ptsStyle">{{ team.TotalPoints }}</div>
        </div>
      </div>
    </template>
    <NoMatchesDisplay
      v-else
      title="Geen standen beschikbaar"
      message="Er zijn momenteel geen standen voor dit team." />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import NoMatchesDisplay from '@/components/NoMatchesDisplay.vue';
import { useAutoScroll } from '@/composables/useAutoScroll';
import { useConfig } from '@/config';
import { fetchStandings } from '@/utils/matchFetchHelpers';
import { teamMatches } from '@/utils/teams';

const REFRESH_MS = 30 * 60 * 1000;

const props = defineProps({
  entry: { type: Object, required: true },
  /** false inside the team page: natural height, no auto-scroll. */
  autoScroll: { type: Boolean, default: true },
});

const emit = defineEmits(['loaded']);

const cfg = useConfig();
const rows = ref([]);
const loading = ref(false);
const error = ref(null);
const scrollEl = ref(null);

const cols = computed(() => cfg.value.standingColumns);

// Compact column sizing tuned for the multi-box overview; colours come from the --scv-col-* variables.
const posStyle  = { flex: '0 0 36px', textAlign: 'center', padding: '10px 4px', fontWeight: '700' };
const nameStyle = { flex: '1 1 auto', minWidth: '90px', padding: '10px 10px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
const statStyle = { flex: '0 0 32px', textAlign: 'center', padding: '10px 2px' };
const goalStyle = { flex: '0 0 36px', textAlign: 'center', padding: '10px 2px' };
const ptsStyle  = { flex: '0 0 40px', textAlign: 'center', padding: '10px 4px', fontWeight: '700' };

function isOwnTeam(team) {
  if (team.LocalTeam === true) return true;
  const ids = String(props.entry.teamId || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (ids.includes(String(team.PublicTeamId))) return true;
  return !!props.entry.matchName && teamMatches(team.TeamName, props.entry.matchName);
}

const cellClass = (base, team) => (isOwnTeam(team) ? `${base} scv-own-team` : base);

const fmtDiff = (n) => (n > 0 ? `+${n}` : n);

const { containerHeight, recalcHeight, start } = useAutoScroll(scrollEl, {
  stepPx: () => cfg.value.scrollSpeed || 2,
  intervalMs: 50,
  fixedHeight: () => cfg.value.displayHeight,
  fillViewport: () => props.autoScroll,
});

async function loadStandings() {
  loading.value = true;
  error.value = null;
  try {
    rows.value = await fetchStandings({ ...cfg.value, standingPoolId: props.entry.poolId, standingTeamId: props.entry.teamId });
    emit('loaded', rows.value);
    await nextTick();
    recalcHeight();
    if (props.autoScroll) start();
  } catch (err) {
    error.value = err.message || 'Fout bij laden van standen.';
    console.error('StandingsTable:', props.entry, err);
  } finally {
    loading.value = false;
  }
}

watch(() => [props.entry?.poolId, props.entry?.teamId, cfg.value.connectionType], () => {
  if (props.entry?.poolId) loadStandings();
}, { immediate: true });

let refreshTimer = null;
onMounted(() => {
  refreshTimer = setInterval(loadStandings, REFRESH_MS);
});
onUnmounted(() => clearInterval(refreshTimer));
</script>

<style scoped>
.scv-standings-box {
  display: flex;
  flex-direction: column;
  min-width: 0;
  width: 100%;
  font-size: 14px;
  font-weight: 600;
  position: relative;
  overflow: hidden;
}
.scv-standings-box :deep(.matchEntry) {
  min-width: 0;
}
.scv-standings-box-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 4px 12px;
  text-align: center;
  color: var(--scv-on-bg);
}
.scv-standings-box-team {
  font-size: 1.3em;
  font-weight: 700;
  line-height: 1.1;
}
.scv-standings-box-pool {
  font-size: 0.85em;
  opacity: 0.8;
}
.scv-standings-msg {
  text-align: center;
  padding: 24px 12px;
  color: var(--scv-on-bg);
}
.scv-standings-error {
  color: var(--scv-loss);
}
</style>
