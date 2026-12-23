'use client';

import { ChevronDownIcon } from '@tuwaio/sdk/nova-icons/24/outline';
import { useId } from 'react';

import { formatLabel, useI18n } from '@/i18n';
import { axisScore, MARKS, type Product, productsOf, shortNameOf } from '@/lib/comparisons';
import { formatPlural } from '@/lib/plural';

import { useComparison } from './ComparisonContext';
import { capsClassName, frameClassName } from './comparisonStyles';
import { MarkIcon, SourceRef } from './MarkIcon';

const lineClassName = 'border-[var(--tuwa-border-primary)]';
/** The column of TUWA: a breath of ink over the paper of the table. */
const tuwaClassName = 'bg-[color-mix(in_srgb,var(--tuwa-text-primary)_4%,transparent)]';
/** The same on a head that sticks: opaque, as the table scrolls under it. */
const tuwaHeadClassName = 'bg-[color-mix(in_srgb,var(--tuwa-text-primary)_4%,var(--tuwa-docs-raised))]';
/** The column of the criteria: between 768 and 1023px the table scrolls sideways under it. */
const pinnedClassName = 'md:max-lg:sticky md:max-lg:left-0 md:max-lg:z-10';

/**
 * Every criterion against every product, in paper and ink: a table on shared lines of 1px in a frame. The rows of the axes
 * show the scores on sunken paper, the rows of the criteria the marks with the note as a tooltip and a footnote to the
 * source; the column of TUWA has a breath of ink and its head the accent, and a stronger line stands before each segment.
 * What the marks mean stands right over the table: a dash in a square and a dash alone look alike, and the second one says
 * nothing about the product.
 *
 * From 1024px every column fits and the head sticks under the bar of the section. Between 768 and 1023px the table scrolls
 * inside its frame, with the column of the criteria pinned. Below 768px it shows TUWA beside one product, picked in the
 * list above it; the other columns stay in the page, out of sight, for search engines.
 *
 * @returns The table.
 */
export function CriteriaMatrix() {
  const { locale, t } = useI18n();
  const { comparison, texts, selected, select, axisText, criterionText, segmentLabel, noteOf } = useComparison();
  const pickerId = useId();
  const { matrix } = t.comparisons;
  const extra = t.ui.comparisonsExtra;
  const products = productsOf(comparison);

  /** What a cell takes from its column: whether phones show it, and the line before a segment. */
  const columnClassName = (product: Product, index: number) => {
    const opensSegment = index > 0 && product.segment !== products[index - 1]!.segment;
    return `${product.id === comparison.tuwa.id || product.id === selected.id ? '' : 'max-md:hidden'} ${opensSegment ? 'md:border-l-[var(--tuwa-border-strong)]' : ''}`;
  };

  return (
    <div className={frameClassName}>
      <div className={`border-b px-3 pt-3.5 pb-4 md:hidden ${lineClassName}`}>
        <label htmlFor={pickerId} className={`block text-[var(--tuwa-text-secondary)] ${capsClassName}`}>
          {extra.compareTuwaWith}
        </label>
        {/* Letters of 16px: iOS zooms into a field with smaller ones. A chevron in place of the native arrow: WebKit rounds
            the corners of a native list, whatever its styles say */}
        <span className="relative mt-2.5 block">
          <select
            id={pickerId}
            value={selected.id}
            onChange={(event) => select(event.target.value)}
            className="h-11 w-full cursor-pointer appearance-none border border-[var(--tuwa-border-strong)] bg-[var(--tuwa-docs-raised)] pr-10 pl-3 text-base text-[var(--tuwa-text-primary)]"
          >
            {comparison.segments.map((segment) => (
              <optgroup key={segment.id} label={segmentLabel(segment)}>
                {comparison.competitors
                  .filter((product) => product.segment === segment.id)
                  .map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <ChevronDownIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--tuwa-text-secondary)]"
          />
        </span>
      </div>
      <ul
        className={`m-0 flex list-none flex-wrap gap-x-5 gap-y-2 border-b px-3 py-3 text-[13px] leading-[1.35] text-[var(--tuwa-text-primary)] md:px-4 ${lineClassName}`}
      >
        {MARKS.map((mark) => (
          <li key={mark} className="flex items-center gap-2">
            <MarkIcon mark={mark} />
            {texts.method.marks[mark].lead.replace(/[:：]$/, '')}
          </li>
        ))}
      </ul>
      {/* `relative`: the marks carry their meaning as text set out of sight (`sr-only`, placed absolutely). Without a
          positioned box here that text is placed from the page, outside this scroller, and the page scrolls sideways
          as far as the last column */}
      <div className="relative overflow-x-auto lg:overflow-visible">
        {/* Separate borders: with collapsed ones the lines stay behind when the head sticks */}
        <table className="w-full border-separate border-spacing-0 text-xs max-md:table-fixed md:min-w-[860px] lg:min-w-0">
          <caption className="sr-only">
            {formatLabel(matrix.caption, {
              products: formatPlural(extra.productsCount, comparison.competitors.length, locale),
              criteria: formatPlural(extra.criteriaCount, comparison.criteria.length, locale),
            })}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className={`border-b bg-[var(--tuwa-docs-raised)] px-3 py-3.5 text-left text-[var(--tuwa-text-secondary)] md:w-[180px] md:px-4 lg:sticky lg:top-[104px] lg:z-20 lg:w-[172px] xl:w-[212px] ${pinnedClassName} ${lineClassName} ${capsClassName}`}
              >
                {matrix.criterionColumn}
              </th>
              {products.map((product, index) => {
                const isTuwa = product.id === comparison.tuwa.id;
                return (
                  <th
                    key={product.id}
                    scope="col"
                    className={`border-b border-l px-1.5 py-3.5 text-center font-mono text-[11px] font-bold uppercase leading-[1.35] tracking-normal md:px-2 md:tracking-[0.06em] lg:sticky lg:top-[104px] lg:z-20 ${isTuwa ? 'max-md:w-[60px]' : 'max-md:w-[88px]'} ${lineClassName} ${columnClassName(product, index)} ${isTuwa ? `text-[var(--tuwa-text-accent)] ${tuwaHeadClassName}` : 'bg-[var(--tuwa-docs-raised)] text-[var(--tuwa-text-secondary)]'}`}
                  >
                    <span className="md:hidden">{shortNameOf(product)}</span>
                    <span className="max-md:hidden">{product.name}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          {comparison.axes.map((axis) => (
            <tbody key={axis.id}>
              <tr>
                <th
                  scope="rowgroup"
                  // Tighter letters on the narrowest phones, as in the tabs of the radar: the longest word of an axis
                  // (Ukrainian, 17 letters) ran into the column of TUWA
                  className={`border-b bg-[var(--tuwa-docs-sunken)] px-3 py-2.5 text-left text-[var(--tuwa-text-primary)] max-[374px]:tracking-[0.04em] md:px-4 ${pinnedClassName} ${lineClassName} ${capsClassName}`}
                >
                  {axisText(axis).label}
                </th>
                {products.map((product, index) => (
                  <td
                    key={product.id}
                    className={`border-b border-l bg-[var(--tuwa-docs-sunken)] px-1.5 py-2.5 text-center font-mono font-bold md:px-2 ${lineClassName} ${columnClassName(product, index)} ${product.id === comparison.tuwa.id ? 'text-[var(--tuwa-text-accent)]' : 'text-[var(--tuwa-text-primary)]'}`}
                  >
                    {axisScore(comparison, product, axis.id)}
                  </td>
                ))}
              </tr>
              {comparison.criteria
                .filter((criterion) => criterion.axis === axis.id)
                .map((criterion) => (
                  <tr key={criterion.id} className="[tbody:last-child>&:last-child>*]:border-b-0">
                    <th
                      scope="row"
                      className={`border-b bg-[var(--tuwa-docs-raised)] px-3 py-3 text-left text-[13px] leading-[1.35] font-normal text-[var(--tuwa-text-secondary)] md:px-4 ${pinnedClassName} ${lineClassName}`}
                    >
                      {criterionText(criterion).label}
                    </th>
                    {products.map((product, index) => {
                      const item = product.facts[criterion.id]!;
                      return (
                        <td
                          key={product.id}
                          title={`${product.name}: ${noteOf(product, criterion)}`}
                          className={`border-b border-l px-1.5 py-3 text-center whitespace-nowrap md:px-2 ${lineClassName} ${columnClassName(product, index)} ${product.id === comparison.tuwa.id ? tuwaClassName : ''}`}
                        >
                          <MarkIcon mark={item.mark} />
                          <SourceRef url={item.sourceUrl} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}
