import type { Comparison, CostRow, Mark, Product } from './types';

export type { Axis, Comparison, CostRow, Criterion, Fact, Mark, Product, Segment } from './types';

/** The marks in the order the page explains them. */
export const MARKS: readonly Mark[] = ['yes', 'partial', 'no', 'undocumented'];

const MARK_VALUE: Record<Mark, number> = { yes: 1, partial: 0.5, no: 0, undocumented: 0 };

/** TUWA and the other products of a comparison, TUWA first. */
export const productsOf = ({ tuwa, competitors }: Comparison): Product[] => [tuwa, ...competitors];

/** The name of a product where there is room for one word. */
export const shortNameOf = ({ name, shortName }: Product): string => shortName ?? name;

/** The name of a product where the page speaks of what is compared, not of its company. */
export const fullNameOf = ({ name, fullName }: Product): string => fullName ?? name;

/**
 * Score of a product on an axis: the share of the axis criteria it meets, a partial one counting half.
 *
 * @param comparison - The comparison.
 * @param product - The product.
 * @param axis - The id of the axis.
 * @returns A score from 0 to 100, rounded.
 */
export function axisScore(comparison: Comparison, product: Product, axis: string): number {
  const criteria = comparison.criteria.filter((criterion) => criterion.axis === axis);
  const total = criteria.reduce((sum, criterion) => sum + MARK_VALUE[product.facts[criterion.id]?.mark ?? 'no'], 0);
  return Math.round((total / criteria.length) * 100);
}

/** Scores of a product on every axis, in the order of the axes. */
export function productScores(comparison: Comparison, product: Product): number[] {
  return comparison.axes.map((axis) => axisScore(comparison, product, axis.id));
}

/** The oldest `checkedAt` of all facts and prices: the date the whole comparison is verified as of. */
export function verifiedAsOf(comparison: Comparison): string {
  const dates = productsOf(comparison).flatMap((product) => [
    product.pricing.checkedAt,
    ...Object.values(product.facts).map((item) => item.checkedAt),
  ]);
  return dates.sort()[0]!;
}

/** The sources a product is the first to name, each with its number on the page. */
export interface ProductSources {
  product: Product;
  sources: { url: string; index: number }[];
}

/**
 * Every distinct source of a comparison, numbered in the order they first appear (product by product, criterion by
 * criterion, then the price and the costs), under the product that names it first.
 *
 * @param comparison - The comparison.
 * @returns The products with their sources.
 */
export function sourcesByProduct(comparison: Comparison): ProductSources[] {
  const seen = new Set<string>();
  return productsOf(comparison).map((product) => {
    const urls = [
      ...comparison.criteria.map((criterion) => product.facts[criterion.id]?.sourceUrl),
      product.pricing.sourceUrl,
      ...(comparison.costs ?? []).filter((row) => row.product === product.id).map((row) => row.sourceUrl),
    ];
    const sources: ProductSources['sources'] = [];
    for (const url of urls) {
      if (!url || seen.has(url)) continue;
      seen.add(url);
      sources.push({ url, index: seen.size });
    }
    return { product, sources };
  });
}

/** The number of every source of a comparison, by its URL ({@link sourcesByProduct}). */
export function sourceIndex(comparison: Comparison): Map<string, number> {
  return new Map(sourcesByProduct(comparison).flatMap(({ sources }) => sources.map(({ url, index }) => [url, index])));
}

/** The three sums of a cost row, or `null` where the product does not publish its price. */
export function sumsOf({ of20, of100, of1000 }: CostRow): [number, number, number] | null {
  return of20 === null || of100 === null || of1000 === null ? null : [of20, of100, of1000];
}

/** A price of the table of costs: `$0`, else with its cents (`$0.21`), with a dot in every language of the hub. */
export const formatCost = (dollars: number): string => (dollars === 0 ? '$0' : `$${dollars.toFixed(2)}`);

/** Formats an ISO date according to the active locale (default: `en-US`) */
export function formatCheckDate(iso: string, locale?: string): string {
  const bcp47 = locale === 'uk' ? 'uk-UA' : locale === 'zh-CN' ? 'zh-CN' : 'en-US';
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp47, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
