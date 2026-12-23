'use client';

import { ChevronDownIcon } from '@tuwaio/sdk/nova-icons/24/outline';
import { useEffect } from 'react';

import { formatLabel, useI18n } from '@/i18n';
import { formatCheckDate, fullNameOf, MARKS, sourcesByProduct, verifiedAsOf } from '@/lib/comparisons';

import { useComparison } from './ComparisonContext';
import { capsClassName, frameClassName, noteClassName } from './comparisonStyles';
import { MarkIcon } from './MarkIcon';

const ISSUE_URL = 'https://github.com/TuwaIO/docs/issues/new?title=Comparisons%3A%20correction';

const lineClassName = 'border-[var(--tuwa-border-primary)]';
const linkClassName = 'text-[var(--tuwa-text-accent)] underline decoration-1 underline-offset-[3px]';

/**
 * Opens the group that holds the source an address names (`#source-12`), before the browser goes to it, and marks that
 * source: a group has up to eighteen of them, and `:target` stays empty after a click in some browsers.
 */
function showSource(hash: string) {
  const source = /^#source-\d+$/.test(hash) ? document.getElementById(hash.slice(1)) : null;
  const group = source?.closest('details');
  if (!source || !group) return;
  group.open = true;
  document.querySelector('[data-cited]')?.removeAttribute('data-cited');
  source.setAttribute('data-cited', '');
}

/**
 * How the radar is computed, what the marks mean, who wrote the page and the sources its footnotes point to, in paper and
 * ink: two cells in one frame, on a shared line of 1px from 1024px; the note on the page in a frame with a strip of the
 * accent, with no tint. The sources are folded by product, as there may be a hundred and a half of them.
 *
 * Side effects: listens for clicks on the footnotes of the page, and opens and marks the source a footnote or the address
 * of the page points to.
 *
 * @returns The two cells.
 */
export function Methodology() {
  const { locale, t } = useI18n();
  const { comparison, texts } = useComparison();
  const perAxis = comparison.criteria.length / comparison.axes.length;
  const extra = t.ui.comparisonsExtra;
  const { disclaimer } = t.comparisons;
  const { method } = texts;
  const heading = `m-0 text-[var(--tuwa-text-primary)] ${capsClassName}`;

  useEffect(() => {
    showSource(window.location.hash);
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href^="#source-"]') : null;
      if (link) showSource(link.getAttribute('href')!);
    };
    // On the way down: whoever scrolls to the source finds it in an open group
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return (
    <div className={`grid grid-cols-1 lg:grid-cols-2 ${frameClassName}`}>
      <div className="flex flex-col gap-6 p-5 text-sm leading-normal text-[var(--tuwa-text-secondary)] md:p-6">
        <div>
          <h3 className={heading}>{extra.scoringHeading}</h3>
          <p className="m-0 mt-2.5">
            {formatLabel(extra.scoringBodyPart1, { count: perAxis })}
            <code className="font-mono text-[13px] text-[var(--tuwa-text-primary)]">
              (met + ½ · partial) ÷ {perAxis} × 100
            </code>
            {extra.scoringBodyPart2}
          </p>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0 text-[13px]">
          {MARKS.map((mark) => (
            <li key={mark} className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex">
                <MarkIcon mark={mark} />
              </span>
              <span>
                <strong className="text-[var(--tuwa-text-primary)]">{method.marks[mark].lead}</strong>
                {method.marks[mark].body}
              </span>
            </li>
          ))}
        </ul>
        <p className="m-0">
          {method.data.part1}
          <a href={comparison.dataUrl} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            {method.data.link}
          </a>
          {method.data.part2}
        </p>
        <div>
          <h3 className={heading}>{method.whatWeCompare.heading}</h3>
          <p className="m-0 mt-2.5">{method.whatWeCompare.body}</p>
        </div>
        <div className={`text-[13px] ${noteClassName}`}>
          <p className={heading}>{disclaimer.title}</p>
          <p className="m-0 mt-2">
            {formatLabel(disclaimer.part1, { date: formatCheckDate(verifiedAsOf(comparison), locale) })}
            <a href={ISSUE_URL} target="_blank" rel="noopener noreferrer" className={linkClassName}>
              {disclaimer.issueLink}
            </a>
            {disclaimer.part2}
            <a href={`mailto:${disclaimer.email}`} className={linkClassName}>
              {disclaimer.email}
            </a>
            {disclaimer.part3}
          </p>
        </div>
      </div>

      <div className={`border-t p-5 md:p-6 lg:border-t-0 lg:border-l ${lineClassName}`}>
        <h3 id="sources" className={heading}>
          {extra.sourcesHeading}
        </h3>
        <div className={`mt-4 border-t ${lineClassName}`}>
          {sourcesByProduct(comparison)
            .filter(({ sources }) => sources.length > 0)
            .map(({ product, sources }) => (
              // Chrome opens the group an address points into on its own, before the page is hydrated
              <details key={product.id} suppressHydrationWarning className={`group border-b ${lineClassName}`}>
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 font-mono text-[13px] leading-[1.35] text-[var(--tuwa-text-primary)] transition-colors hover:text-[var(--tuwa-text-accent)] [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1 font-bold">{fullNameOf(product)}</span>
                  <span className="text-[var(--tuwa-text-secondary)]">{sources.length}</span>
                  <ChevronDownIcon
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[var(--tuwa-text-secondary)] transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  />
                </summary>
                <ol className="m-0 flex list-none flex-col gap-2 pt-1 pr-0 pb-4 pl-0 text-[13px] leading-[1.4]">
                  {sources.map(({ url, index }) => (
                    <li key={url} id={`source-${index}`} className="group/source flex scroll-mt-[120px] gap-2.5">
                      <span className="w-8 shrink-0 text-right font-mono text-xs text-[var(--tuwa-text-secondary)] group-data-[cited]/source:font-bold group-data-[cited]/source:text-[var(--tuwa-text-accent)]">
                        [{index}]
                      </span>
                      <SourceLink url={url} />
                    </li>
                  ))}
                </ol>
              </details>
            ))}
        </div>
      </div>
    </div>
  );
}

/** A source by its address: the host in ink, then the path with its anchor, which breaks between its segments. */
function SourceLink({ url }: { url: string }) {
  const { hostname, pathname, search, hash } = new URL(url);
  const rest = `${pathname}${search}${hash}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="min-w-0 text-[var(--tuwa-text-secondary)] transition-colors [overflow-wrap:anywhere] hover:text-[var(--tuwa-text-accent)]"
    >
      <span className="text-[var(--tuwa-text-primary)] group-data-[cited]/source:text-[var(--tuwa-text-accent)]">
        {hostname.replace(/^www\./, '')}
      </span>
      {rest === '/'
        ? ''
        : rest
            .split('/')
            .slice(1)
            .map((segment, index) => (
              <span key={index}>
                /<wbr />
                {segment}
              </span>
            ))}
    </a>
  );
}
