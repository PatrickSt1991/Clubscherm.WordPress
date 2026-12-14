import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useConfig } from '@/config';
import { HttpError } from '@/api/wpClient';
import { DEMO_ROWS } from '@/preview/demoData';

export const hasClubIdentifier = (config) => !!(config?.clientId || config?.clubIdentifer || config?.clubId);

/** The config fields that influence which data a screen shows. */
export const dataKey = (config) =>
  JSON.stringify([
    config.connectionType,
    config.clientId,
    config.clubIdentifer,
    config.clubId,
    config.gameType?.label ?? null,
    config.sportLocatie,
    config.programmaDagen,
    config.uitslagDagen,
    config.standingPoolId,
    config.teamName,
    config.teamPoolId,
    config.preview,
  ]);

/**
 * Shared loading/error/redirect logic for the display screens.
 *
 * @param {(config) => Promise<Array>} load
 * @param {{ isConfigured?: (config) => boolean, errorMessage?: string, demo?: 'program'|'results'|'prematch' }} options
 *   demo: sample rows to show in the admin live preview instead of calling the REST API
 */
export function useMatchData(load, { isConfigured, errorMessage = 'Error tijdens het laden...', demo } = {}) {
  const router = useRouter();
  const config = useConfig();

  const rows = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function reload() {
    if (config.value.preview && demo) {
      rows.value = DEMO_ROWS[demo]();
      return;
    }

    loading.value = true;
    error.value = null;
    try {
      rows.value = await load(config.value);
    } catch (err) {
      // The REST layer returns a readable Dutch message (e.g. "nog niet geconfigureerd").
      error.value = err instanceof HttpError && err.message && !err.message.startsWith('HTTP ') ? err.message : errorMessage;
      console.error('Error loading screen data:', err);
    } finally {
      loading.value = false;
    }
  }

  watch(
    () => dataKey(config.value),
    () => {
      if (config.value.preview && demo) {
        reload();
      } else if (!hasClubIdentifier(config.value) || (isConfigured && !isConfigured(config.value))) {
        router.push('/no-config');
      } else {
        reload();
      }
    },
    { immediate: true }
  );

  return { config, rows, loading, error, reload };
}
