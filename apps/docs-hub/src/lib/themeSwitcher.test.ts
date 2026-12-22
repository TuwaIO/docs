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

describe('7x6 pixel monitor badge geometry', () => {
  it('matches the exact 7x6 desktop monitor bitmap with 22 lit pixels', () => {
    expect(SYSTEM_BADGE_ROWS).toEqual(['#######', '#.....#', '#.....#', '#######', '...#...', '..###..']);
    expect(SYSTEM_BADGE_PIXELS).toHaveLength(22);
    for (const [x, y] of SYSTEM_BADGE_PIXELS) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(6);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(5);
      expect(SYSTEM_BADGE_ROWS[y]?.[x]).toBe('#');
    }
  });
});

describe('accessible theme switch labels', () => {
  it('formats English state labels in sentence case for system, dark, and light', () => {
    expect(themeSwitchLabel('dark', true)).toBe('Theme: follows system (dark)');
    expect(themeSwitchLabel('light', true)).toBe('Theme: follows system (light)');
    expect(themeSwitchLabel('dark', false)).toBe('Theme: dark');
    expect(themeSwitchLabel('light', false)).toBe('Theme: light');
  });

  it('provides localized theme state labels in en, uk, and zh-CN', () => {
    expect(themeSwitchLabel('dark', true, docsLabels.en.themeState)).toBe('Theme: follows system (dark)');
    expect(themeSwitchLabel('light', true, docsLabels.en.themeState)).toBe('Theme: follows system (light)');
    expect(themeSwitchLabel('dark', false, docsLabels.en.themeState)).toBe('Theme: dark');
    expect(themeSwitchLabel('light', false, docsLabels.en.themeState)).toBe('Theme: light');

    expect(docsLabels.uk.themeState).toEqual({
      systemDark: 'Тема: як у системі (зараз темна)',
      systemLight: 'Тема: як у системі (зараз світла)',
      dark: 'Тема: темна',
      light: 'Тема: світла',
    });

    expect(docsLabels['zh-CN'].themeState).toEqual({
      systemDark: '主题：跟随系统设置（深色）',
      systemLight: '主题：跟随系统设置（浅色）',
      dark: '主题：深色',
      light: '主题：浅色',
    });

    expect(JSON.stringify(docsLabels.uk.themeState)).not.toMatch(/руші|обрати|оберіть/i);
  });
});

describe('ThemeSwitcher rendering, badge presence, and custom tooltip', () => {
  it('renders the 22-pixel SVG monitor badge and tooltip dot when system is true, with aria-describedby and no native title', () => {
    renderState.onClient = true;
    const darkSystem = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'dark', system: true, onToggle: () => {} }),
    );
    expect(darkSystem).toContain('tuwa-theme-switch-wrap');
    expect(darkSystem).toContain('tuwa-theme-switch__system');
    expect(darkSystem).toContain('<svg viewBox="0 0 7 6" aria-hidden="true" class="tuwa-theme-switch__system-svg">');
    expect(darkSystem.match(/<rect class="tuwa-theme-switch__system-pixel"[^>]*fill="currentColor"/g)).toHaveLength(22);
    expect(darkSystem).toContain('aria-label="Theme: follows system (dark)"');
    expect(darkSystem).not.toMatch(/<button[^>]*\btitle=/);

    const darkTooltipId = darkSystem.match(/aria-describedby="([^"]+)"/)?.[1];
    expect(darkTooltipId).toBeTruthy();
    expect(darkSystem).toContain(
      `<span id="${darkTooltipId}" role="tooltip" class="tuwa-theme-switch__tooltip"><span aria-hidden="true" class="tuwa-theme-switch__tooltip-dot"></span>Theme: follows system (dark)</span>`,
    );

    const lightSystem = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'light', system: true, onToggle: () => {} }),
    );
    expect(lightSystem).toContain('tuwa-theme-switch__system');
    expect(lightSystem).toContain('<svg viewBox="0 0 7 6" aria-hidden="true" class="tuwa-theme-switch__system-svg">');
    expect(lightSystem.match(/<rect class="tuwa-theme-switch__system-pixel"[^>]*fill="currentColor"/g)).toHaveLength(
      22,
    );
    expect(lightSystem).toContain('aria-label="Theme: follows system (light)"');
    expect(lightSystem).not.toMatch(/<button[^>]*\btitle=/);
    expect(lightSystem).toContain('tuwa-theme-switch__tooltip-dot');
    expect(lightSystem).toContain('Theme: follows system (light)</span>');
  });

  it('omits the monitor badge and tooltip dot when system is false and reports manual dark or light state', () => {
    renderState.onClient = true;
    const manualDark = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'dark', system: false, onToggle: () => {} }),
    );
    expect(manualDark).not.toContain('tuwa-theme-switch__system');
    expect(manualDark).not.toContain('tuwa-theme-switch__tooltip-dot');
    expect(manualDark).not.toMatch(/<button[^>]*\btitle=/);
    expect(manualDark).toContain('aria-label="Theme: dark"');
    expect(manualDark).toContain('role="tooltip" class="tuwa-theme-switch__tooltip">Theme: dark</span>');

    const manualLight = renderToStaticMarkup(createElement(ThemeSwitcher, { theme: 'light', onToggle: () => {} }));
    expect(manualLight).not.toContain('tuwa-theme-switch__system');
    expect(manualLight).not.toContain('tuwa-theme-switch__tooltip-dot');
    expect(manualLight).not.toMatch(/<button[^>]*\btitle=/);
    expect(manualLight).toContain('aria-label="Theme: light"');
    expect(manualLight).toContain('role="tooltip" class="tuwa-theme-switch__tooltip">Theme: light</span>');
  });

  it('renders custom title text inside the tooltip span instead of a native title attribute', () => {
    renderState.onClient = true;
    const html = renderToStaticMarkup(
      createElement(ThemeSwitcher, { theme: 'dark', system: false, onToggle: () => {}, title: 'Custom tooltip' }),
    );
    expect(html).not.toMatch(/<button[^>]*\btitle=/);
    expect(html).toContain('role="tooltip" class="tuwa-theme-switch__tooltip">Custom tooltip</span>');
  });

  it('dismisses the tooltip on Escape and resets dismissal on blur and mouse leave (WCAG 1.4.13)', () => {
    const source = readUi('src/components/ThemeSwitcher.tsx');
    expect(source).toContain("if (event.key === 'Escape') setTooltipDismissed(true)");
    expect(source).toMatch(/onMouseLeave=\{\(\) => \{\s*setHovered\(false\);\s*setTooltipDismissed\(false\);\s*\}\}/);
    expect(source).toContain('tuwa-theme-switch-wrap--dismissed');
  });

  // A key reaches the switch only while it has the focus: under the pointer alone Escape did nothing
  it('hears Escape under the pointer too, whatever has the focus, and listens to the page only then', () => {
    const source = readUi('src/components/ThemeSwitcher.tsx');
    expect(source).toContain('onMouseEnter={() => setHovered(true)}');
    const effect = source.match(
      /useEffect\(\(\) => \{\s*if \(!hovered\) return;([\s\S]*?)\n {2}\}, \[hovered\]\);/,
    )?.[1];
    expect(effect).toContain("event.key === 'Escape' && setTooltipDismissed(true);");
    expect(effect).toContain("document.addEventListener('keydown', dismissOnEscape);");
    expect(effect).toContain("return () => document.removeEventListener('keydown', dismissOnEscape);");
  });

  // The focus that goes on from under a resting pointer brought the tooltip back
  it('keeps the tooltip dismissed while the pointer stays, though the focus goes', () => {
    expect(readUi('src/components/ThemeSwitcher.tsx')).toMatch(
      /onBlur=\{\(\) => \{[^}]*\n\s*if \(!hovered\) setTooltipDismissed\(false\);\s*\}\}/,
    );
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
  it('wires system state and localized labels from useTheme into aria-label and custom tooltip', () => {
    renderState.onClient = true;
    nextraTheme.theme = 'system';
    nextraTheme.resolvedTheme = 'dark';
    nextraTheme.systemTheme = 'dark';

    const html = renderToStaticMarkup(createElement(NavbarThemeSwitch, { labels: docsLabels.en.themeState }));
    expect(html).toContain('tuwa-theme-switch__system');
    expect(html).toContain('aria-label="Theme: follows system (dark)"');
    expect(html).toContain('tuwa-theme-switch__tooltip-dot');
    expect(html).toContain('Theme: follows system (dark)</span>');
    expect(html).not.toMatch(/<button[^>]*\btitle=/);

    nextraTheme.theme = 'light';
    nextraTheme.resolvedTheme = 'light';
    const manualHtml = renderToStaticMarkup(createElement(NavbarThemeSwitch, { labels: docsLabels.uk.themeState }));
    expect(manualHtml).not.toContain('tuwa-theme-switch__system');
    expect(manualHtml).not.toContain('tuwa-theme-switch__tooltip-dot');
    expect(manualHtml).toContain(`aria-label="${docsLabels.uk.themeState.light}"`);
    expect(manualHtml).toContain(`${docsLabels.uk.themeState.light}</span>`);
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

describe('monitor badge tile, tooltip styles, and reduced motion', () => {
  it.each([
    ['source', 'src/styles/site.css'],
    ['dist site.css', 'dist/site.css'],
    ['dist index.css', 'dist/index.css'],
  ])('styles the 7x6 framed paper SVG monitor tile and pure-CSS right-aligned tooltip (%s)', (_, file) => {
    const css = readUi(file);
    expect(css).toMatch(/\.tuwa-theme-switch-wrap\s*\{[^}]*position:\s*relative/);
    expect(css).toMatch(/\.tuwa-theme-switch__system\s*\{[^}]*--badge-step:\s*2px;[^}]*--badge-pad:\s*2px;/);
    expect(css).toMatch(
      /\.tuwa-theme-switch__system\s*\{[^}]*width:\s*calc\(var\(--badge-step\)\s*\*\s*7\);[^}]*height:\s*calc\(var\(--badge-step\)\s*\*\s*6\);/,
    );
    expect(css).toMatch(/\.tuwa-theme-switch__system\s*\{[^}]*border:\s*1px solid var\(--tuwa-border-primary\)/);
    expect(css).toMatch(/\.tuwa-theme-switch__system\s*\{[^}]*background:\s*var\(--tuwa-bg-primary\)/);
    expect(css).toMatch(/\.tuwa-theme-switch__system\s*\{[^}]*color:\s*var\(--pixel\)/);
    expect(css).toMatch(
      /\.tuwa-theme-switch__system-svg\s*\{[^}]*display:\s*block;[^}]*width:\s*100%;[^}]*height:\s*100%;[^}]*overflow:\s*visible/,
    );
    expect(css).toMatch(/\.tuwa-theme-switch__system-pixel\s*\{[^}]*transition:\s*fill 300ms ease/);
    expect(css).toMatch(/\.tuwa-theme-switch__tooltip\s*\{[^}]*top:\s*calc\(100%\s*\+\s*8px\);[^}]*right:\s*0;/);
    expect(css).toMatch(/\.tuwa-theme-switch__tooltip:{1,2}before\s*\{[^}]*height:\s*8px/);
    expect(css).toMatch(/\.tuwa-theme-switch__tooltip-dot\s*\{[^}]*width:\s*6px;[^}]*height:\s*6px;/);
    // The desktop 26px knob override must appear after the base mobile rule so CSS cascade applies it
    const baseIndex = css.indexOf('.tuwa-theme-switch__system {');
    const desktopIndex = css.indexOf('--badge-step: 1.5px;', baseIndex);
    expect(baseIndex).toBeGreaterThan(-1);
    expect(desktopIndex).toBeGreaterThan(baseIndex);
    expect(css.slice(desktopIndex, desktopIndex + 60)).toContain('--badge-pad: 1.5px;');
  });

  it('animates pixel fly-in on enter and 200ms fade-out on manual leave', () => {
    const css = readUi('src/styles/site.css');
    expect(css).toMatch(
      /\.tuwa-theme-switch__system--enter\s+\.tuwa-theme-switch__system-pixel\s*\{[^}]*animation:\s*tuwa-system-pixel-in/,
    );
    expect(css).toMatch(/\.tuwa-theme-switch__system--leave\s*\{[^}]*animation:\s*tuwa-system-fade-out\s+200ms/);
  });

  it('disables badge and tooltip motion under prefers-reduced-motion: reduce', () => {
    const css = readUi('src/styles/site.css');
    const reducedIndex = css.indexOf(
      '@media (prefers-reduced-motion: reduce)',
      css.indexOf('.tuwa-theme-switch__system'),
    );
    expect(reducedIndex).toBeGreaterThan(-1);
    const reducedBlock = css.slice(reducedIndex, css.indexOf('\n}\n', reducedIndex) + 3);
    expect(reducedBlock).toContain('.tuwa-theme-switch__system');
    expect(reducedBlock).toContain('.tuwa-theme-switch__system--enter .tuwa-theme-switch__system-pixel');
    expect(reducedBlock).toContain('.tuwa-theme-switch__system--leave');
    expect(reducedBlock).toContain('.tuwa-theme-switch__system-pixel');
    expect(reducedBlock).toContain('.tuwa-theme-switch__tooltip');
  });
});
