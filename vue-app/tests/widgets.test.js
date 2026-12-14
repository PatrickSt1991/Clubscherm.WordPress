// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { BASE, boot, mockFetch } from './helpers';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'Date'], shouldAdvanceTime: true });
  vi.setSystemTime(new Date('2026-10-18T13:00:00+02:00'));
  globalThis.fetch = vi.fn(mockFetch());
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('[sportlink_next_match]', () => {
  it('shows one card per team with the next match and the free text', async () => {
    const { wrapper } = await boot('next-match', { ...BASE, theme: 'modern', freeText: 'Wedstrijdbal: Bakkerij Jansen' });
    const cards = wrapper.findAll('.scv-card');
    expect(cards.map((c) => c.find('.scv-card__title').text())).toEqual(['Club 1', 'Club JO11-1']);
    expect(cards[0].find('.scv-badge--side').text()).toBe('Thuis');
    expect(cards[1].find('.scv-badge--side').text()).toBe('Uit');
    expect(cards[0].find('.scv-card__note').text()).toBe('Wedstrijdbal: Bakkerij Jansen');
    // No kiosk title bar for widgets
    expect(wrapper.find('.scv-topbar').exists()).toBe(false);
    wrapper.unmount();
  });

  it('filters on the team attribute and honours the limit', async () => {
    const team = await boot('next-match', { ...BASE, teamName: 'JO11-1' });
    expect(team.wrapper.findAll('.scv-card .scv-card__title').map((t) => t.text())).toEqual(['Club JO11-1']);
    team.wrapper.unmount();

    const limited = await boot('next-match', { ...BASE, maxItems: 1 });
    expect(limited.wrapper.findAll('.scv-card')).toHaveLength(1);
    limited.wrapper.unmount();
  });
});

describe('[sportlink_results_page]', () => {
  it('filters by team, home/away and period', async () => {
    const { wrapper } = await boot('results-page', { ...BASE, theme: 'modern', resultsPeriod: 'all' });
    const ids = () => wrapper.findAll('.scv-match').map((el) => el.attributes('data-match-id'));
    expect(ids()).toEqual(['R1', 'R2', 'R3']);
    expect(wrapper.find('.scv-filters__count').text()).toBe('3 uitslagen');

    await wrapper.find('select[name="scv-period"]').setValue('7');
    expect(ids()).toEqual(['R1']);

    await wrapper.find('select[name="scv-period"]').setValue('all');
    await wrapper.find('select[name="scv-side"]').setValue('uit');
    expect(ids()).toEqual(['R2', 'R3']);

    await wrapper.find('select[name="scv-team"]').setValue('Club JO11-1');
    expect(ids()).toEqual(['R2']);
    expect(wrapper.find('.scv-filters__count').text()).toBe('1 uitslag');
    wrapper.unmount();
  });

  it('pre-selects the team from the shortcode', async () => {
    const { wrapper } = await boot('results-page', { ...BASE, teamName: 'JO11-1', resultsPeriod: 'all' });
    await flushPromises();
    expect(wrapper.find('select[name="scv-team"]').element.value).toBe('Club JO11-1');
    wrapper.unmount();
  });
});

describe('[sportlink_team_page]', () => {
  const teamConfig = { ...BASE, theme: 'modern', teamName: 'Club 1', teamPoolId: 'POOL-1' };

  it('shows the overview with next match, last result and position', async () => {
    const { wrapper } = await boot('team-page', teamConfig);
    await flushPromises();
    expect(wrapper.find('.scv-topbar').text()).toBe('Club 1');
    const tabs = wrapper.findAll('[role="tab"]');
    expect(tabs.map((t) => t.text())).toEqual(['Overzicht', 'Programma', 'Uitslagen', 'Stand']);
    expect(tabs[0].attributes('aria-selected')).toBe('true');

    const titles = wrapper.findAll('.scv-team-overview .scv-card__title').map((t) => t.text());
    expect(titles).toEqual(['Volgende wedstrijd', 'Laatste uitslag', 'Stand']);
    expect(wrapper.find('.scv-team-overview .scv-match--program').attributes('data-match-id')).toBe('P1');
    expect(wrapper.find('.scv-team-standing__rank').text()).toBe('2e');
    expect(fetch).toHaveBeenCalledWith('/wp-json/scv/v1/standings/POOL-1', expect.anything());
    wrapper.unmount();
  });

  it('switches tabs with the arrow keys and lists only this team', async () => {
    const { wrapper } = await boot('team-page', teamConfig);
    const tablist = wrapper.find('[role="tablist"]');

    await tablist.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('Programma');
    expect(wrapper.findAll('.scv-tab-panel .scv-match').map((el) => el.attributes('data-match-id'))).toEqual(['P1', 'P3']);

    await tablist.trigger('keydown', { key: 'End' });
    expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('Stand');
    expect(wrapper.find('.scv-team-standings-table').isVisible()).toBe(true);
    expect(wrapper.find('.scv-standing-row--own').text()).toContain('Club 1');
    wrapper.unmount();
  });

  it('hides the Stand tab without a pool and explains a missing team', async () => {
    const noPool = await boot('team-page', { ...BASE, teamName: 'Club 1' });
    expect(noPool.wrapper.findAll('[role="tab"]').map((t) => t.text())).not.toContain('Stand');
    noPool.wrapper.unmount();

    const noTeam = await boot('team-page', { ...BASE });
    expect(noTeam.wrapper.text()).toContain('Geen team opgegeven');
    noTeam.wrapper.unmount();
  });
});
