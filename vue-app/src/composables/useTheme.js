import { computed, onMounted, onUnmounted, ref } from 'vue';
import { buildThemeVars, normalizeTheme, resolveLayout, resolveScheme } from '@/theme/themes';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Tracks the visitor's OS colour scheme, for themeMode 'auto'. */
export function useSystemDark() {
  const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(DARK_QUERY) : null;
  const dark = ref(!!media?.matches);
  const update = (event) => {
    dark.value = !!event.matches;
  };

  onMounted(() => media?.addEventListener?.('change', update));
  onUnmounted(() => media?.removeEventListener?.('change', update));
  return dark;
}

/** Everything the app root needs to apply the theme of one instance. */
export function useTheme(config) {
  const systemDark = useSystemDark();

  const theme = computed(() => normalizeTheme(config.value.theme));
  const scheme = computed(() => resolveScheme(config.value, systemDark.value));
  const layout = computed(() => resolveLayout(config.value));
  const vars = computed(() => buildThemeVars(config.value));

  return { theme, scheme, layout, vars };
}
