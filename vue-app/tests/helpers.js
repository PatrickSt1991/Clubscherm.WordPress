import { ref } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import Toast from 'vue-toastification';
import App from '@/App.vue';
import { createAppRouter } from '@/router';
import { buildConfigFromWP, CONFIG_KEY, initConfigFromWP } from '@/config';

export const json = (body) => ({ ok: true, status: 200, json: () => Promise.resolve(body) });

export const BASE = { restUrl: '/wp-json/scv/v1/', gameTypeLabel: 'Voetbal', connectionType: 'Sportlink API', clientId: 'abc' };

/** Mount the app for one shortcode the way main.js does (per-instance config). */
export async function boot(appType, wpConfig) {
  initConfigFromWP(wpConfig);
  const configRef = ref(buildConfigFromWP(wpConfig));
  const router = createAppRouter(appType);
  const wrapper = mount(App, {
    attachTo: document.body,
    global: { plugins: [createPinia(), router, [Toast, {}]], provide: { [CONFIG_KEY]: configRef } },
  });
  await router.isReady();
  await flushPromises();
  await flushPromises();
  return { wrapper, router, configRef };
}

/** Sportlink API rows with an own team (teamnaam), relative to 2026-10-18 13:00. */
export const apiProgram = [
  { wedstrijdcode: 'P1', wedstrijddatum: '2026-10-19T10:00:00+0200', teamnaam: 'Club 1', thuisteam: 'Club 1', uitteam: 'VV Buren 1', competitiesoort: 'regulier', veld: 'veld 1', kleedkamerthuisteam: '3', kleedkameruitteam: '4' },
  { wedstrijdcode: 'P2', wedstrijddatum: '2026-10-20T12:00:00+0200', teamnaam: 'Club JO11-1', thuisteam: 'SV Weg JO11-2', uitteam: 'Club JO11-1', competitiesoort: 'beker' },
  { wedstrijdcode: 'P3', wedstrijddatum: '2026-10-25T10:00:00+0200', teamnaam: 'Club 1', thuisteam: 'FC Later 1', uitteam: 'Club 1', competitiesoort: 'regulier' },
];

export const apiResults = [
  { wedstrijdcode: 'R1', wedstrijddatum: '2026-10-17T14:30:00+0200', teamnaam: 'Club 1', thuisteam: 'Club 1', uitteam: 'RKSV West 1', uitslag: '3 - 1', competitiesoort: 'regulier' },
  { wedstrijdcode: 'R2', wedstrijddatum: '2026-10-11T11:00:00+0200', teamnaam: 'Club JO11-1', thuisteam: 'VV Molen JO11-1', uitteam: 'Club JO11-1', uitslag: '2 - 0', competitiesoort: 'regulier' },
  { wedstrijdcode: 'R3', wedstrijddatum: '2026-08-30T10:00:00+0200', teamnaam: 'Club 1', thuisteam: 'FC Oud 1', uitteam: 'Club 1', uitslag: '1 - 1', competitiesoort: 'regulier' },
];

export const apiStandings = [
  { positie: 2, teamnaam: 'Club 1', gespeeldewedstrijden: 8, gewonnen: 6, gelijk: 1, verloren: 1, doelpuntenvoor: 20, doelpuntentegen: 9, doelsaldo: 11, punten: 19, eigenteam: 'true' },
  { positie: 1, teamnaam: 'RKSV West 1', gespeeldewedstrijden: 8, gewonnen: 7, gelijk: 0, verloren: 1, doelpuntenvoor: 22, doelpuntentegen: 7, doelsaldo: 15, punten: 21, eigenteam: 'false' },
];

export function mockFetch() {
  return (url) => {
    const u = String(url);
    if (u.endsWith('/program')) return Promise.resolve(json(apiProgram));
    if (u.endsWith('/results')) return Promise.resolve(json(apiResults));
    if (u.includes('/standings/')) return Promise.resolve(json(apiStandings));
    return Promise.resolve(json({}));
  };
}
