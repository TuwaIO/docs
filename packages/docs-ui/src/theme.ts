/**
 * Theme helpers and pixel geometry shared by {@link ThemeSwitcher} and {@link NavbarThemeSwitch}. Pure TypeScript
 * without React so both client components and server/test modules can import them without side effects.
 */

/** A resolved visual theme rendered on screen. */
export type ResolvedTheme = 'light' | 'dark';

/** A stored theme preference in `next-themes` (`'system'` follows the operating system). */
export type ThemePreference = ResolvedTheme | 'system';

/**
 * Localized accessible names and tooltips for the four states of {@link ThemeSwitcher}.
 */
export interface ThemeStateLabels {
  /** Following the OS theme while resolved to dark. */
  systemDark: string;
  /** Following the OS theme while resolved to light. */
  systemLight: string;
  /** Manually pinned to dark. */
  dark: string;
  /** Manually pinned to light. */
  light: string;
}

/**
 * Default English state labels for {@link ThemeSwitcher}.
 */
export const DEFAULT_THEME_LABELS: Readonly<ThemeStateLabels> = {
  systemDark: 'Theme: follows system (dark)',
  systemLight: 'Theme: follows system (light)',
  dark: 'Theme: dark',
  light: 'Theme: light',
};

/**
 * 7 × 6 pixel bitmap of the desktop monitor badge rendered on the bottom-right corner of the theme knob while
 * following the system theme (`#` = lit pixel, `.` = empty; 22 lit pixels).
 */
export const SYSTEM_BADGE_ROWS = ['#######', '#.....#', '#.....#', '#######', '...#...', '..###..'] as const;

/** A single coordinate on the 7 × 6 system badge pixel grid. */
export type BadgePixel = readonly [x: number, y: number];

/**
 * The 22 lit pixels of the monitor badge, ordered by angle around the grid centre `(3, 2.5)` so each pixel travels
 * along a short, consistent stagger path when switching into system mode.
 */
export const SYSTEM_BADGE_PIXELS: readonly BadgePixel[] = SYSTEM_BADGE_ROWS.flatMap((row, y) =>
  [...row].flatMap((cell, x) => (cell === '#' ? ([[x, y]] as const) : [])),
).sort(([ax, ay], [bx, by]) => Math.atan2(ay - 2.5, ax - 3) - Math.atan2(by - 2.5, bx - 3));

/**
 * Computes the next `next-themes` preference when the two-state theme switch is toggled.
 *
 * Clicking toward the side that matches the current operating-system theme returns to `'system'` instead of adding a
 * third slider stop or a separate storage key; clicking toward the opposite side pins that explicit theme.
 *
 * @param resolvedTheme - The currently rendered theme (`'dark'` or `'light'`).
 * @param systemTheme - The current OS theme (`'dark'`, `'light'`, or `undefined` when unavailable).
 * @returns The next preference to pass to `setTheme`.
 */
export function nextThemeValue(resolvedTheme: string | undefined, systemTheme?: string | undefined): ThemePreference {
  const next: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
  return systemTheme && next === systemTheme ? 'system' : next;
}

/**
 * Builds the accessible `aria-label` and `title` describing the current theme switch state.
 *
 * @param resolvedTheme - The currently rendered theme (`'dark'` or anything else for light).
 * @param system - Whether the preference is `'system'` (following the OS theme).
 * @param labels - Localized state labels (default: {@link DEFAULT_THEME_LABELS}).
 * @returns State label string (e.g. `'Theme: follows system (dark)'`, `'Theme: dark'`, `'Theme: light'`).
 */
export function themeSwitchLabel(
  resolvedTheme: string,
  system = false,
  labels: ThemeStateLabels = DEFAULT_THEME_LABELS,
): string {
  const isDark = resolvedTheme === 'dark';
  if (system) return isDark ? labels.systemDark : labels.systemLight;
  return isDark ? labels.dark : labels.light;
}
