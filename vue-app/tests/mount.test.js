// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { BASE, mockFetch } from './helpers';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'Date'], shouldAdvanceTime: true });
  vi.setSystemTime(new Date('2026-10-18T13:00:00+02:00'));
  globalThis.fetch = vi.fn(mockFetch());
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('style');
});

const shortcode = (type, id, config) => `
  <script type="application/json" id="scv-config-${id}">${JSON.stringify(config)}</script>
  <div id="scv-${id}" class="scv-display-wrapper scv-app" data-scv-app="${type}" data-scv-config="scv-config-${id}"></div>`;

describe('mountAll', () => {
  it('mounts every shortcode on the page with its own settings', async () => {
    document.body.innerHTML =
      shortcode('match-display', 'match-display', { ...BASE, theme: 'modern' }) +
      shortcode('match-display', 'match-display-2', { ...BASE, theme: 'compact' });

    const events = [];
    document.addEventListener('scv:mounted', (e) => events.push(e.detail.appType));

    const { mountAll } = await import('@/main.js');
    await flushPromises();
    await flushPromises();

    const roots = [...document.querySelectorAll('.scv-root')];
    expect(roots.map((r) => r.dataset.scvTheme)).toEqual(['modern', 'compact']);
    expect(roots.map((r) => r.dataset.scvLayout)).toEqual(['cards', 'list']);
    expect(events).toEqual(['match-display', 'match-display']);
    // Only the classic look paints the page background
    expect(document.documentElement.style.background).toBe('');

    // Calling it again does not mount twice; window.SportlinkClubViewer exposes it.
    expect(mountAll()).toHaveLength(0);
    expect(window.SportlinkClubViewer.mount).toBe(mountAll);
  });

  it('updates the admin preview from unsaved form values', async () => {
    document.body.innerHTML = shortcode('match-display', 'preview', { ...BASE, preview: true, enableScreenSwitch: false });
    const { mountAll } = await import('@/main.js');
    mountAll();
    await flushPromises();

    const root = () => document.querySelector('#scv-preview .scv-root');
    expect(root().dataset.scvTheme).toBe('classic');
    // Demo rows, no REST calls
    expect(document.querySelectorAll('#scv-preview .matchEntry:not(.match-header)').length).toBeGreaterThan(0);
    expect(fetch).not.toHaveBeenCalled();

    document.dispatchEvent(new CustomEvent('scv:preview-config', { detail: { theme: 'modern', primaryColor: '#b40808', screen: 'results' } }));
    await flushPromises();
    expect(root().dataset.scvTheme).toBe('modern');
    expect(root().getAttribute('style')).toContain('--scv-primary: #b40808');
    expect(root().dataset.scvScreen).toBe('MatchResults');
    expect(document.querySelectorAll('#scv-preview .scv-card .scv-score').length).toBe(3);
  });
});
