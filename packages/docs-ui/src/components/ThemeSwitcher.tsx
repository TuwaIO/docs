'use client';

import { type CSSProperties, useEffect, useId, useState, useSyncExternalStore } from 'react';

import { dropAnchor } from '../anchor';
import { cn } from '../cn';
import { SYSTEM_BADGE_PIXELS, type ThemeStateLabels, themeSwitchLabel } from '../theme';

const subscribeNothing = () => () => {};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

/**
 * Props of {@link ThemeSwitcher}.
 */
export interface ThemeSwitcherProps {
  /** The resolved theme of the site; `'dark'` selects the moon, anything else the sun */
  theme: string;
  /** Whether the site follows the operating-system theme; shows the 7 × 6 pixel monitor badge on the knob */
  system?: boolean;
  /** Called when the switch is clicked; switch the theme of the site here (for example with `next-themes`) */
  onToggle: () => void;
  /**
   * Accessible name of the switch button. When omitted, derived from `theme`, `system` and `labels`
   * (e.g. `'Theme: follows system (dark)'`, `'Theme: dark'`, `'Theme: light'`).
   */
  ariaLabel?: string;
  /** Tooltip text rendered in the pure-CSS hover/focus tooltip (defaults to the computed accessible label) */
  title?: string;
  /** Localized state labels used to build the accessible label and tooltip when `ariaLabel` is omitted */
  labels?: ThemeStateLabels;
}

/**
 * A pixel of the 7 × 7 grid; `twinkle` makes it shine on and off after a change (the stars), a corner rounds that
 * corner of the pixel (the disc of the sun, so it reads as a disc).
 */
type Pixel = readonly [x: number, y: number, mark?: 'twinkle' | 'tl' | 'tr' | 'bl' | 'br'];

/** A crescent moon and two stars that twinkle. */
// prettier-ignore
const MOON: Pixel[] = [
  [2, 0], [3, 0], [4, 0],
  [1, 1], [2, 1], [3, 1],
  [0, 2], [1, 2], [2, 2],
  [0, 3], [1, 3], [2, 3],
  [0, 4], [1, 4], [2, 4],
  [1, 5], [2, 5], [3, 5],
  [2, 6], [3, 6], [4, 6],
  [6, 0, 'twinkle'], [5, 3, 'twinkle'],
];

/** The sun: a round disc and eight rays, steady and solid so it reads at a glance in a header. */
// prettier-ignore
const SUN: Pixel[] = [
  [2, 2, 'tl'], [3, 2], [4, 2, 'tr'],
  [2, 3], [3, 3], [4, 3],
  [2, 4, 'bl'], [3, 4], [4, 4, 'br'],
  [3, 0], [5, 1], [6, 3], [5, 5], [3, 6], [1, 5], [0, 3], [1, 1],
];

/** The pixels of both pictures in the order of their angle around the centre, so each pixel travels a short way. */
const byAngle = (pixels: Pixel[]) =>
  [...pixels].sort(([ax, ay], [bx, by]) => Math.atan2(ay - 3, ax - 3) - Math.atan2(by - 3, bx - 3));
const MOON_PATH = byAngle(MOON);
const SUN_PATH = byAngle(SUN);
const COUNT = Math.max(MOON_PATH.length, SUN_PATH.length);

/**
 * A light/dark switch in the cosmic manner of TUWA: a knob that slides with a spring and stretches on its way; on it a
 * pixel crescent moon with stars in the dark and a solid pixel sun with a round disc and a warm halo in the light, each
 * pixel travelling to its place when the theme changes; for about two seconds after a change the stars dim and shine
 * once and a satellite or a planet passes slowly on its orbit, then all is still (it sits in a header); a glow along an
 * edge of the knob, the accent under it in the dark and warm amber over it in the light.
 *
 * When `system` is true (following the operating-system theme without a third slider stop or a separate storage key), a
 * framed 7 × 6 pixel monitor badge sits at the bottom-right corner of the knob in `var(--pixel)`: its 22 pixels fly in
 * with the sun/moon when returning to system mode, fade out in 200ms when switching to a manual theme, and
 * appear/disappear without motion under `prefers-reduced-motion: reduce`.
 *
 * A pure-CSS paper-and-ink tooltip (`role="tooltip"`, linked via `aria-describedby`) appears immediately on hover or
 * keyboard focus without a native HTML `title` attribute, supports hovering over the tooltip itself, and dismisses on
 * `Escape` (WCAG 1.4.13).
 *
 * Flat, in the TUWA style: the borders, backgrounds and radius of the theme. Only CSS (`site.css`), nothing to install;
 * still at once for reduced motion. It stores no theme itself: pass the resolved theme, whether system mode is active,
 * and a toggle callback. A click removes the anchor (`#…`) from the address, keeping the page where it is (it replaces
 * the current entry of the browser history). While the page hydrates it renders an invisible placeholder of the same
 * size, so the server output does not depend on the theme; rendered on the client (as after a change of language) it
 * shows at once.
 *
 * @param props - See {@link ThemeSwitcherProps}.
 * @returns The switch button and its tooltip wrapper.
 */
export function ThemeSwitcher({ theme, system = false, onToggle, ariaLabel, title, labels }: ThemeSwitcherProps) {
  // A placeholder only while the page hydrates: a switch rendered on the client (the next page after a language
  // change, a separate root layout) shows at once, with nothing blinking
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  const tooltipId = useId();
  // The first render places the knob without moving it; the moves of later toggles play
  const [moved, setMoved] = useState(false);
  // WCAG 1.4.13: Escape dismisses the hover/focus tooltip until pointer leaves or focus blurs
  const [tooltipDismissed, setTooltipDismissed] = useState(false);
  // The pointer is over the switch or its tooltip
  const [hovered, setHovered] = useState(false);
  // Track transitions into and out of system mode so the monitor badge flies in on return and fades out over 200ms
  const [prevSystem, setPrevSystem] = useState(system);
  const [badgePhase, setBadgePhase] = useState<'idle' | 'entering' | 'leaving'>('idle');

  if (prevSystem !== system) {
    setPrevSystem(system);
    if (system) {
      setBadgePhase('entering');
    } else if (!prefersReducedMotion()) {
      setBadgePhase('leaving');
    } else {
      setBadgePhase('idle');
    }
  }

  // A key reaches the switch only while it has the focus: under the pointer alone the page is listened to
  useEffect(() => {
    if (!hovered) return;
    const dismissOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setTooltipDismissed(true);
    document.addEventListener('keydown', dismissOnEscape);
    return () => document.removeEventListener('keydown', dismissOnEscape);
  }, [hovered]);

  useEffect(() => {
    if (badgePhase !== 'leaving') return;
    // Safety cleanup if animationend does not fire (for example when reduced motion is enabled mid-fade)
    const timer = window.setTimeout(() => setBadgePhase('idle'), 220);
    return () => window.clearTimeout(timer);
  }, [badgePhase]);

  if (!mounted) {
    return <div aria-hidden className="tuwa-theme-switch tuwa-theme-switch--placeholder" />;
  }

  const isDark = theme === 'dark';
  const pixels = isDark ? MOON_PATH : SUN_PATH;
  const computedLabel = ariaLabel ?? themeSwitchLabel(theme, system, labels);
  const tooltipText = title ?? computedLabel;
  const showBadge = system || badgePhase === 'leaving';

  return (
    <span
      className={
        tooltipDismissed ? 'tuwa-theme-switch-wrap tuwa-theme-switch-wrap--dismissed' : 'tuwa-theme-switch-wrap'
      }
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setTooltipDismissed(false);
      }}
    >
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={computedLabel}
        aria-describedby={tooltipId}
        onBlur={() => {
          // Under a resting pointer the tooltip would come back as the focus goes on
          if (!hovered) setTooltipDismissed(false);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setTooltipDismissed(true);
        }}
        onClick={() => {
          setMoved(true);
          // A change of the theme leaves the page where it is, without the anchor a link of the page opened
          dropAnchor();
          onToggle();
        }}
        className={cn(
          'tuwa-theme-switch tuwa-switch-appear',
          isDark ? 'tuwa-theme-switch--dark' : 'tuwa-theme-switch--light',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'tuwa-theme-switch__knob',
            moved && (isDark ? 'tuwa-theme-switch__knob--to-dark' : 'tuwa-theme-switch__knob--to-light'),
          )}
        >
          <span className="tuwa-theme-switch__glow tuwa-theme-switch__glow--top" />
          <span className="tuwa-theme-switch__glow tuwa-theme-switch__glow--bottom" />
          <span className="tuwa-theme-switch__pixels">
            {Array.from({ length: COUNT }, (_, index) => {
              const pixel = pixels[index];
              const mark = pixel?.[2];
              return (
                <span
                  key={index}
                  className={cn(
                    'tuwa-theme-switch__pixel',
                    mark === 'twinkle' && 'tuwa-theme-switch__pixel--twinkle',
                    mark && mark !== 'twinkle' && `tuwa-theme-switch__pixel--${mark}`,
                  )}
                  style={
                    {
                      '--x': pixel ? pixel[0] : 3,
                      '--y': pixel ? pixel[1] : 3,
                      '--delay': `${index * 14}ms`,
                      '--twinkle-delay': `${(index % 4) * 600}ms`,
                      opacity: pixel ? 1 : 0,
                    } as CSSProperties
                  }
                />
              );
            })}
          </span>
          {/* A satellite around the moon, a planet around the sun: on a tilted orbit */}
          <span className="tuwa-theme-switch__orbit">
            <span className="tuwa-theme-switch__orbiter" />
          </span>
          {showBadge && (
            <span
              className={cn(
                'tuwa-theme-switch__system',
                badgePhase === 'entering' && 'tuwa-theme-switch__system--enter',
                badgePhase === 'leaving' && 'tuwa-theme-switch__system--leave',
              )}
              onAnimationEnd={badgePhase === 'leaving' ? () => setBadgePhase('idle') : undefined}
            >
              {/* Inline SVG rects avoid Blink subpixel rounding gaps on fractional pixel steps */}
              <svg viewBox="0 0 7 6" aria-hidden="true" className="tuwa-theme-switch__system-svg">
                {SYSTEM_BADGE_PIXELS.map(([x, y], index) => (
                  <rect
                    key={index}
                    className="tuwa-theme-switch__system-pixel"
                    x={x}
                    y={y}
                    width={1.04}
                    height={1.04}
                    fill="currentColor"
                    style={{ '--delay': `${index * 14}ms` } as CSSProperties}
                  />
                ))}
              </svg>
            </span>
          )}
        </span>
      </button>
      <span id={tooltipId} role="tooltip" className="tuwa-theme-switch__tooltip">
        {system && <span aria-hidden className="tuwa-theme-switch__tooltip-dot" />}
        {tooltipText}
      </span>
    </span>
  );
}
