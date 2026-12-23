'use client';

import { Fragment } from 'react';

import { formatLabel, useI18n } from '@/i18n';
import { type CostRow, formatCheckDate, formatCost, sumsOf, verifiedAsOf } from '@/lib/comparisons';

import { useComparison } from './ComparisonContext';
import { capsClassName, frameClassName } from './comparisonStyles';
import { SourceRef } from './MarkIcon';

const lineClassName = 'border-[var(--tuwa-border-primary)]';
/** The rows of Quasar: a breath of ink over the paper of the table, as the column of TUWA in the table of criteria. */
const tuwaClassName = 'bg-[color-mix(in_srgb,var(--tuwa-text-primary)_4%,transparent)]';
/** The widths of the three sums: as wide as the longest of them on phones, and with room from 768px. */
const SUM_WIDTHS = ['w-14 md:w-[140px]', 'w-14 md:w-[140px]', 'w-16 md:w-[140px]'];

/**
 * What one payment costs with each product, in paper and ink: a table on shared lines of 1px in a frame, in two groups, as
 * software on your own server and a hosted service are not compared with each other. A product is two rows: its name with
 * the three sums, and under them how they were counted, with the source. A product that publishes no price says so.
 *
 * Nobody is marked as cheaper and nothing is sorted by price: a share is smaller on a small payment, a fixed fee on a large
 * one, and the products do not do the same work for it.
 *
 * @returns The table, or nothing for a comparison without costs.
 */
export function PaymentCosts() {
  const { locale } = useI18n();
  const { comparison, texts, howOf } = useComparison();
  const labels = texts.costs;
  if (!comparison.costs || !labels) return null;
  const groups = [
    { id: 'own-server', name: labels.ownServer },
    { id: 'hosted', name: labels.hosted },
  ] as const;
  const head = `border-b px-2 py-3.5 text-[var(--tuwa-text-secondary)] md:px-4 ${lineClassName} ${capsClassName}`;

  const product = (row: CostRow) => {
    const sums = sumsOf(row);
    const own = row.product === comparison.tuwa.id;
    return (
      <Fragment key={row.id}>
        <tr className={own ? tuwaClassName : undefined}>
          <th
            scope="row"
            className={`px-3 pt-3.5 text-left align-top text-[15px] leading-[1.35] font-medium max-[374px]:pr-0 max-[374px]:text-[13px] md:px-4 ${own ? 'text-[var(--tuwa-text-accent)]' : 'text-[var(--tuwa-text-primary)]'}`}
          >
            {row.name}
          </th>
          {sums ? (
            sums.map((sum, index) => (
              <td
                key={index}
                className={`border-l px-2 pt-3.5 text-right align-top font-mono text-[13px] leading-[1.55] font-bold whitespace-nowrap text-[var(--tuwa-text-primary)] md:px-4 ${lineClassName}`}
              >
                {formatCost(sum)}
              </td>
            ))
          ) : (
            <td
              colSpan={3}
              className={`border-l px-2 pt-3.5 text-right align-top font-mono text-[13px] leading-[1.55] text-[var(--tuwa-text-secondary)] md:px-4 ${lineClassName}`}
            >
              {labels.notPublished}
            </td>
          )}
        </tr>
        {/* The line under the last product of all is that of the note */}
        <tr className={`[tbody:last-child>&:last-child>*]:border-b-0 ${own ? tuwaClassName : ''}`}>
          <td
            colSpan={4}
            className={`border-b px-3 pt-1.5 pb-3.5 text-[13px] leading-normal text-[var(--tuwa-text-secondary)] md:px-4 ${lineClassName}`}
          >
            <span className="block max-w-[720px]">
              {howOf(row)}
              <SourceRef url={row.sourceUrl} />
            </span>
          </td>
        </tr>
      </Fragment>
    );
  };

  return (
    <div className={frameClassName}>
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">{labels.caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={`text-left max-md:pl-3 ${head}`}>
              {labels.product}
            </th>
            {labels.sums.map((sum, index) => (
              <th
                key={sum}
                scope="col"
                className={`border-l text-right whitespace-nowrap ${SUM_WIDTHS[index]} ${head}`}
              >
                {sum}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map(({ id, name }) => (
          <tbody key={id}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={4}
                className={`border-b bg-[var(--tuwa-docs-sunken)] px-3 py-2.5 text-left text-[var(--tuwa-text-primary)] md:px-4 ${lineClassName} ${capsClassName}`}
              >
                {name}
              </th>
            </tr>
            {comparison.costs!.filter((row) => row.group === id).map(product)}
          </tbody>
        ))}
      </table>
      <p
        className={`m-0 border-t px-3 py-3.5 text-[13px] leading-normal text-[var(--tuwa-text-secondary)] md:px-4 ${lineClassName}`}
      >
        {formatLabel(labels.note, { date: formatCheckDate(verifiedAsOf(comparison), locale) })}
      </p>
    </div>
  );
}
