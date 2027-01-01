'use client';

import { useI18n } from '@/i18n';
import type { Mark } from '@/lib/comparisons';

import { useComparison } from './ComparisonContext';

/**
 * A comparison mark, in paper and ink: a square that is as full as the criterion is met. `yes` is a square of ink with
 * a check, `partial` a square half of ink, `no` an empty square with a dash. `undocumented` has no square, only the dash:
 * nothing is known, and it cannot be taken for a `no`. The mark is read out as text.
 *
 * @param props.mark - The mark.
 * @param props.className - Size classes (default: 16px, on whole pixels).
 * @returns The mark.
 */
export function MarkIcon({ mark, className = 'h-4 w-4' }: { mark: Mark; className?: string }) {
  const { t } = useI18n();
  const labels: Record<Mark, string> = {
    yes: t.common.yes,
    partial: t.common.partial,
    no: t.common.no,
    undocumented: t.common.undocumented,
  };
  return (
    <span className="inline-flex shrink-0 align-middle">
      <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
        {mark === 'yes' && (
          <>
            <rect x="1" y="1" width="14" height="14" className="fill-[var(--tuwa-text-primary)]" />
            <path
              d="M4.5 8.4l2.4 2.4 4.6-5.4"
              fill="none"
              className="stroke-[var(--tuwa-docs-raised)]"
              strokeWidth="2"
              strokeLinecap="square"
            />
          </>
        )}
        {mark === 'partial' && (
          <>
            <rect
              x="1.5"
              y="1.5"
              width="13"
              height="13"
              fill="none"
              className="stroke-[var(--tuwa-text-primary)]"
              shapeRendering="crispEdges"
            />
            <rect x="1" y="1" width="7" height="14" className="fill-[var(--tuwa-text-primary)]" />
          </>
        )}
        {mark === 'no' && (
          <>
            <rect
              x="1.5"
              y="1.5"
              width="13"
              height="13"
              fill="none"
              className="stroke-[var(--tuwa-border-strong)]"
              shapeRendering="crispEdges"
            />
            <rect x="5" y="7" width="6" height="2" className="fill-[var(--tuwa-text-secondary)]" />
          </>
        )}
        {mark === 'undocumented' && (
          <rect x="4" y="7" width="8" height="2" className="fill-[var(--tuwa-text-secondary)]" />
        )}
      </svg>
      <span className="sr-only">{labels[mark]}</span>
    </span>
  );
}

/** Forbids a line break where it stands, and shows nothing. */
const WORD_JOINER = '\u2060';

/**
 * A footnote link to a source in the numbered list at the end of the page. A line never breaks between the last word of a
 * note and the number, which would then stand on a line of its own.
 *
 * @param props.url - Source URL, shown as the link title.
 * @returns The link.
 */
export function SourceRef({ url }: { url: string }) {
  const index = useComparison().sourceNumber(url);
  return (
    <a
      href={`#source-${index}`}
      title={url}
      className="ml-0.5 align-super font-mono text-[10px] text-[var(--tuwa-text-secondary)] no-underline hover:text-[var(--tuwa-text-accent)]"
    >
      {WORD_JOINER}[{index}]
    </a>
  );
}
