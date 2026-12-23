import type { ComparisonProductTranslation, DocsHubLabels } from '@/i18n/types';

import type { Mark } from './types';

/** The texts of the table of costs, for a comparison that has one. */
export interface ComparisonCostTexts {
  title: string;
  lead: string;
  /** Under the table: `{date}` is the day the prices were read */
  note: string;
  ownServer: string;
  hosted: string;
  product: string;
  notPublished: string;
  caption: string;
  /** The heads of the three sums: a payment of $20, $100 and $1,000 */
  sums: string[];
  /** How the sums of a row were counted, by its id; in English it stands in the data */
  how?: Record<string, string>;
}

/**
 * What a comparison page says in the language of its reader. What every comparison says alike (the heads of the table, the
 * disclaimer) is in the dictionaries. The names, notes and descriptions of the data are in English in the data itself: a
 * language gives its own under the same ids.
 */
export interface ComparisonTexts {
  /** The short names of the sections, for their bars and the flight plan; `next` is the end of the page */
  sections: {
    radar: string;
    cost?: string;
    criteria: string;
    alternatives: string;
    bundle?: string;
    method: string;
    next: string;
  };
  title: string;
  description: string;
  radar: { title: string; lead: string; chartLabel: string };
  criteria: { title: string };
  alternatives: { title: string; lead: string };
  method: {
    title: string;
    lead: string;
    marks: Record<Mark, { lead: string; body: string }>;
    whatWeCompare: { heading: string; body: string };
    /** The line on the file with the data, around its link */
    data: { part1: string; link: string; part2: string };
  };
  next: { heading: string; primary: string; secondary: string };
  /** What a reader has to know of an axis where others lead, by the id of the axis */
  axisNotes: Partial<Record<string, string>>;
  costs?: ComparisonCostTexts;
  axes?: Record<string, { label: string; question: string }>;
  segments?: Record<string, string>;
  criteriaTexts?: Record<string, { label: string; description: string }>;
  products?: Record<string, ComparisonProductTranslation>;
}

/**
 * The texts of `/comparisons`, the comparison of the packages, from the dictionary of a language.
 *
 * @param t - The dictionary.
 * @returns The texts, as every comparison has them.
 */
export function packagesTexts(t: DocsHubLabels): ComparisonTexts {
  const c = t.comparisons;
  const extra = t.ui.comparisonsExtra;
  return {
    sections: c.sections,
    title: `${c.titlePrefix} ${c.titleHighlight}`,
    description: c.description,
    radar: { title: c.radar.sectionTitle, lead: extra.radarIntro, chartLabel: c.radar.chartLabel },
    criteria: { title: c.matrix.sectionTitle },
    alternatives: { title: c.chooseInstead.sectionTitle, lead: extra.chooseInsteadIntro },
    method: {
      title: c.methodology.sectionTitle,
      lead: extra.methodologyIntro,
      marks: {
        yes: { lead: extra.markMetLead, body: extra.markMetBody },
        partial: { lead: extra.markPartialLead, body: extra.markPartialBody },
        no: { lead: extra.markNoLead, body: extra.markNoBody },
        undocumented: { lead: extra.markUndocumentedLead, body: extra.markUndocumentedBody },
      },
      whatWeCompare: { heading: extra.whatWeCompareHeading, body: extra.whatWeCompareBody },
      data: { part1: extra.dataPart1, link: extra.dataLink, part2: extra.dataPart2 },
    },
    next: { heading: extra.readyHeading, primary: extra.startFromTemplate, secondary: extra.fullStackGuide },
    axisNotes: { onboarding: extra.favorsHostedOnboarding, chains: extra.favorsHostedChains },
    axes: c.axes,
    segments: Object.fromEntries(Object.entries(c.segments).map(([id, { label }]) => [id, label])),
    criteriaTexts: c.criteria,
    products: c.products,
  };
}
