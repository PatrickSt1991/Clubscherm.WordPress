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

describe('theme on the app root', () => {
  it('keeps the classic table by default and applies the column colours as variables', async () => {
    const { wrapper } = await boot('match-display', { ...BASE, leftBoxColor: '#123456' });
    const root = wrapper.find('.scv-root');
    expect(root.attributes('data-scv-theme')).toBe('classic');
    expect(root.attributes('data-scv-layout')).toBe('table');
    expect(root.classes()).toContain('scv-kiosk');
    expect(root.attributes('style')).toContain('--scv-col-left-bg: #123456');
    expect(wrapper.find('#rcorners_matchinfo_fixed').exists()).toBe(true);
    expect(wrapper.findAll('.matchEntry:not(.match-header)')).toHaveLength(3);
    // Colours come from classes now, not inline styles
    expect(wrapper.find('.matchEntry:not(.match-header) .col-home').attributes('style')).not.toContain('background');
    wrapper.unmount();
  });

  it('renders cards with logos, time and details for the modern preset', async () => {
    const { wrapper } = await boot('match-display', { ...BASE, theme: 'modern', primaryColor: '#ffcc00' });
    const root = wrapper.find('.scv-root');
    expect(root.attributes('data-scv-layout')).toBe('cards');
    // Light club colour gets dark text
    expect(root.attributes('style')).toContain('--scv-primary-contrast: #0f172a');

    const cards = wrapper.findAll('.scv-card');
    expect(cards).toHaveLength(3);
    expect(cards[0].classes()).toContain('scv-match--thuis');
    expect(cards[0].attributes('data-team')).toBe('Club 1');
    expect(cards[0].find('.scv-time').text()).toBe('10:00');
    expect(cards[0].text()).toContain('Kleedkamer thuis');
    // No logo URL: initials instead of an image
    expect(cards[0].findAll('.scv-logo--initials').map((el) => el.text())).toEqual(['CL', 'VB']);
    wrapper.unmount();
  });

  it('lets the layout attribute override the preset', async () => {
    const { wrapper } = await boot('match-display', { ...BASE, theme: 'modern', layout: 'list' });
    expect(wrapper.findAll('.scv-list-item')).toHaveLength(3);
    expect(wrapper.find('.scv-card').exists()).toBe(false);
    wrapper.unmount();
  });

  it('forces the dark palette for the dark preset and follows the OS in auto mode', async () => {
    const dark = await boot('match-display', { ...BASE, theme: 'dark', themeMode: 'light' });
    expect(dark.wrapper.find('.scv-root').attributes('data-scv-scheme')).toBe('dark');
    dark.wrapper.unmount();

    window.matchMedia = vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const auto = await boot('match-display', { ...BASE, theme: 'modern', themeMode: 'auto' });
    expect(auto.wrapper.find('.scv-root').attributes('data-scv-scheme')).toBe('dark');
    auto.wrapper.unmount();
    delete window.matchMedia;
  });

  it('shows result colours in the list layout', async () => {
    const { wrapper, router } = await boot('match-display', { ...BASE, layout: 'list', uitslagDagen: 30 });
    await router.push('/match-results');
    await flushPromises();
    const items = wrapper.findAll('.scv-list-item');
    expect(items[0].classes()).toContain('scv-match--winst');
    expect(items[0].find('.scv-score').text()).toBe('3 - 1');
    wrapper.unmount();
  });
});

describe('powered by', () => {
  it('is shown by default and can be switched off', async () => {
    const on = await boot('match-display', { ...BASE });
    const link = on.wrapper.find('.scv-powered-by a');
    expect(link.text()).toBe('Powered by Sportlink Club Viewer');
    expect(link.attributes('href')).toContain('github.com/PatrickSt1991/Sportlink.Club.Info.Viewer.WordPress');
    on.wrapper.unmount();

    const off = await boot('match-display', { ...BASE, poweredBy: false });
    expect(off.wrapper.find('.scv-powered-by').exists()).toBe(false);
    off.wrapper.unmount();
  });
});
