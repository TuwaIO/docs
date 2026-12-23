/**
 * @file The shape of a comparison: one page of `/comparisons` is one {@link Comparison}, its data in a file of its own
 * (`packages.ts`, `payments.ts`), and every page is drawn by the same components. Scores are computed from the facts,
 * never typed by hand.
 */

/**
 * How a product meets a criterion. `partial` covers only a part of what the criterion asks for. `undocumented` is not
 * mentioned on the public pages of the product, and scores 0, as `no` does: its note begins with "Not documented".
 */
export type Mark = 'yes' | 'partial' | 'no' | 'undocumented';

/** An axis of the radar. */
export interface Axis {
  id: string;
  label: string;
  /** What the axis measures */
  question: string;
}

export interface Criterion {
  id: string;
  axis: string;
  label: string;
  description: string;
  /** When each mark is given, where the comparison defines it for each criterion on its own */
  marks?: { yes: string; partial: string; no: string };
}

export interface Fact {
  mark: Mark;
  note: string;
  sourceUrl: string;
  /** ISO date of the last check against the source */
  checkedAt: string;
}

/** A segment of the market, with the part of TUWA that does the same job. */
export interface Segment {
  id: string;
  label: string;
  /** The TUWA projects that do the job of this segment */
  counterpart: string;
}

export interface Product {
  id: string;
  name: string;
  /** The name where a part of a company's offer is compared: the legend, the profile, the alternatives */
  fullName?: string;
  /** The name where there is room for one word: the tabs of the axes, the head of the table on phones */
  shortName?: string;
  /** `null` for TUWA */
  segment: string | null;
  url: string;
  /** One line: what the product is */
  summary: string;
  license: string;
  pricing: { text: string; sourceUrl: string; checkedAt: string };
  /** When to pick this product instead of TUWA (empty for TUWA) */
  chooseWhen: string;
  /** How TUWA differs in the same job (empty for TUWA) */
  tuwaDifference: string;
  facts: Record<string, Fact>;
}

/** What one payment costs with a product, in US dollars: a row of the table of costs. */
export interface CostRow {
  id: string;
  /** The product of the comparison the row belongs to; TUWA has a row for each way to run Quasar */
  product: string;
  name: string;
  /** Software on your own server, or a service somebody else runs: the two are not compared with each other */
  group: 'own-server' | 'hosted';
  /** The price of a payment of $20, $100 and $1,000, or `null` where the product does not publish it */
  of20: number | null;
  of100: number | null;
  of1000: number | null;
  /** What it costs to take $1,000 out in the ordinary way, without the network fee; `null` where it is not published */
  payout: number | null;
  /** How the sums were counted, and what is left out */
  how: string;
  sourceUrl: string;
}

/** A page of `/comparisons`: TUWA beside other products, on axes of three criteria each. */
export interface Comparison {
  id: 'packages' | 'payments';
  route: string;
  axes: Axis[];
  criteria: Criterion[];
  segments: Segment[];
  tuwa: Product;
  /** The other products, in the order every part of the page lists them */
  competitors: Product[];
  /** The id of the product the page opens on */
  defaultProduct: string;
  /** The file with the data of the page, for its readers */
  dataUrl: string;
  costs?: CostRow[];
}
