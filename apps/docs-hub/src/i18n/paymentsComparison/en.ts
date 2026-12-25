import type { ComparisonTexts } from '@/lib/comparisons/texts';

/** The texts of `/comparisons/payments` in English. The names and the notes of its data are in English there. */
export const en: ComparisonTexts = {
  sections: {
    radar: 'Radar',
    cost: 'Cost',
    criteria: 'Criteria',
    alternatives: 'Alternatives',
    method: 'Method',
    next: 'Start',
  },
  title: 'TUWA Quasar Payments and the Alternatives',
  description:
    'Software for your own server, checkouts that pay to your wallet, crypto payment services and payment platforms with stablecoins, compared with Quasar Payments. Every mark has a source, and the axes where the others are stronger are here too.',
  radar: {
    title: 'Radar Comparison',
    lead: 'Quasar Payments is software for invoices and for checking payments. TUWA is not a payment processor: it never receives, converts or pays out the money. Beside each product stands the part of TUWA a seller could use instead.',
    chartLabel: 'Radar comparison of TUWA and the selected product across the eight axes',
  },
  criteria: { title: 'Criteria & Sources' },
  alternatives: {
    title: 'When to Choose Another Product',
    lead: 'No product fits every seller. Here is when each of them is the better choice, and what TUWA does differently.',
  },
  method: {
    title: 'Methodology & Corrections',
    lead: 'How the scores are computed, what the marks mean and where every fact comes from.',
    marks: {
      yes: { lead: 'Met:', body: ' the product does what the criterion asks for, and its own pages document it.' },
      partial: {
        lead: 'Partial:',
        body: " a part of what the criterion asks for, or only on some networks, plans or products, in some countries, or through a partner or a third party's plugin. The same mark stands where the product's pages name it without details.",
      },
      no: { lead: 'Not met:', body: " the product's own pages show that it does not do it, or does it another way." },
      undocumented: {
        lead: 'Not documented:',
        body: ' we found no mention of it on the company\'s public pages on the check date. It counts as 0, as "Not met" does.',
      },
    },
    whatWeCompare: {
      heading: 'What we compare',
      body: 'How a seller takes a payment in stablecoins with each product, as its company offers it on the ordinary plan. TUWA chose the criteria. Two axes, Networks and Ordinary Money, favor other products, and we keep both.',
    },
    data: {
      part1:
        'What counts as met and as partial is defined for each criterion separately. The definitions and all the facts are in ',
      link: 'one file',
      part2: '.',
    },
  },
  next: { heading: 'How Quasar Payments works', primary: 'Payments docs', secondary: 'API reference' },
  axisNotes: {
    networks:
      'Quasar Payments works on EVM networks and Solana. It takes no Bitcoin, and Tron is on the roadmap: a product that takes either of them meets a criterion here that TUWA does not.',
    'ordinary-money':
      'TUWA scores 0 here. By design, Quasar Payments takes no cards and pays nothing out to a bank, and plugins for WooCommerce and Medusa are still on the roadmap.',
  },
  costs: {
    title: 'What a Payment Costs',
    lead: 'What one payment in stablecoins costs with each product, by its public price on the ordinary plan. A share is smaller on a small payment, a fixed fee on a large one. The products do not do the same work for this price: some also convert the money, pay the gas or pay out to a bank. The line under each product says what is known.',
    note: 'Network fees are counted only where the price includes them. Prices checked {date}.',
    ownServer: 'On your own server',
    hosted: 'Hosted',
    product: 'Product',
    notPublished: 'Not published',
    caption: 'What a payment of $20, $100 and $1,000 costs with each product',
    sums: ['$20', '$100', '$1,000'],
  },
};
