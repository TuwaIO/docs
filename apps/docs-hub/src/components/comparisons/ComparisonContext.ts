'use client';

import { createContext, use } from 'react';

import type { ComparisonProductTranslation } from '@/i18n/types';
import type { Axis, Comparison, CostRow, Criterion, Product, Segment } from '@/lib/comparisons';
import type { ComparisonTexts } from '@/lib/comparisons/texts';

/** A comparison as the parts of its page read it: the data, the texts in the language of the reader and the choice. */
export interface ComparisonView {
  comparison: Comparison;
  texts: ComparisonTexts;
  /** The product laid over TUWA: the chips of the radar and the picker of the table on phones choose the same one */
  selected: Product;
  select: (id: string) => void;
  /** The number of a source in the list at the end of the page */
  sourceNumber: (url: string) => number;
  axisText: (axis: Axis) => { label: string; question: string };
  criterionText: (criterion: Criterion) => { label: string; description: string };
  segmentLabel: (segment: Segment) => string;
  productText: (product: Product) => Omit<ComparisonProductTranslation, 'facts'>;
  noteOf: (product: Product, criterion: Criterion) => string;
  /** How the sums of a row of costs were counted */
  howOf: (row: CostRow) => string;
}

/** The comparison of a page, from `ComparisonProvider`. */
export const ComparisonContext = createContext<ComparisonView | null>(null);

/**
 * The comparison of the page around a part of it.
 *
 * @returns The data, the texts and the chosen product.
 * @throws Error outside `ComparisonProvider`.
 */
export function useComparison(): ComparisonView {
  const view = use(ComparisonContext);
  if (!view) throw new Error('A part of a comparison stands outside ComparisonProvider');
  return view;
}
