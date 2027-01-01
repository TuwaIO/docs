import React from 'react';

const LIGHT_LOGO_URL = 'https://tuwa.io/brand/logo_v2.svg';
const DARK_LOGO_URL = 'https://tuwa.io/brand/logo_glow.svg';
/** How wide the logo is for its height, in the units of its files. */
const LOGO_RATIO = 50.37 / 16.37;

export interface SiteLogoProps {
  /**
   * Width in pixels. Without it the logo takes the size of the logo of tuwa.io: 110px wide on phones, 126px from 640px.
   */
  width?: number;
  /**
   * Height attribute in pixels: with the width it gives the proportions by which the place of the logo is kept until its
   * file comes. By default that of the logo of TUWA at the width; another image names its own.
   */
  height?: number;
  /** Additional CSS classes for wrapper */
  className?: string;
  /** Light mode logo source (default: https://tuwa.io/brand/logo_v2.svg) */
  lightSrc?: string;
  /** Dark mode logo source (default: https://tuwa.io/brand/logo_glow.svg) */
  darkSrc?: string;
}

/**
 * SiteLogo renders the TUWA brand logo:
 * - Light mode: ink pixel logo with the nodes in the TUWA accent (https://tuwa.io/brand/logo_v2.svg)
 * - Dark mode: cyan pixel logo (https://tuwa.io/brand/logo_glow.svg) with constellation nodes and lines and a soft glow
 *
 * Using standalone <img> tags isolates each SVG document context, completely avoiding
 * WebKit/Safari SVG ID collision and gradient-rendering bugs.
 * Pure presentation element with no event handlers, ensuring it can safely cross Server/Client component boundaries.
 * `tuwa-logo` names it for `LogoMotion`, which makes its pixels tremble under the pointer and fly apart on a press
 * without touching the images or where they come from.
 *
 * The logo keeps its size in a narrow flex row: the images opt out of the `max-width: 100%` of Tailwind's base styles,
 * which let the logo link of the Nextra navbar shrink below the logo, so the logo painted over the next items.
 */
export function SiteLogo({
  width,
  height = Math.round((width ?? 126) / LOGO_RATIO),
  className = '',
  lightSrc = LIGHT_LOGO_URL,
  darkSrc = DARK_LOGO_URL,
}: SiteLogoProps) {
  // A given width is kept, for the headers that size the logo themselves; otherwise the size of the logo of tuwa.io,
  // so the brand reads the same on every TUWA site (at 20px high in the docs navbar it was too small to read)
  const sizeClass =
    width === undefined ? 'tuwadocs:w-[110px] tuwadocs:sm:w-[126px] tuwadocs:h-auto' : 'tuwadocs:h-auto';
  const sizeStyle = width === undefined ? {} : { width: `${width}px`, height: 'auto' };
  return (
    <div
      className={`tuwa-logo tuwadocs:relative tuwadocs:flex tuwadocs:items-center tuwadocs:justify-center tuwadocs:shrink-0 ${className}`}
    >
      {/* Light theme: crisp black logo */}
      <img
        src={lightSrc}
        alt="TUWA"
        width={width ?? 126}
        height={height}
        className={`tuwadocs:block tuwadocs:dark:hidden ${sizeClass} tuwadocs:max-w-none tuwadocs:transition-opacity tuwadocs:duration-300`}
        style={sizeStyle}
        loading="eager"
        decoding="async"
      />
      {/* Dark theme: cyan glowing logo with constellation geometry and drop-shadow glow */}
      <img
        src={darkSrc}
        alt="TUWA"
        width={width ?? 126}
        height={height}
        className={`tuwadocs:hidden tuwadocs:dark:block ${sizeClass} tuwadocs:max-w-none tuwadocs:transition-opacity tuwadocs:duration-300`}
        style={{
          ...sizeStyle,
          // A soft glow, in step with the quiet glows of the header switches; a wide bright halo pulled the eye
          filter: 'drop-shadow(0 0 4px rgba(34, 195, 230, 0.32))',
        }}
        loading="eager"
        decoding="async"
      />
    </div>
  );
}
