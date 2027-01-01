'use client';

import { type ReactNode, useMemo, useState } from 'react';

import { type Comparison, sourceIndex } from '@/lib/comparisons';
import type { ComparisonTexts } from '@/lib/comparisons/texts';

import { ComparisonContext, type ComparisonView } from './ComparisonContext';

/**
 * Gives the parts of a comparison page what they show. The names, the notes and the descriptions come from the texts of
 * the language, else from the data, where they are in English.
 *
 * @param props.comparison - The data of the page.
 * @param props.texts - Its texts in the language of the reader.
 * @param props.children - The page.
 * @returns The page with its comparison.
 */
export function ComparisonProvider({
  comparison,
  texts,
  children,
}: {
  comparison: Comparison;
  texts: ComparisonTexts;
  children: ReactNode;
}) {
  const [selectedId, select] = useState(comparison.defaultProduct);

  const view = useMemo<ComparisonView>(() => {
    const sources = sourceIndex(comparison);
    return {
      comparison,
      texts,
      selected: comparison.competitors.find((product) => product.id === selectedId) ?? comparison.competitors[0]!,
      select,
      sourceNumber: (url) => sources.get(url) ?? 0,
      axisText: (axis) => texts.axes?.[axis.id] ?? axis,
      criterionText: (criterion) => texts.criteriaTexts?.[criterion.id] ?? criterion,
      segmentLabel: (segment) => texts.segments?.[segment.id] ?? segment.label,
      productText: (product) => texts.products?.[product.id] ?? { ...product, pricingText: product.pricing.text },
      noteOf: (product, criterion) =>
        texts.products?.[product.id]?.facts[criterion.id] ?? product.facts[criterion.id]!.note,
      howOf: (row) => texts.costs?.how?.[row.id] ?? row.how,
    };
  }, [comparison, texts, selectedId]);

  return <ComparisonContext value={view}>{children}</ComparisonContext>;
}
