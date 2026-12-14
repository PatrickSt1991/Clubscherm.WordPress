import { createRouter, createMemoryHistory } from 'vue-router';
import PreMatchInfo from '@/views/PreMatchInfo.vue';
import MatchInfo from '@/views/MatchInfo.vue';
import MatchResults from '@/views/MatchResults.vue';
import StandingsList from '@/views/StandingsList.vue';
import StandingsOverview from '@/views/StandingsOverview.vue';
import NoConfig from '@/views/NoConfig.vue';
import NextMatch from '@/views/NextMatch.vue';
import ResultsPage from '@/views/ResultsPage.vue';
import TeamPage from '@/views/TeamPage.vue';

const routes = [
  { path: '/prematch-info',       name: 'PreMatchInfo',       component: PreMatchInfo       },
  { path: '/match-info',          name: 'MatchInfo',          component: MatchInfo          },
  { path: '/match-results',       name: 'MatchResults',       component: MatchResults       },
  { path: '/standing-list',       name: 'StandingsList',      component: StandingsList      },
  { path: '/standings-overview', name: 'StandingsOverview', component: StandingsOverview },
  { path: '/no-config',           name: 'NoConfig',           component: NoConfig           },
  { path: '/next-match',          name: 'NextMatch',          component: NextMatch          },
  { path: '/results-page',        name: 'ResultsPage',        component: ResultsPage        },
  { path: '/team-page',           name: 'TeamPage',           component: TeamPage           },
];

/** Start screen per shortcode (data-scv-app value). */
export const INITIAL_PATHS = {
  'match-display':      '/match-info',
  'prematch-display':   '/prematch-info',
  'standing-display':   '/standing-list',
  'standings-overview': '/standings-overview',
  'next-match':         '/next-match',
  'results-page':       '/results-page',
  'team-page':          '/team-page',
};

/** Screens the admin live preview can switch between. */
export const PREVIEW_SCREENS = {
  program:  '/match-info',
  results:  '/match-results',
  prematch: '/prematch-info',
  next:     '/next-match',
};

export function createAppRouter( appType ) {
  const initialPath = INITIAL_PATHS[ appType ] || '/match-info';
  return createRouter( {
    history: createMemoryHistory(),
    routes: [
      ...routes,
      { path: '/:pathMatch(.*)*', redirect: initialPath },
    ],
  } );
}
