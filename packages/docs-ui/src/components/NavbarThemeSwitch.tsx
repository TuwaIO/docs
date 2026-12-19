'use client';

import { useTheme } from 'nextra-theme-docs';

import { nextThemeValue, type ThemeStateLabels, themeSwitchLabel } from '../theme';
import { ThemeSwitcher } from './ThemeSwitcher';

/**
 * The theme switch of the Nextra navbar of a TUWA documentation site, after the language switch: the docs-ui
 * {@link ThemeSwitcher}, wired to the theme of the page through the `next-themes` hook that `nextra-theme-docs`
 * re-exports, so docs-ui needs no peer of its own for it. Nextra's own Light / Dark / System select is turned off
 * (`darkMode: false`), so the page has one theme switch, in the header, as on the hub and the website. A first visit
 * follows the system theme; clicking the side that matches the current OS theme returns to `'system'` with no third
 * slider stop and no extra storage key.
 *
 * @param props - Accessible naming options for the switch.
 * @param props.ariaLabel - Fallback accessible name when `labels` is not provided.
 * @param props.labels - Localized state labels for system dark/light and manual dark/light.
 * @returns The switch.
 * @internal
 */
export function NavbarThemeSwitch({ ariaLabel, labels }: { ariaLabel?: string; labels?: ThemeStateLabels }) {
  const { theme, resolvedTheme, systemTheme, setTheme } = useTheme();
  const resolved = resolvedTheme ?? 'light';
  const isSystem = theme === 'system';
  const computedLabel = labels
    ? themeSwitchLabel(resolved, isSystem, labels)
    : (ariaLabel ?? themeSwitchLabel(resolved, isSystem));

  return (
    <ThemeSwitcher
      theme={resolved}
      system={isSystem}
      onToggle={() => setTheme(nextThemeValue(resolved, systemTheme))}
      ariaLabel={computedLabel}
      title={computedLabel}
    />
  );
}
