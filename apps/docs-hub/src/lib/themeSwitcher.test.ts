import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { NavbarThemeSwitch } from '../../../../packages/docs-ui/src/components/NavbarThemeSwitch';
import { ThemeSwitcher } from '../../../../packages/docs-ui/src/components/ThemeSwitcher';
import { docsLabels } from '../../../../packages/docs-ui/src/docsLabels';
import {
  nextThemeValue,
  SYSTEM_BADGE_PIXELS,
  SYSTEM_BADGE_ROWS,
  themeSwitchLabel,
} from '../../../../packages/docs-ui/src/theme';

const renderState = vi.hoisted(() => ({ onClient: true }));
const nextraTheme = vi.hoisted(() => ({
  theme: 'system' as string | undefined,
  resolvedTheme: 'dark' as string | undefined,
  systemTheme: 'dark' as string | undefined,
  setTheme: vi.fn(),
}));

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useSyncExternalStore: <T>(_subscribe: unknown, getSnapshot: () => T, getServerSnapshot: () => T) =>
      renderState.onClient ? getSnapshot() : getServerSnapshot(),
  };
});

vi.mock('nextra-theme-docs', () => ({
  useTheme: () => nextraTheme,
}));

const docsUi = path.resolve(__dirname, '../../../../packages/docs-ui');
const readUi = (file: string) => readFileSync(path.join(docsUi, file), 'utf8');

describe('system theme toggle logic', () => {
  it('returns to system when clicking the side that matches the current OS theme', () => {
    // OS is dark: system (dark) -> manual light -> back to system
    expect(nextThemeValue('dark', 'dark')).toBe('light');
    expect(nextThemeValue('light', 'dark')).toBe('system');

    // OS is light: system (light) -> manual dark -> back to system
    expect(nextThemeValue('light', 'light')).toBe('dark');
    expect(nextThemeValue('dark', 'light')).toBe('system');
  });

  it('falls back to toggling light and dark when the OS theme is unknown', () => {
    expect(nextThemeValue('dark', undefined)).toBe('light');
    expect(nextThemeValue('light', undefined)).toBe('dark');
    expect(nextThemeValue(undefined, undefined)).toBe('dark');
  });

  it('uses no extra localStorage key', () => {
    for (const file of ['src/components/ThemeSwitcher.tsx', 'src/components/NavbarThemeSwitch.tsx', 'src/theme.ts']) {
      expect(readUi(file), file).not.toMatch(/localStorage|sessionStorage|document\.cookie/);
    }
  });
});

describe('4x4 pixel screen badge geometry', () => {
  it('matches the exact 4x4 screen bitmap with 12 lit pixels', () => {
    expect(SYSTEM_BADGE_ROWS).toEqual(['####', '#..#', '####', '.##.']);
    expect(SYSTEM_BADGE_PIXELS).toHaveLength(12);
    for (const [x, y] of SYSTEM_BADGE_PIXELS) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(3);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(3);
      expect(SYSTEM_BADGE_ROWS[y]?.[x]).toBe('#');
    }
  });
});

describe('accessible theme switch labels', () => {
  it('formats English state labels in sentence case for system, dark, and light', () => {
    expect(themeSwitchLabel('dark', true)).toBe('Theme: system (dark now)');
    expect(themeSwitchLabel('light', true)).toBe('Theme: system (light now)');
    expect(themeSwitchLabel('dark', false)).toBe('Theme: dark');
    expect(themeSwitchLabel('light', false)).toBe('Theme: light');
  });

  it('provides localized theme state labels in en, uk, and zh-CN', () => {
    expect(themeSwitchLabel('dark', true, docsLabels.en.themeState)).toBe('Theme: system (dark now)');
    expect(themeSwitchLabel('light', true, docsLabels.en.themeState)).toBe('Theme: system (light now)');
    expect(themeSwitchLabel('dark', false, docsLabels.en.themeState)).toBe('Theme: dark');
    expect(themeSwitchLabel('light', false, docsLabels.en.themeState)).toBe('Theme: light');

    for (const locale of ['uk', 'zh-CN'] as const) {
      const state = docsLabels[locale].themeState;
      expect(state.systemDark.length).toBeGreaterThan(4);
      expect(state.systemLight.length).toBeGreaterThan(4);
      expect(state.dark.length).toBeGreaterThan(4);
      expect(state.light.length).toBeGreaterThan(4);
      expect(new Set([state.systemDark, state.systemLight, state.dark, state.light]).size).toBe(4);
    }
    expect(JSON.stringify(docsLabels.uk.themeState)).not.toMatch(/руші|обрати|оберіть/i);
  });
});

describe('ThemeSwitcher rendering and badge presence', () => {
  it('renders the 12-pixel screen badge when system is true and sets matching title and aria-label', () => {
    renderState.onClient = true;
    const darkSystem = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'dark', system: true, onToggle: () => {} }),
    );
    expect(darkSystem).toContain('tuwa-theme-switch__system');
    expect(darkSystem.match(/class="tuwa-theme-switch__system-pixel"/g)).toHaveLength(12);
    expect(darkSystem).toContain('aria-label="Theme: system (dark now)"');
    expect(darkSystem).toContain('title="Theme: system (dark now)"');

    const lightSystem = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'light', system: true, onToggle: () => {} }),
    );
    expect(lightSystem).toContain('tuwa-theme-switch__system');
    expect(lightSystem.match(/class="tuwa-theme-switch__system-pixel"/g)).toHaveLength(12);
    expect(lightSystem).toContain('aria-label="Theme: system (light now)"');
    expect(lightSystem).toContain('title="Theme: system (light now)"');
  });

  it('omits the screen badge when system is false and reports manual dark or light state', () => {
    renderState.onClient = true;
    const manualDark = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'dark', system: false, onToggle: () => {} }),
    );
    expect(manualDark).not.toContain('tuwa-theme-switch__system');
    expect(manualDark).toContain('aria-label="Theme: dark"');
    expect(manualDark).toContain('title="Theme: dark"');

    const manualLight = renderToStaticMarkup(createElement(ThemeSwitcher, { theme: 'light', onToggle: () => {} }));
    expect(manualLight).not.toContain('tuwa-theme-switch__system');
    expect(manualLight).toContain('aria-label="Theme: light"');
    expect(manualLight).toContain('title="Theme: light"');
  });

  it('renders the hydration placeholder on the server', () => {
    renderState.onClient = false;
    const html = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'dark', system: true, onToggle: () => {} }),
    );
    expect(html).toContain('tuwa-theme-switch--placeholder');
    expect(html).not.toContain('<button');
  });
});

describe('NavbarThemeSwitch integration', () => {
  it('wires system state and localized labels from useTheme', () => {
    renderState.onClient = true;
    nextraTheme.theme = 'system';
    nextraTheme.resolvedTheme = 'dark';
    nextraTheme.systemTheme = 'dark';

    const html = renderToStaticMarkup(createElement(NavbarThemeSwitch, { labels: docsLabels.en.themeState }));
    expect(html).toContain('tuwa-theme-switch__system');
    expect(html).toContain('aria-label="Theme: system (dark now)"');
    expect(html).toContain('title="Theme: system (dark now)"');

    nextraTheme.theme = 'light';
    nextraTheme.resolvedTheme = 'light';
    const manualHtml = renderToStaticMarkup(createElement(NavbarThemeSwitch, { labels: docsLabels.uk.themeState }));
    expect(manualHtml).not.toContain('tuwa-theme-switch__system');
    expect(manualHtml).toContain(`aria-label="${docsLabels.uk.themeState.light}"`);
    expect(manualHtml).toContain(`title="${docsLabels.uk.themeState.light}"`);
  });

  it('calls setTheme with nextThemeValue so clicking the OS side returns to system', () => {
    const navbarSource = readUi('src/components/NavbarThemeSwitch.tsx');
    expect(navbarSource).toContain('nextThemeValue(');
    expect(navbarSource).toContain('system={isSystem}');

    const hubHeader = readFileSync(path.resolve(__dirname, '../components/Header.tsx'), 'utf8');
    expect(hubHeader).toContain('nextThemeValue(');
    expect(hubHeader).toContain('system={isSystemTheme}');
    expect(hubHeader).toContain('themeSwitchLabel(');
  });
});

describe('screen badge styles and reduced motion', () => {
  it.each([
    ['source', 'src/styles/site.css'],
    ['dist site.css', 'dist/site.css'],
    ['dist index.css', 'dist/index.css'],
  ])(
    'positions the 4x4 grid at half --pixel-step extending 1px outside the knob edge in var(--pixel) (%s)',
    (_, file) => {
      const css = readUi(file);
      expect(css).toMatch(/\.tuwa-theme-switch__system\s*\{[^}]*--badge-step:\s*calc\(var\(--pixel-step\)\s*\/\s*2\)/);
      expect(css).toMatch(/\.tuwa-theme-switch__system\s*\{[^}]*right:\s*-2px;[^}]*bottom:\s*-2px;/);
      expect(css).toMatch(/\.tuwa-theme-switch__system-pixel\s*\{[^}]*background:\s*var\(--pixel\)/);
    },
  );

  it('animates pixel fly-in on enter and 200ms fade-out on manual leave', () => {
    const css = readUi('src/styles/site.css');
    expect(css).toMatch(
      /\.tuwa-theme-switch__system--enter\s+\.tuwa-theme-switch__system-pixel\s*\{[^}]*animation:\s*tuwa-system-pixel-in/,
    );
    expect(css).toMatch(/\.tuwa-theme-switch__system--leave\s*\{[^}]*animation:\s*tuwa-system-fade-out\s+200ms/);
  });

  it('disables badge motion under prefers-reduced-motion: reduce', () => {
    const css = readUi('src/styles/site.css');
    const reducedIndex = css.indexOf(
      '@media (prefers-reduced-motion: reduce)',
      css.indexOf('.tuwa-theme-switch__system'),
    );
    expect(reducedIndex).toBeGreaterThan(-1);
    const reducedBlock = css.slice(reducedIndex, css.indexOf('\n}\n', reducedIndex) + 3);
    expect(reducedBlock).toContain('.tuwa-theme-switch__system--enter .tuwa-theme-switch__system-pixel');
    expect(reducedBlock).toContain('.tuwa-theme-switch__system--leave');
    expect(reducedBlock).toContain('.tuwa-theme-switch__system-pixel');
  });
});
