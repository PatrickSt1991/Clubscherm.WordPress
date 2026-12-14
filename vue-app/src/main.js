import { createApp, ref } from 'vue';
import { createPinia } from 'pinia';
import { applyPersistentBackground } from '@/utils/background';
import { buildConfigFromWP, CONFIG_KEY, initConfigFromWP } from '@/config';
import App from './App.vue';
import './style.css';
import { createAppRouter, PREVIEW_SCREENS } from './router';
import Toast from 'vue-toastification';
import 'vue-toastification/dist/index.css';

const toastOptions = {
  transition: 'Vue-Toastification__bounce',
  maxToasts: 5,
  position: 'bottom-center',
  newestOnTop: true
};

/** Markup rendered by 1.1.x (e.g. still in a page cache) has fixed ids and no data attributes. */
const LEGACY_TARGETS = [
  { id: 'scv-match-display',       appType: 'match-display'       },
  { id: 'scv-prematch-display',    appType: 'prematch-display'    },
  { id: 'scv-standing-display',    appType: 'standing-display'    },
  { id: 'scv-standings-overview', appType: 'standings-overview' },
];

export const PREVIEW_EVENT = 'scv:preview-config';

function findTargets( root ) {
  const targets = [ ...root.querySelectorAll( '[data-scv-app]' ) ].map( ( el ) => ( { el, appType: el.dataset.scvApp } ) );
  for ( const { id, appType } of LEGACY_TARGETS ) {
    const el = root.querySelector( `#${ id }` );
    if ( el && ! el.dataset.scvApp ) targets.push( { el, appType } );
  }
  return targets;
}

/**
 * Each shortcode embeds its own <script type="application/json"> next to the
 * mount point, so two shortcodes on one page can use different settings.
 * window.scvConfig (wp_localize_script) is the fallback.
 */
function readConfig( el ) {
  const configId = el.dataset.scvConfig || el.id.replace( /^scv-/, 'scv-config-' );
  const cfgEl    = configId ? document.getElementById( configId ) : null;

  if ( cfgEl ) {
    try {
      return JSON.parse( cfgEl.textContent );
    } catch ( e ) {
      console.warn( '[Sportlink Viewer] Config parse error in #' + configId + ':', e );
    }
  }
  if ( window.scvConfig ) return window.scvConfig;

  console.warn( '[Sportlink Viewer] Geen config gevonden — plugin niet geconfigureerd?' );
  return {};
}

/** The admin style tab pushes unsaved form values to its preview instance. */
function listenForPreviewChanges( rawConfig, configRef, router ) {
  document.addEventListener( PREVIEW_EVENT, ( event ) => {
    const detail = event.detail || {};
    configRef.value = buildConfigFromWP( { ...rawConfig, ...detail, preview: true } );
    const path = PREVIEW_SCREENS[ detail.screen ];
    if ( path && router.currentRoute.value.path !== path ) router.push( path );
  } );
}

/**
 * Mount every Sportlink Club Viewer widget under `root` that is not mounted yet.
 * Exposed as window.SportlinkClubViewer.mount() for content loaded later (AJAX).
 */
export function mountAll( root = document ) {
  const pinia    = createPinia();
  const mounted  = [];
  let sharedInit = false;
  let background = null;

  for ( const { el, appType } of findTargets( root ) ) {
    if ( el.__scvApp ) continue;

    const rawConfig = readConfig( el );
    const configRef = ref( buildConfigFromWP( rawConfig ) );

    // The REST base URL and debug flag are site-wide: keep them in the shared config.
    if ( ! sharedInit ) {
      initConfigFromWP( rawConfig );
      sharedInit = true;
    }
    if ( rawConfig.debug ) {
      console.group( '[Sportlink Viewer] startup — ' + ( el.id || appType ) );
      console.log( 'config:', rawConfig );
      console.groupEnd();
    }

    // The classic look paints the page background; the other presets blend into the site.
    if ( background === null && ! configRef.value.preview && configRef.value.theme === 'classic' ) {
      background = rawConfig.selectedBackground || '';
    }

    const router = createAppRouter( appType );
    const app    = createApp( App );
    app.provide( CONFIG_KEY, configRef );
    app.use( pinia );
    app.use( router );
    app.use( Toast, toastOptions );
    app.mount( el );
    el.__scvApp = app;

    if ( configRef.value.preview ) listenForPreviewChanges( rawConfig, configRef, router );

    el.dispatchEvent( new CustomEvent( 'scv:mounted', { bubbles: true, detail: { appType, config: configRef.value } } ) );
    mounted.push( app );
  }

  if ( background !== null ) applyPersistentBackground( background );
  return mounted;
}

if ( typeof window !== 'undefined' ) {
  window.SportlinkClubViewer = { mount: mountAll };

  if ( document.readyState === 'loading' ) {
    document.addEventListener( 'DOMContentLoaded', () => mountAll() );
  } else {
    mountAll();
  }
}
