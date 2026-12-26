// The data of `/comparisons/payments`: how a seller takes a payment in stablecoins with Quasar Payments and with ten other
// products. The axes of the radar, their criteria with what counts as met, as partial and as not met, a fact with a source
// for every product and criterion, and what a payment costs with each. Every fact was read on the public pages of the
// product itself. Recheck every fact each quarter: products change their pricing and features often. Update `checkedAt` of a
// fact when you recheck it; the page shows the oldest date.

import type { Axis, Comparison, CostRow, Criterion, Fact, Mark, Product, Segment } from './types';

const CHECKED = '2026-12-23';

const fact = (mark: Mark, note: string, sourceUrl: string, checkedAt = CHECKED): Fact => ({
  mark,
  note,
  sourceUrl,
  checkedAt,
});

const AXES: Axis[] = [
  {
    id: 'custody',
    label: 'Direct to You',
    question: 'Does the money pass through the provider on its way from the buyer to you?',
  },
  { id: 'openness', label: 'Openness', question: 'Can you read, fork and run every part without the vendor?' },
  {
    id: 'cost',
    label: 'Price Model',
    question:
      'Is the price a share of the payment, is it public, and do you pay to get your money? The sums are in the table of costs.',
  },
  { id: 'documents', label: 'Documents', question: 'What do the buyer and your accountant get?' },
  { id: 'checkout', label: 'Checkout', question: 'How does the payment page fit your shop and your buyer?' },
  { id: 'after-payment', label: 'After Payment', question: 'What if a payment is wrong, late or has to go back?' },
  { id: 'networks', label: 'Networks', question: 'On which chains can a buyer pay?' },
  {
    id: 'ordinary-money',
    label: 'Ordinary Money',
    question: 'What if you or the buyer want cards, banks and ready-made shops?',
  },
];

const CRITERIA: Criterion[] = [
  {
    id: 'own-wallet',
    axis: 'custody',
    label: 'Paid to your own wallet',
    description: 'The payment goes to a wallet whose keys you hold, with no balance at the provider in between.',
    marks: {
      yes: "The buyer's transfer goes to your wallet, or to an address or contract only you can empty (software on your own server counts).",
      partial:
        'The provider receives the money and forwards it by itself, or this is so only for some products, networks or plans.',
      no: 'The money lands on a balance the provider keeps for you.',
    },
  },
  {
    id: 'no-provider-contract',
    axis: 'custody',
    label: 'No contract of the provider',
    description:
      'The payment is a transfer of the token itself: no smart contract of the provider moves, splits or collects it.',
    marks: {
      yes: 'A plain transfer everywhere, a method of the token itself (EIP-3009) included. A service that simply gives an address to pay to gets this mark too.',
      partial: 'On some networks or for some methods only.',
      no: 'A contract or program of the provider stands in the path, also one that only collects the money afterwards.',
    },
  },
  {
    id: 'no-review',
    axis: 'custody',
    label: 'No approval to start',
    description: 'You can take the first payment without an approval by the provider.',
    marks: {
      yes: 'No approval is needed, whatever the amount.',
      partial: 'Only above a limit, for some plans, products or countries.',
      no: 'A check comes before you take a payment or before you can withdraw it.',
    },
  },
  {
    id: 'oss-server',
    axis: 'openness',
    label: 'Open-source server',
    description: 'Every server part is published under an OSI-approved license.',
    marks: {
      yes: 'All of it, with a link to the LICENSE file.',
      partial: 'A part of it (a protocol, an indexer, scripts), or a source-available license.',
      no: 'Closed.',
    },
  },
  {
    id: 'oss-checkout',
    axis: 'openness',
    label: 'Open-source checkout',
    description: 'The page, widget or component the buyer sees is published under an OSI-approved license.',
    marks: {
      yes: 'The code of the page or widget, with a link to the LICENSE file. A client library that only calls an API does not count.',
      partial: 'Only some of the pages or widgets.',
      no: 'Closed.',
    },
  },
  {
    id: 'self-host',
    axis: 'openness',
    label: 'Runs on your own servers',
    description: 'The whole product, the payment page included, can run in production on servers you control.',
    marks: {
      yes: 'Documented for everybody.',
      partial: 'A part of it, or by a separate agreement.',
      no: 'Hosted only.',
    },
  },
  {
    id: 'no-percentage',
    axis: 'cost',
    label: 'No share of a payment',
    description: 'What the provider takes, if anything, does not grow with the amount.',
    marks: {
      yes: 'No fee, or a fixed one.',
      partial: 'A percentage only in some cases (conversion, some plans).',
      no: 'A percentage of each payment.',
    },
  },
  {
    id: 'public-price',
    axis: 'cost',
    label: 'Public price list',
    description: "Every fee is on the provider's site, without asking sales.",
    marks: { yes: 'All fees of the ordinary plan.', partial: 'Only the main fee, or only "from".', no: 'On request.' },
  },
  {
    id: 'no-payout-fee',
    axis: 'cost',
    label: 'No fee to get your money',
    description: 'Moving the money to your wallet or bank costs nothing besides the network fee.',
    marks: {
      yes: 'There is no payout, or the ordinary one is free for everybody (a faster one may cost).',
      partial: 'Free for some ways, coins, plans or amounts.',
      no: 'The provider charges for it.',
    },
  },
  {
    id: 'itemized-invoice',
    axis: 'documents',
    label: 'Invoice with lines and taxes',
    description: 'An invoice names the items, discounts and taxes, and the details of both sides.',
    marks: { yes: 'All of it.', partial: 'Lines without taxes, or an amount with a description.', no: 'None.' },
  },
  {
    id: 'pdf-documents',
    axis: 'documents',
    label: 'Receipt and credit note',
    description: 'The buyer gets a receipt, and a refund gets a credit note, each as a document.',
    marks: { yes: 'Both, as a PDF.', partial: 'Only one of them, or only an email or a page.', no: 'None.' },
  },
  {
    id: 'e-invoice',
    axis: 'documents',
    label: 'Structured e-invoice',
    description: 'The invoice also comes as data an accounting program reads, such as UBL or Factur-X.',
    marks: {
      yes: 'Built in.',
      partial: 'By a partner or a paid addition.',
      no: 'None. An export to CSV does not count.',
    },
  },
  {
    id: 'embedded',
    axis: 'checkout',
    label: 'Inside your own page',
    description: 'The payment opens in your site as a component or a widget, besides a hosted page or a link.',
    marks: {
      yes: 'A component, a widget or a documented iframe.',
      partial: 'Only a pop-up or a new tab.',
      no: "Only a redirect to the provider's page.",
    },
  },
  {
    id: 'own-look',
    axis: 'checkout',
    label: 'Your own look',
    description: 'Colors, texts and parts of the page can be changed, up to a page of your own on the same API.',
    marks: {
      yes: 'A theme with texts or parts, or a page of your own on the API.',
      partial: 'Only a logo and colors.',
      no: 'None of it.',
    },
  },
  {
    id: 'gasless',
    axis: 'checkout',
    label: 'Buyer needs no gas',
    description: 'A buyer who has only the token can pay, without the coin of the network.',
    marks: {
      yes: 'On every network the product offers for tokens.',
      partial:
        'On some networks or tokens, or with a setup of your own. Only tokens count: Bitcoin or SOL paid on its own network needs no second coin in any product.',
      no: 'The buyer pays the gas.',
    },
  },
  {
    id: 'wrong-amount',
    axis: 'after-payment',
    label: 'Under, over and late payments',
    description: 'Each has a state of its own and a way to settle it.',
    marks: { yes: 'All three are documented, or cannot arise.', partial: 'One or two of them.', no: 'None.' },
  },
  {
    id: 'refunds',
    axis: 'after-payment',
    label: 'Refunds',
    description: 'A refund is made or recorded in the product and stays linked to its payment.',
    marks: {
      yes: 'Documented, whoever sends the money.',
      partial: 'Only through support, or for some methods.',
      no: 'None.',
    },
  },
  {
    id: 'screening',
    axis: 'after-payment',
    label: 'Payer screening',
    description: 'The payer or the paying wallet is checked against sanctions lists.',
    marks: {
      yes: 'Documented for every payment.',
      partial: 'An addition, a plan, or said without details.',
      no: 'None.',
    },
  },
  {
    id: 'evm-stablecoins',
    axis: 'networks',
    label: 'Stablecoins on EVM networks',
    description: 'USDC or USDT on Ethereum, Base, Polygon and similar networks, in production.',
    marks: {
      yes: 'On two or more EVM networks.',
      partial: "On one, in a beta, or by a third party's plugin.",
      no: 'None.',
    },
  },
  {
    id: 'solana',
    axis: 'networks',
    label: 'Solana',
    description: 'USDC or SOL on Solana mainnet.',
    marks: { yes: 'In production.', partial: "In a beta, or by a third party's plugin.", no: 'None.' },
  },
  {
    id: 'other-chains',
    axis: 'networks',
    label: 'Bitcoin or Tron',
    description: 'At least one of Bitcoin, Lightning and Tron, in production.',
    marks: { yes: 'In production.', partial: "In a beta, or by a third party's plugin.", no: 'None.' },
  },
  {
    id: 'cards',
    axis: 'ordinary-money',
    label: 'Cards and bank transfers',
    description: 'The buyer can pay with a card or from a bank account.',
    marks: {
      yes: 'Built in.',
      partial: "Through a partner that sells crypto to the buyer first, or only by a third party's plugin.",
      no: 'None.',
    },
  },
  {
    id: 'bank-payout',
    axis: 'ordinary-money',
    label: 'Payout to a bank',
    description: 'You can receive ordinary money in a bank account.',
    marks: {
      yes: 'Built in; the note names the countries when they are few.',
      partial: 'Through a partner or a separate product.',
      no: 'None.',
    },
  },
  {
    id: 'shop-plugins',
    axis: 'ordinary-money',
    label: 'Shop plugins',
    description: 'Ready-made plugins for WooCommerce, Shopify or another shop platform.',
    marks: {
      yes: 'Official ones for two or more platforms.',
      partial: 'For one, or only by a third party.',
      no: 'None.',
    },
  },
];

const SEGMENTS: Segment[] = [
  { id: 'self-hosted', label: 'Self-Hosted Software', counterpart: 'Quasar Community Edition' },
  { id: 'own-wallet', label: 'Checkouts & Invoices to Your Wallet', counterpart: 'Quasar Payments + Nova Payments' },
  { id: 'processors', label: 'Crypto Payment Services', counterpart: 'Quasar Payments' },
  { id: 'platforms', label: 'Payment Platforms with Stablecoins', counterpart: 'Quasar Payments' },
];

const TUWA: Product = {
  id: 'tuwa',
  name: 'TUWA',
  segment: null,
  url: 'https://tuwa.io',
  summary:
    'Quasar Payments with its checkout, Nova Payments: invoices, on-chain checks, documents and refunds, in the Cloud or on your own server.',
  license: 'Apache-2.0',
  pricing: {
    text: 'Quasar Cloud: about $0.20 a paid invoice, whatever its amount (101 to 105 units at $0.002, once Billing offers them); 1,000 free units for a new organization. Community Edition: free.',
    sourceUrl: 'https://tuwa.io/pricing',
    checkedAt: CHECKED,
  },
  chooseWhen: '',
  tuwaDifference: '',
  facts: {
    'own-wallet': fact(
      'yes',
      'Straight to your payout address. In the Community Edition an invoice can have an address of its own, whose keys only you hold.',
      'https://docs.tuwa.io/payments',
    ),
    'no-provider-contract': fact(
      'yes',
      'A transfer of the token itself. TUWA has no contract of its own in the path.',
      'https://docs.tuwa.io/payments',
    ),
    'no-review': fact(
      'partial',
      'None in the Community Edition. Quasar Cloud opens Payments only after TUWA approves a request, and not in every country. In the EU, the EEA and the UK, Quasar Cloud is not offered yet.',
      'https://tuwa.io/terms',
    ),
    'oss-server': fact(
      'yes',
      'All of the Community Edition: Apache-2.0. Quasar Cloud adds billing and emails of its own, which are not published.',
      'https://github.com/TuwaIO/quasar-community/blob/main/LICENSE',
    ),
    'oss-checkout': fact(
      'yes',
      'nova-payments and quasar-sdk: Apache-2.0.',
      'https://github.com/TuwaIO/quasar-client/blob/main/LICENSE',
    ),
    'self-host': fact(
      'yes',
      'The Community Edition runs with Docker Compose, its payment page included.',
      'https://docs.tuwa.io/quasar/self-hosting',
    ),
    'no-percentage': fact(
      'yes',
      'Quasar Cloud: 101 to 105 quota units a paid invoice, whatever its amount. The Community Edition has no fees.',
      'https://docs.tuwa.io/quasar/quotas-and-limits',
    ),
    'public-price': fact(
      'yes',
      'The price of a unit, the packs and the discounts are on the pricing page.',
      'https://tuwa.io/pricing',
    ),
    'no-payout-fee': fact(
      'yes',
      'There is no payout: the money is in your wallet from the start.',
      'https://docs.tuwa.io/payments',
    ),
    'itemized-invoice': fact(
      'yes',
      'Numbered invoices with lines, discounts, taxes and the details of both sides.',
      'https://docs.tuwa.io/quasar/api',
    ),
    'pdf-documents': fact(
      'yes',
      'Invoice, receipt and credit note as PDF, in six languages.',
      'https://tuwa.io/payments',
    ),
    'e-invoice': fact(
      'yes',
      'UBL or Factur-X for invoices and credit notes, once you turn it on.',
      'https://tuwa.io/payments',
    ),
    embedded: fact(
      'yes',
      'PaymentCheckout opens in a modal, inline or as a page of your own, besides the hosted link.',
      'https://payments.docs.tuwa.io/',
    ),
    'own-look': fact(
      'yes',
      'Tokens, texts, parts and handlers, light and dark, or your own page on the headless store.',
      'https://payments.docs.tuwa.io/',
    ),
    gasless: fact(
      'partial',
      'In the Community Edition, on EVM networks, once you add a Pimlico key. Not on Solana.',
      'https://github.com/TuwaIO/quasar-community/blob/main/docs/FIRST_INVOICE.md',
    ),
    'wrong-amount': fact(
      'yes',
      'Underpaid, overpaid and late payments have states of their own: the rest is paid, the excess refunded, a late one accepted.',
      'https://docs.tuwa.io/quasar/api',
    ),
    refunds: fact(
      'yes',
      'You send it from your own wallet; Quasar checks it on-chain and issues a credit note.',
      'https://docs.tuwa.io/quasar/api',
    ),
    screening: fact(
      'yes',
      'Paying wallets are checked against sanctions lists, always in Quasar Cloud and by default in the Community Edition, and against a list of your own.',
      'https://tuwa.io/payments',
    ),
    'evm-stablecoins': fact(
      'yes',
      'Ethereum, Base, Arbitrum, Optimism, Polygon and BNB Chain, with USDC, USDT and other stablecoins.',
      'https://tuwa.io/payments',
    ),
    solana: fact('yes', 'USDC, USDT and SOL on Solana, with a Solana Pay QR code.', 'https://tuwa.io/payments'),
    'other-chains': fact('no', 'Tron is on the roadmap.', 'https://tuwa.io/#roadmap'),
    cards: fact('no', 'By design: Quasar takes no cards and sells no crypto.', 'https://docs.tuwa.io/payments'),
    'bank-payout': fact(
      'no',
      'By design: you receive the tokens the buyer pays, and nobody converts them.',
      'https://docs.tuwa.io/payments',
    ),
    'shop-plugins': fact(
      'no',
      'Plugins for WooCommerce and Medusa are on the roadmap. Until then, the SDK for your own server.',
      'https://tuwa.io/#roadmap',
    ),
  },
};

const COMPETITORS: Product[] = [
  {
    id: 'btcpay',
    name: 'BTCPay Server',
    shortName: 'BTCPay',
    segment: 'self-hosted',
    url: 'https://btcpayserver.org',
    summary:
      'Free software for your own server, built around Bitcoin and Lightning. Stablecoins, cards and bank payouts come by plugins of the community.',
    license: 'MIT',
    pricing: {
      text: 'Free: no subscription and no transaction fee. You pay for the server: their deployment page lists hosts from $10 a month.',
      sourceUrl: 'https://docs.btcpayserver.org/FAQ/General/',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You want Bitcoin and Lightning first, a project with years of use behind it, and ready plugins for many shop platforms.',
    tuwaDifference:
      'Quasar starts from stablecoins on EVM networks and Solana, with invoices, credit notes and payer screening built in. Bitcoin is not among its networks, and shop plugins are on the roadmap.',
    facts: {
      'own-wallet': fact(
        'yes',
        'The payment goes to an address made from the public key of your own wallet.',
        'https://docs.btcpayserver.org/FAQ/General/',
      ),
      'no-provider-contract': fact(
        'yes',
        'A plain transfer to an address of your wallet, for bitcoin and for the USDt plugin.',
        'https://docs.btcpayserver.org/FAQ/General/',
      ),
      'no-review': fact(
        'yes',
        'Software you install yourself: there is no company to open an account with.',
        'https://btcpayserver.org/',
      ),
      'oss-server': fact(
        'yes',
        'The server, its API and its plugins system: MIT.',
        'https://github.com/btcpayserver/btcpayserver/blob/master/LICENSE',
      ),
      'oss-checkout': fact(
        'yes',
        'The checkout and receipt pages are in the same MIT repository.',
        'https://github.com/btcpayserver/btcpayserver/blob/master/LICENSE',
      ),
      'self-host': fact(
        'yes',
        'Docker, one-click hosts or your own hardware, the payment page included.',
        'https://docs.btcpayserver.org/Deployment/',
      ),
      'no-percentage': fact('yes', 'No fee of any kind.', 'https://docs.btcpayserver.org/FAQ/General/'),
      'public-price': fact(
        'yes',
        'The software is free, and the page on deployment gives the price of a host.',
        'https://docs.btcpayserver.org/FAQ/General/',
      ),
      'no-payout-fee': fact(
        'yes',
        'There is no payout: the money is in your wallet from the start.',
        'https://docs.btcpayserver.org/FAQ/General/',
      ),
      'itemized-invoice': fact(
        'partial',
        "A receipt shows the lines of a Point of Sale cart and one total of taxes. The seller's tax details are not documented.",
        'https://docs.btcpayserver.org/Developers/api/invoice-metadata/',
      ),
      'pdf-documents': fact(
        'partial',
        'A receipt page the buyer can open and print. A credit note is not documented.',
        'https://docs.btcpayserver.org/Users/invoices/',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented. Reports export to CSV. Invoice Ninja and Odoo, which it connects to, issue invoices of their own.',
        'https://docs.btcpayserver.org/Reporting/',
      ),
      embedded: fact(
        'yes',
        'btcpay.js opens the checkout over your own page, besides the hosted page.',
        'https://docs.btcpayserver.org/Development/ecommerce-integration-guide/',
      ),
      'own-look': fact(
        'yes',
        'Your own CSS theme for the checkout page, or a page of your own on the Greenfield API.',
        'https://docs.btcpayserver.org/FAQ/ServerSettings/',
      ),
      gasless: fact(
        'undocumented',
        'Not documented for tokens. The USDt plugin takes an ordinary transfer, and its sender pays the gas.',
        'https://plugin-builder.btcpayserver.org/public/plugins/tether-usdt',
      ),
      'wrong-amount': fact(
        'yes',
        'Paid partial, paid over and paid late are marked on the invoice, and each can be refunded or accepted.',
        'https://docs.btcpayserver.org/Users/invoices/',
      ),
      refunds: fact(
        'yes',
        'A refund is started from the invoice: the buyer gives an address, and you sign the payment.',
        'https://docs.btcpayserver.org/Refund/',
      ),
      screening: fact(
        'undocumented',
        'Not documented, neither in the documentation nor among the plugins of its directory.',
        'https://plugin-builder.btcpayserver.org/public/plugins',
      ),
      'evm-stablecoins': fact(
        'partial',
        "USDt on Ethereum and Polygon, by a third party's plugin named Tether USDt (version 0.7).",
        'https://plugin-builder.btcpayserver.org/public/plugins/tether-usdt',
      ),
      solana: fact(
        'partial',
        'By the OpenReceive plugin of a third party: the buyer pays USDT, USDC or SOL, a swap provider sends you bitcoin.',
        'https://github.com/OpenReceive/openreceive',
      ),
      'other-chains': fact(
        'yes',
        'Bitcoin and Lightning are the core of the product. USDt on Tron comes by a plugin.',
        'https://docs.btcpayserver.org/FAQ/General/',
      ),
      cards: fact(
        'partial',
        'By the Stripe Payments plugin of the community, with your own Stripe account.',
        'https://plugin-builder.btcpayserver.org/public/plugins/stripe-payments',
      ),
      'bank-payout': fact(
        'partial',
        'By plugins of partners, such as Bringin and Mt Pelerin for payouts in euros.',
        'https://docs.btcpayserver.org/FAQ/General/',
      ),
      'shop-plugins': fact(
        'yes',
        'WooCommerce, Shopify, PrestaShop, Magento, OpenCart, Odoo, Wix and others.',
        'https://btcpayserver.org/',
      ),
    },
  },
  {
    id: 'payram',
    name: 'PayRam',
    segment: 'self-hosted',
    url: 'https://payram.com',
    summary:
      'A payment server you install on your own machine, for stablecoins and Bitcoin. Smart contracts collect the payments into your cold wallet.',
    license: 'Not published for the server. The install scripts and the shop plugins are public.',
    pricing: {
      text: 'Not published: "agreed case by case". You also pay for the server, from about $5 a month by their site.',
      sourceUrl: 'https://docs.payram.com/faqs/general-faqs',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You want your own server with cards for the buyer, Tron and Bitcoin, payouts to many wallets, and a Shopify or WooCommerce plugin.',
    tuwaDifference:
      "With Quasar the buyer's transfer goes straight to your payout address by default. The code of the server is open, and the price is public.",
    facts: {
      'own-wallet': fact(
        'yes',
        'Payments land on deposit addresses of your own and are collected into a cold wallet whose keys you hold.',
        'https://payram.com/',
      ),
      'no-provider-contract': fact(
        'partial',
        'On Ethereum, Base, Polygon and Tron a sweep contract collects the deposits. Bitcoin has none.',
        'https://docs.payram.com/onboarding-guide/funds-sweeping',
      ),
      'no-review': fact('yes', 'You install the software: there is no account to verify.', 'https://payram.com/'),
      'oss-server': fact(
        'partial',
        "Install scripts and shop plugins are public. The README of the scripts says MIT, with no LICENSE file. The server's code is not published.",
        'https://github.com/PayRam/payram-scripts',
      ),
      'oss-checkout': fact(
        'undocumented',
        'Not documented: the code of the payment page is not among the public repositories. The shop plugins, which lead to it, are.',
        'https://github.com/PayRam',
      ),
      'self-host': fact(
        'yes',
        'Docker, an install script or DigitalOcean, the payment page included.',
        'https://payram.com/',
      ),
      'no-percentage': fact(
        'partial',
        'Terms are "agreed case by case". The white-label page says "no vendor revenue share".',
        'https://payram.com/white-label',
      ),
      'public-price': fact(
        'no',
        'Their FAQ says the terms are not published and are agreed with each business.',
        'https://docs.payram.com/faqs/general-faqs',
      ),
      'no-payout-fee': fact(
        'yes',
        'Collecting to your cold wallet costs the network fee, paid from your own gas wallet.',
        'https://docs.payram.com/faqs/general-faqs',
      ),
      'itemized-invoice': fact(
        'partial',
        'A payment link has an amount, a line on what it is for and your own invoice number.',
        'https://payram.com/',
      ),
      'pdf-documents': fact(
        'partial',
        'The checkout ends with a receipt on the page. A PDF or a credit note is not documented.',
        'https://docs.payram.com/api-integration/payments-api/popup-checkout',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented.',
        'https://docs.payram.com/api-integration/payments-api/create-payment',
      ),
      embedded: fact(
        'yes',
        'A pop-up over your own page with one script, or the payment page in an iframe.',
        'https://docs.payram.com/api-integration/payments-api/create-payment',
      ),
      'own-look': fact(
        'yes',
        'A logo, a color and custom CSS, or your own checkout on the Payments API.',
        'https://docs.payram.com/faqs/customization-faqs',
      ),
      gasless: fact(
        'partial',
        'AI agents pay USDC on Base without ETH, by EIP-3009. For card purchases the merchant can sponsor the gas.',
        'https://docs.payram.com/features/agent-payments-x402',
      ),
      'wrong-amount': fact(
        'yes',
        'Partly paid and overpaid have states of their own. A payment after the expiry date is still accepted.',
        'https://docs.payram.com/payram-sdk/typescript-javascript-sdk',
      ),
      refunds: fact(
        'yes',
        'You send the refund by hand, from the dashboard or the API.',
        'https://docs.payram.com/faqs/general-faqs',
      ),
      screening: fact(
        'undocumented',
        'Not documented. Their site leaves sanctions checks to the merchant.',
        'https://payram.com/no-kyc-crypto-payment-gateway',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDC on Ethereum, Base and Polygon, USDT on Ethereum and Polygon.',
        'https://docs.payram.com/support/supported-networks-and-coins',
      ),
      solana: fact(
        'yes',
        'The buyer pays USDC, USDT or SOL on Solana; a bridge delivers USDC on Base to you.',
        'https://docs.payram.com/support/supported-networks-and-coins',
      ),
      'other-chains': fact(
        'yes',
        'Bitcoin, and USDT or TRX on Tron, straight to a deposit address.',
        'https://docs.payram.com/faqs/general-faqs',
      ),
      cards: fact(
        'partial',
        'Cards and bank transfers through onramp partners that sell crypto to the buyer, who verifies identity once.',
        'https://docs.payram.com/features/card-to-crypto-fiat-onramp',
      ),
      'bank-payout': fact(
        'partial',
        'Their PayRam Wallet app cashes out to a bank through third parties, where available. The off-ramp for merchants has a waitlist.',
        'https://payram.com/download',
      ),
      'shop-plugins': fact('yes', 'A Shopify connector and a WooCommerce plugin.', 'https://payram.com/integrations'),
    },
  },
  {
    id: 'request-network',
    name: 'Request Network',
    shortName: 'Request',
    segment: 'own-wallet',
    url: 'https://request.network',
    summary:
      'A protocol of a foundation, with an API, a dashboard and a hosted payment page. You start by connecting a wallet, and the contracts of the protocol pass the money to it.',
    license:
      'MIT for the protocol: contracts, libraries and the node. The code of the API and of the current payment page is not public.',
    pricing: {
      text: '0.9% of each payment, gas on EVM networks and payer screening included. On Tron the payer adds $3.99.',
      sourceUrl: 'https://request.network/pricing/',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You want to start without an account, take USDT on Tron, let buyers pay from another network, or offer payments to your own clients under your brand.',
    tuwaDifference:
      'With Quasar the price does not grow with the amount, and no contract of the provider stands in the path. Itemized invoices with PDF documents are built in, and the whole server can be your own.',
    facts: {
      'own-wallet': fact(
        'yes',
        "From the buyer's wallet to yours, with no balance in between.",
        'https://request.network/pricing/',
      ),
      'no-provider-contract': fact(
        'no',
        'Payments go through the contracts of the protocol. The hosted page checks for them before the buyer signs.',
        'https://docs.request.network/api-features/secure-payment-pages',
      ),
      'no-review': fact(
        'partial',
        'You connect a wallet, with no account or KYC. The terms say the API may need a business check, and a payout to a bank needs an approval.',
        'https://request.network/api-terms-and-conditions/',
      ),
      'oss-server': fact(
        'partial',
        'The contracts, the libraries and the node are MIT. The code of the hosted API is not among the public repositories.',
        'https://github.com/RequestNetwork/requestNetwork/blob/master/LICENSE',
      ),
      'oss-checkout': fact(
        'partial',
        'The current hosted page is not public. The code of an older payment page is, under MIT, with its last change in 2023.',
        'https://github.com/RequestNetwork/request-apps/blob/master/LICENSE',
      ),
      'self-host': fact(
        'partial',
        'A node of the protocol runs on your server. The API, the dashboard and the payment page are hosted.',
        'https://github.com/RequestNetwork/requestNetwork/tree/master/packages/request-node',
      ),
      'no-percentage': fact('no', '0.9% of each payment.', 'https://request.network/pricing/'),
      'public-price': fact(
        'yes',
        'One rate and the Tron fee are on the price page.',
        'https://request.network/pricing/',
      ),
      'no-payout-fee': fact('yes', 'There is no payout: the money goes to your wallet.', 'https://request.network/'),
      'itemized-invoice': fact(
        'yes',
        'The full format, with items, discounts, taxes and both sides, is in the protocol libraries. A ready payment link has an amount and a reference.',
        'https://github.com/RequestNetwork/requestNetwork/blob/master/packages/data-format/src/format/rnf_invoice/README.md',
      ),
      'pdf-documents': fact(
        'undocumented',
        'Not documented. The guide suggests to paste the link into your own invoice PDF.',
        'https://docs.request.network/use-cases/no-code-payment-links',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented.',
        'https://docs.request.network/use-cases/no-code-payment-links',
      ),
      embedded: fact(
        'partial',
        'The documentation offers a redirect or a new tab. An older widget is on npm and is not in the documentation.',
        'https://docs.request.network/api-features/secure-payment-integration-guide',
      ),
      'own-look': fact(
        'yes',
        'Your own page on the API, which returns transactions to sign. Partners set colors and a logo on the hosted page.',
        'https://docs.request.network/orchestrators/whitelabel-branding',
      ),
      gasless: fact(
        'partial',
        'Gas is included on EVM networks and covered on Tron. A first payment in USDT or DAI needs an approval that costs gas.',
        'https://docs.request.network/api-features/secure-payment-pages',
      ),
      'wrong-amount': fact(
        'yes',
        'A part paid keeps the request open, and the amount is capped at the rest. A link expires after a week, and you create a new one.',
        'https://docs.request.network/api-features/create-requests',
      ),
      refunds: fact(
        'partial',
        'In the escrow payments for shops, which are in preview.',
        'https://docs.request.network/api-features/commerce-payments',
      ),
      screening: fact(
        'yes',
        'Every paying wallet, by Hypernative or Merkle Science, once you turn it on. No extra charge.',
        'https://docs.request.network/use-cases/compliance-gated-payments',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDC and USDT on Ethereum, Arbitrum, Optimism, Base, Polygon and BNB Chain.',
        'https://docs.request.network/api-features/secure-payment-supported-networks-and-currencies',
      ),
      solana: fact(
        'no',
        'Not among the networks: six EVM mainnets and Tron.',
        'https://docs.request.network/api-features/secure-payment-supported-networks-and-currencies',
      ),
      'other-chains': fact(
        'yes',
        'USDT and USDC on Tron.',
        'https://docs.request.network/api-features/secure-payment-supported-networks-and-currencies',
      ),
      cards: fact('no', 'The buyer pays from a crypto wallet.', 'https://docs.request.network/faq'),
      'bank-payout': fact(
        'partial',
        'By an API with a partner, on request. The payer passes an identity check first.',
        'https://docs.request.network/api-features/crypto-to-fiat-payments',
      ),
      'shop-plugins': fact(
        'undocumented',
        'Not documented, and no such plugin is among the public repositories.',
        'https://docs.request.network/use-cases/welcome',
      ),
    },
  },
  {
    id: 'moonpay-commerce',
    name: 'MoonPay Commerce',
    shortName: 'MoonPay',
    segment: 'own-wallet',
    url: 'https://www.moonpay.com/business/commerce',
    summary:
      'Formerly Helio. Links, a checkout widget, deposits and subscriptions, with cards for the buyer and the official Solana Pay plugin for Shopify.',
    license: 'Closed. The npm package of the checkout widget names no license.',
    pricing: {
      text: '2% of each payment, or 1% with a HelioX Pass NFT. Swaps cost 0.25%, conversion to ordinary money 0.5%.',
      sourceUrl: 'https://dev.commerce.moonpay.com/docs/pricing-fees',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You sell on Shopify, want buyers to pay with a card or with hundreds of coins, or want the money converted and sent to your bank.',
    tuwaDifference:
      'With Quasar the price does not grow with the amount, and no contract of the provider stands in the path. Itemized invoices, PDF credit notes and your own server are part of it.',
    facts: {
      'own-wallet': fact(
        'yes',
        'Payments settle in the wallet you name. With a QR code the money passes a deposit address first.',
        'https://dev.commerce.moonpay.com/docs/faq',
      ),
      'no-provider-contract': fact(
        'partial',
        'Their terms name smart contracts and embedded wallets, by the kind of payment.',
        'https://dev.commerce.moonpay.com/docs/terms-of-service',
      ),
      'no-review': fact(
        'partial',
        'The Shopify plugin needs a business check, up to 48 hours. For the other products the terms say one may be asked for.',
        'https://dev.commerce.moonpay.com/docs/terms-of-service',
      ),
      'oss-server': fact(
        'undocumented',
        'Not documented: the server is not among their public repositories.',
        'https://github.com/heliofi',
      ),
      'oss-checkout': fact(
        'no',
        'The code of the widget is public, but neither its repository nor its npm package names a license.',
        'https://github.com/heliofi/heliopay',
      ),
      'self-host': fact('undocumented', 'Not documented.', 'https://dev.commerce.moonpay.com/docs/pricing-fees'),
      'no-percentage': fact(
        'no',
        '2% of each payment, or 1% with a HelioX Pass.',
        'https://dev.commerce.moonpay.com/docs/pricing-fees',
      ),
      'public-price': fact(
        'yes',
        'The fees, the swaps and the payout to a bank are on one page. High volumes get a price of their own.',
        'https://dev.commerce.moonpay.com/docs/pricing-fees',
      ),
      'no-payout-fee': fact(
        'yes',
        'Nothing to your own wallet. Conversion and payout to a bank cost 0.5%.',
        'https://dev.commerce.moonpay.com/docs/pricing-fees',
      ),
      'itemized-invoice': fact(
        'partial',
        'A link has a product name, a description and a price. Taxes are not documented.',
        'https://dev.commerce.moonpay.com/docs/for-creators',
      ),
      'pdf-documents': fact(
        'partial',
        'The buyer finds receipts in a dashboard of their own. A credit note is not documented.',
        'https://dev.commerce.moonpay.com/docs/buyer-dashboard',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented. Stripe invoices can be marked as paid.',
        'https://dev.commerce.moonpay.com/docs/stripe',
      ),
      embedded: fact(
        'yes',
        'A checkout widget, inline or behind a button, besides the hosted link.',
        'https://dev.commerce.moonpay.com/docs/checkout-widget',
      ),
      'own-look': fact(
        'yes',
        'Themes with light and dark palettes, texts of the widget, and on Solana a page of your own on the API.',
        'https://dev.commerce.moonpay.com/docs/themes',
      ),
      gasless: fact(
        'partial',
        'AI agents pay USDC by a signature, over x402. For other buyers it is not documented.',
        'https://dev.commerce.moonpay.com/docs/agent-payments/x402',
      ),
      'wrong-amount': fact(
        'partial',
        'For QR codes: the rest is asked for, an excess is forwarded to you. A late payment is not documented.',
        'https://dev.commerce.moonpay.com/docs/charges',
      ),
      refunds: fact(
        'yes',
        'From the dashboard, and a refund has its own record among the transactions.',
        'https://dev.commerce.moonpay.com/docs/buyer-dashboard',
      ),
      screening: fact(
        'yes',
        'Said for wallets and transactions in the privacy policy.',
        'https://dev.commerce.moonpay.com/docs/privacy-policy',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDC on Ethereum, Base, Polygon, Arbitrum and BNB Chain.',
        'https://dev.commerce.moonpay.com/docs/agent-payments/x402',
      ),
      solana: fact('yes', 'USDC, SOL and other tokens.', 'https://dev.commerce.moonpay.com/docs/faq'),
      'other-chains': fact('yes', 'Bitcoin.', 'https://dev.commerce.moonpay.com/docs/faq'),
      cards: fact(
        'yes',
        'A card button in the widget, on by default: MoonPay sells the crypto to the buyer on the way.',
        'https://dev.commerce.moonpay.com/docs/checkout-widget',
      ),
      'bank-payout': fact(
        'partial',
        'In supported regions, by a company of the MoonPay group.',
        'https://www.moonpay.com/business/commerce',
      ),
      'shop-plugins': fact(
        'partial',
        'The official Solana Pay plugin for Shopify.',
        'https://dev.commerce.moonpay.com/docs/faq',
      ),
    },
  },
  {
    id: 'orcarail',
    name: 'OrcaRail',
    segment: 'own-wallet',
    url: 'https://orcarail.com',
    summary:
      'A hosted service with links, a price widget and an API. Each payment lands on an address OrcaRail manages and is forwarded to your wallet.',
    license: 'Closed. The SDKs, the MCP server and the WooCommerce plugin are MIT.',
    pricing: {
      text: '0.5% of each completed payment, the first 100 free. By default a support fee of 0.5% is also added to what the buyer pays.',
      sourceUrl: 'https://orcarail.com/pricing/',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You want a hosted service without a monthly fee, many EVM networks and Bitcoin, and subscriptions the buyer approves once.',
    tuwaDifference:
      "With Quasar the buyer's transfer goes straight to your payout address, with no address of the provider on the way. The price does not grow with the amount, and the server can be your own.",
    facts: {
      'own-wallet': fact(
        'partial',
        'The payment lands on an address OrcaRail manages and is forwarded to your wallet once it confirms.',
        'https://orcarail.com/',
      ),
      'no-provider-contract': fact(
        'partial',
        'A transfer to a deposit address. That address can be an Alchemy smart account, which is a contract.',
        'https://docs.orcarail.com/blog/custodial-vs-non-custodial-crypto-payment-gateways/',
      ),
      'no-review': fact('yes', 'OrcaRail does not run identity checks, by its own site.', 'https://orcarail.com/'),
      'oss-server': fact(
        'undocumented',
        'Not documented: the server is not among the public repositories. The SDKs, the MCP server and the WooCommerce plugin are.',
        'https://github.com/OrcaRail',
      ),
      'oss-checkout': fact(
        'undocumented',
        'Not documented: the hosted pay page is not among the public repositories. The SDKs and the plugin lead to it.',
        'https://github.com/OrcaRail',
      ),
      'self-host': fact('no', 'A hosted service.', 'https://orcarail.com/pricing/'),
      'no-percentage': fact(
        'no',
        '0.5% of each completed payment, after the first 100.',
        'https://orcarail.com/pricing/',
      ),
      'public-price': fact(
        'yes',
        'The fee, and the support, commission and bridge fees a quote can add, are on one page.',
        'https://orcarail.com/pricing/',
      ),
      'no-payout-fee': fact(
        'yes',
        'Payments are forwarded to your wallet by themselves, and no fee for it is listed.',
        'https://orcarail.com/pricing/',
      ),
      'itemized-invoice': fact(
        'partial',
        'A payment link has an amount and a description. The invoice itself comes from a tool of your own.',
        'https://docs.orcarail.com/blog/crypto-invoice/',
      ),
      'pdf-documents': fact(
        'undocumented',
        'Not documented. By their guide, OrcaRail creates no PDF of an invoice.',
        'https://docs.orcarail.com/blog/crypto-invoice/',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented. Their guide advises to keep your own invoicing tool.',
        'https://docs.orcarail.com/blog/crypto-invoice/',
      ),
      embedded: fact(
        'partial',
        'A widget with your prices goes into your page as an iframe. The payment itself opens on their page.',
        'https://docs.orcarail.com/blog/payment-gateway-for-website/',
      ),
      'own-look': fact(
        'partial',
        'The price widget has a language, a font and a button shape. Changing the pay page is not documented.',
        'https://docs.orcarail.com/blog/payment-gateway-for-website/',
      ),
      gasless: fact('no', 'The buyer pays the network fee.', 'https://docs.orcarail.com/blog/crypto-payment-link/'),
      'wrong-amount': fact(
        'partial',
        'An expired link takes no payments, and a link stays open until the full amount has arrived. An overpayment is not documented.',
        'https://docs.orcarail.com/blog/crypto-invoice/',
      ),
      refunds: fact(
        'no',
        'You send the money back from your own wallet, outside of OrcaRail.',
        'https://orcarail.com/',
      ),
      screening: fact('no', 'You can attach the result of a check of your own to a payment.', 'https://orcarail.com/'),
      'evm-stablecoins': fact(
        'yes',
        'USDC and USDT on Ethereum, Base, Polygon, Arbitrum, Optimism and dozens of other EVM networks.',
        'https://orcarail.com/',
      ),
      solana: fact('yes', 'USDC and USDT on Solana.', 'https://orcarail.com/'),
      'other-chains': fact(
        'yes',
        'Bitcoin. Tron is not supported yet.',
        'https://docs.orcarail.com/blog/how-to-accept-crypto-payments/',
      ),
      cards: fact('no', 'The buyer pays from a crypto wallet.', 'https://docs.orcarail.com/blog/crypto-invoice/'),
      'bank-payout': fact(
        'no',
        'Payouts are in crypto.',
        'https://docs.orcarail.com/blog/accept-payments-without-a-website/',
      ),
      'shop-plugins': fact('partial', 'WooCommerce.', 'https://orcarail.com/plugins/'),
    },
  },
  {
    id: 'coingate',
    name: 'CoinGate',
    segment: 'processors',
    url: 'https://coingate.com',
    summary:
      'A hosted crypto payment service from Lithuania: checkout, billing, payouts and refunds, with a balance in crypto or euros and withdrawals to a bank.',
    license: 'Closed; the shop plugins and API libraries are MIT',
    pricing: {
      text: '1% of each payment, no monthly fee. Withdrawals in crypto and by SEPA are free, by SWIFT 0.50% (at least 50 EUR). A refund: 0.25 EUR, plus 0.1% when it goes out in another currency.',
      sourceUrl: 'https://coingate.com/pricing',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You sell in Europe, want euros by SEPA under a MiCA license, and need Bitcoin with Lightning next to stablecoins.',
    tuwaDifference:
      'With TUWA there is no balance to withdraw: the token goes straight to your own wallet, and a payment costs the same for any amount.',
    facts: {
      'own-wallet': fact(
        'no',
        'A payment is credited to your CoinGate balance. You withdraw it, or a weekly withdrawal goes to a bank.',
        'https://coingate.com/accept',
      ),
      'no-provider-contract': fact(
        'yes',
        'The buyer sends the coin to an address of CoinGate.',
        'https://developer.coingate.com/reference/checkout',
      ),
      'no-review': fact(
        'no',
        'The business is verified before the first live payment.',
        'https://support.coingate.com/hc/en-us/articles/32040494430236',
      ),
      'oss-server': fact(
        'undocumented',
        'Not documented: the public repositories hold plugins and API libraries.',
        'https://github.com/coingate',
      ),
      'oss-checkout': fact(
        'undocumented',
        'Not documented: the plugins send the buyer to a page of CoinGate.',
        'https://github.com/coingate',
      ),
      'self-host': fact(
        'no',
        'The payment page is hosted by CoinGate.',
        'https://support.coingate.com/hc/en-us/articles/31147038532508',
      ),
      'no-percentage': fact(
        'no',
        '1% of each payment.',
        'https://support.coingate.com/hc/en-us/articles/4402499595794',
      ),
      'public-price': fact(
        'yes',
        'All fees of the Standard plan are on the page. The Enterprise plan is on request.',
        'https://coingate.com/pricing',
      ),
      'no-payout-fee': fact(
        'yes',
        'Free in crypto and by SEPA, from 50 EUR. To a bank by SWIFT: 0.50%, at least 50 EUR.',
        'https://coingate.com/pricing',
      ),
      'itemized-invoice': fact(
        'partial',
        'Billing has lines with quantities and prices, and a contact. Taxes and discounts are not documented.',
        'https://support.coingate.com/hc/en-us/articles/30501118122524',
      ),
      'pdf-documents': fact(
        'partial',
        'The buyer gets an email with a link to the payment page. A PDF receipt or a credit note is not documented.',
        'https://support.coingate.com/hc/en-us/articles/32448903251100',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented. Reports are exported as CSV.',
        'https://support.coingate.com/hc/en-us/articles/22985267201948',
      ),
      embedded: fact(
        'partial',
        'Only accounts with access: the API gives the address and the amount to show on your own page. For the others, a redirect to CoinGate.',
        'https://developer.coingate.com/reference/checkout',
      ),
      'own-look': fact(
        'partial',
        'Only accounts with access can build their own page on the API. A branded checkout is in the Enterprise plan.',
        'https://developer.coingate.com/reference/checkout',
      ),
      gasless: fact(
        'undocumented',
        'Not documented. The buyer sends the coin from their own wallet.',
        'https://coingate.com/accept',
      ),
      'wrong-amount': fact(
        'yes',
        'Underpaid, overpaid and late payments each have a state and a refund form. A tolerance of up to 10% can be set.',
        'https://support.coingate.com/hc/en-us/articles/32448903251100',
      ),
      refunds: fact(
        'yes',
        'Full or partial, from the dashboard or by API, in any supported coin.',
        'https://coingate.com/merchant-refunds',
      ),
      screening: fact(
        'yes',
        'Payments are screened on the blockchain. A flagged one becomes invalid.',
        'https://support.coingate.com/hc/en-us/articles/21182254878620',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDC and EURC on several networks. USDT is not accepted since MiCA.',
        'https://developer.coingate.com/reference/cryptocurrency-payment-api',
      ),
      solana: fact(
        'yes',
        'SOL and USDC on Solana.',
        'https://developer.coingate.com/reference/cryptocurrency-payment-api',
      ),
      'other-chains': fact('yes', 'Bitcoin on-chain and by Lightning, and Tron.', 'https://coingate.com/accept'),
      cards: fact(
        'partial',
        'Partners sell crypto by card first. The checkout itself takes crypto.',
        'https://coingate.com/pricing',
      ),
      'bank-payout': fact(
        'yes',
        'EUR by SEPA, other currencies by SWIFT.',
        'https://support.coingate.com/hc/en-us/articles/20084232901660',
      ),
      'shop-plugins': fact(
        'yes',
        'WooCommerce, PrestaShop, WHMCS, OpenCart and others.',
        'https://developer.coingate.com/reference/cryptocurrency-payment-api',
      ),
    },
  },
  {
    id: 'bitpay',
    name: 'BitPay',
    segment: 'processors',
    url: 'https://www.bitpay.com',
    summary:
      'A hosted service for crypto payments: invoices, bills by email, shop plugins and a daily settlement to a bank account or a wallet.',
    license: 'Closed; the Bitcore libraries and the shop plugins are open source',
    pricing: {
      text: '2% + $0.25 a transaction below $500,000 a month, 1.5% + $0.25 up to $999,999 and 1% + $0.25 from $1,000,000. Higher for high-risk industries.',
      sourceUrl: 'https://www.bitpay.com/pricing',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You want dollars or euros in a bank account the next business days, Bitcoin with Lightning among the coins, and a provider that locks the exchange rate.',
    tuwaDifference:
      'With TUWA the token goes straight to your own wallet, and the price of a payment is the same for any amount. There is no payout to a bank.',
    facts: {
      'own-wallet': fact(
        'partial',
        'Paid to BitPay, credited to your account ledger there and settled daily to your wallet or bank.',
        'https://support.bitpay.com/hc/en-us/articles/201890513-What-are-my-options-for-settlement',
      ),
      'no-provider-contract': fact(
        'partial',
        'Bitcoin and other coins: a plain transfer. The documented example for Ethereum tokens approves and then calls a contract.',
        'https://developer.bitpay.com/docs/payment-protocol',
      ),
      'no-review': fact(
        'no',
        'A business verification comes with a new account.',
        'https://developer.bitpay.com/docs/compliance',
      ),
      'oss-server': fact(
        'partial',
        'Bitcore, the blockchain part, is MIT. The payment service itself is closed.',
        'https://github.com/bitpay/bitcore',
      ),
      'oss-checkout': fact(
        'undocumented',
        'Not documented: the plugins are open source, the invoice page is not published.',
        'https://developer.bitpay.com/docs/display-invoice',
      ),
      'self-host': fact(
        'undocumented',
        'Not documented: the invoices are hosted by BitPay.',
        'https://developer.bitpay.com/docs/display-invoice',
      ),
      'no-percentage': fact(
        'no',
        '1% to 2% and $0.25 of each transaction, by the monthly volume.',
        'https://www.bitpay.com/pricing',
      ),
      'public-price': fact(
        'partial',
        'The transaction fees are public. The terms also name an application fee, without its amount.',
        'https://www.bitpay.com/legal/terms-of-use',
      ),
      'no-payout-fee': fact(
        'yes',
        'BitPay pays the miner fee of a crypto settlement. Minimum: 200 USDC, or $20 by ACH.',
        'https://support.bitpay.com/hc/en-us/articles/201890513-What-are-my-options-for-settlement',
      ),
      'itemized-invoice': fact(
        'partial',
        'A bill has lines with prices and quantities. An invoice line can be marked as a fee or a tax. A tax rate is not documented.',
        'https://developer.bitpay.com/reference/invoices',
      ),
      'pdf-documents': fact(
        'partial',
        'A refund comes to the buyer as an email with a link. A receipt or a credit note as a document is not documented.',
        'https://developer.bitpay.com/docs/refunding-payments',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented. There is a file for QuickBooks.',
        'https://support.bitpay.com/hc/en-us/articles/201895853-Importing-Bitcoin-Sales-into-Quickbooks',
      ),
      embedded: fact(
        'yes',
        'The invoice opens in a modal inside your page, or by a redirect.',
        'https://developer.bitpay.com/docs/display-invoice',
      ),
      'own-look': fact(
        'undocumented',
        'Not documented: the invoice is shown on a page of BitPay or in its modal.',
        'https://developer.bitpay.com/docs/api-integrations-additional-information',
      ),
      gasless: fact(
        'no',
        'The buyer pays the miner fee.',
        'https://support.bitpay.com/hc/en-us/articles/203076826-What-fees-will-I-pay-when-paying-a-BitPay-invoice',
      ),
      'wrong-amount': fact(
        'yes',
        'Underpaid, overpaid and expired invoices have states and are refunded to the buyer.',
        'https://support.bitpay.com/hc/en-us/articles/360022482971-What-happens-when-an-invoice-expires',
      ),
      refunds: fact(
        'yes',
        'Full or partial refunds by API or in the dashboard, linked to the invoice.',
        'https://developer.bitpay.com/reference/refunds',
      ),
      screening: fact(
        'yes',
        'Every payer passes a check named BitPay ID, of identity and of sanctions.',
        'https://www.bitpay.com/legal/terms-of-use',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDC, USDT and other tokens on Ethereum, Base, Optimism, Arbitrum and Polygon.',
        'https://support.bitpay.com/hc/en-us/articles/203411543-What-cryptocurrencies-can-I-use-to-pay-a-BitPay-Invoice',
      ),
      solana: fact(
        'yes',
        'SOL, and USDC and USDT on Solana.',
        'https://support.bitpay.com/hc/en-us/articles/203411543-What-cryptocurrencies-can-I-use-to-pay-a-BitPay-Invoice',
      ),
      'other-chains': fact(
        'yes',
        'Bitcoin on-chain and by Lightning.',
        'https://support.bitpay.com/hc/en-us/articles/203411543-What-cryptocurrencies-can-I-use-to-pay-a-BitPay-Invoice',
      ),
      cards: fact(
        'partial',
        'BitPay takes no cards itself. Its partners sell crypto to the buyer first.',
        'https://support.bitpay.com/hc/en-us/articles/203411543-What-cryptocurrencies-can-I-use-to-pay-a-BitPay-Invoice',
      ),
      'bank-payout': fact(
        'yes',
        'Bank deposits in 37 countries.',
        'https://support.bitpay.com/hc/en-us/articles/201890513-What-are-my-options-for-settlement',
      ),
      'shop-plugins': fact(
        'yes',
        'Magento 2, Shopify, WooCommerce, BigCommerce and WHMCS.',
        'https://developer.bitpay.com/docs/plugins',
      ),
    },
  },
  {
    id: 'nowpayments',
    name: 'NOWPayments',
    segment: 'processors',
    url: 'https://nowpayments.io',
    summary:
      'A hosted crypto payment service with 350+ coins: it takes the payment, exchanges it if needed and sends it on to your wallet or to a balance in its Custody.',
    license: 'Closed; the API libraries are MIT',
    pricing: {
      text: '1% without an exchange; 1.5% for several currencies, a fixed rate or a fee paid by the buyer. Network fees come on top. Bank withdrawal: 1.5% to 2.3%.',
      sourceUrl: 'https://nowpayments.io/help/about-nowpayments/about/what-are-your-fees',
      checkedAt: CHECKED,
    },
    chooseWhen: 'You want to take hundreds of different coins and have them exchanged into one.',
    tuwaDifference:
      'With TUWA the stablecoin goes from the buyer straight to your wallet, without an address of the provider in between, and a payment costs the same for any amount.',
    facts: {
      'own-wallet': fact(
        'partial',
        'Paid to an address of NOWPayments, then sent to your wallet by itself. With Custody it stays on a balance.',
        'https://nowpayments.io/help/about-nowpayments/about/where-are-my-funds-stored',
      ),
      'no-provider-contract': fact(
        'yes',
        'The buyer sends the coin to a deposit address of NOWPayments.',
        'https://nowpayments.io/help/about-nowpayments/about/where-are-my-funds-stored',
      ),
      'no-review': fact(
        'partial',
        'Crypto only: a check when a transaction is flagged. Fiat options: a check first.',
        'https://nowpayments.io/help/security/kyc-aml/kyc-aml-procedure',
      ),
      'oss-server': fact(
        'undocumented',
        'Not documented: the public repositories hold API libraries and a plugin.',
        'https://github.com/nowpaymentsIO',
      ),
      'oss-checkout': fact(
        'undocumented',
        'Not documented: the widget is a piece of code that loads their page.',
        'https://nowpayments.io/payment-widget',
      ),
      'self-host': fact('undocumented', 'Not documented: the service is hosted.', 'https://nowpayments.io/white-label'),
      'no-percentage': fact(
        'no',
        '1% or 1.5% of each payment.',
        'https://nowpayments.io/help/about-nowpayments/about/what-are-your-fees',
      ),
      'public-price': fact(
        'yes',
        'The fees are in the help center and on the page about fiat. Discounts for volume are on request.',
        'https://nowpayments.io/help/about-nowpayments/about/what-are-your-fees',
      ),
      'no-payout-fee': fact(
        'yes',
        'To your wallet: no service fee, only the network fee. A withdrawal to a bank costs 1.5% to 2.3%.',
        'https://nowpayments.io/custody',
      ),
      'itemized-invoice': fact(
        'partial',
        'An amount with a description of the order.',
        'https://documenter.getpostman.com/view/7907941/2s93JusNJt',
      ),
      'pdf-documents': fact(
        'partial',
        'The buyer can get an email about the finished payment. A receipt or a credit note as a document is not documented.',
        'https://documenter.getpostman.com/view/7907941/2s93JusNJt',
      ),
      'e-invoice': fact('undocumented', 'Not documented.', 'https://nowpayments.io/help/what-is/what-are-invoices'),
      embedded: fact('yes', 'A widget that works inside your page.', 'https://nowpayments.io/payment-widget'),
      'own-look': fact(
        'yes',
        'A page of your own on the API, with your logo and styles.',
        'https://nowpayments.io/white-label',
      ),
      gasless: fact(
        'no',
        'The buyer pays the network fee.',
        'https://nowpayments.io/help/about-nowpayments/about/what-are-your-fees',
      ),
      'wrong-amount': fact(
        'partial',
        'Partially paid, expired and repeated deposits have states. A state for an overpaid payment is not documented.',
        'https://documenter.getpostman.com/view/7907941/2s93JusNJt',
      ),
      refunds: fact(
        'partial',
        'A stuck deposit: through support. A finished payment: you send the money back yourself.',
        'https://nowpayments.io/help/payments/common/refund-policy',
      ),
      screening: fact(
        'partial',
        'Transactions are checked by the algorithms of a partner. Sanctions lists for the paying wallet are not described.',
        'https://nowpayments.io/help/security/kyc-aml/kyc-aml-procedure',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDT and USDC on Ethereum, Polygon, BNB Smart Chain and others.',
        'https://nowpayments.io/supported-coins',
      ),
      solana: fact('yes', 'SOL, and USDC and USDT on Solana.', 'https://nowpayments.io/supported-coins'),
      'other-chains': fact('yes', 'Bitcoin and Tron.', 'https://nowpayments.io/supported-coins'),
      cards: fact(
        'partial',
        'A partner sells crypto to the buyer for ordinary money, and the crypto comes to you.',
        'https://nowpayments.io/help/payments/fiat-payments/how-to-accept-fiat',
      ),
      'bank-payout': fact(
        'partial',
        'By SEPA through the partner Switchere, after a business check.',
        'https://nowpayments.io/fiat',
      ),
      'shop-plugins': fact(
        'yes',
        'WooCommerce, Shopify, PrestaShop, OpenCart, Magento 2 and WHMCS.',
        'https://nowpayments.io/help/about-nowpayments/about/what-cms-does-nowpayments-support',
      ),
    },
  },
  {
    id: 'stripe',
    name: 'Stripe',
    // One of its ways to pay is compared, not all of Stripe
    fullName: 'Stripe stablecoin payments',
    segment: 'platforms',
    url: 'https://stripe.com',
    summary:
      'Stablecoins as one more payment method of Stripe, next to cards and bank payments. The money settles in your Stripe balance in dollars. For US businesses; in private preview in the EU, Hong Kong, Mexico and Switzerland.',
    license: 'Closed; the API libraries are MIT',
    pricing: {
      text: '1.5% of the transaction amount in USD. Stablecoins through Link: 0.8% until January 1, 2027, then 1%. Invoicing adds 0.4% of a paid invoice.',
      sourceUrl: 'https://stripe.com/pricing/local-payment-methods',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You are a US business, take cards already, and want dollars on the same balance, with invoices, taxes and subscriptions in one place.',
    tuwaDifference:
      'With TUWA the stablecoin stays a stablecoin and goes to your own wallet, and the Community Edition runs on your server without an account. Cards are not part of it.',
    facts: {
      'own-wallet': fact(
        'no',
        'The payment settles in your Stripe balance.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      'no-provider-contract': fact(
        'partial',
        'Subscriptions go through a smart contract of Stripe. How a one-time payment is built is not documented.',
        'https://stripe.com/blog/introducing-stablecoin-payments-for-subscriptions',
      ),
      'no-review': fact(
        'no',
        'Stripe reviews the request for this payment method. US businesses, except in New York.',
        'https://docs.stripe.com/payments/accept-stablecoin-payments',
      ),
      'oss-server': fact(
        'undocumented',
        'Not documented: the service is closed, the API libraries are open source.',
        'https://github.com/stripe',
      ),
      'oss-checkout': fact(
        'undocumented',
        'Not documented: the wallet step is a page of Stripe.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      'self-host': fact(
        'undocumented',
        'Not documented: the service is hosted.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      'no-percentage': fact('no', '1.5% of each payment.', 'https://stripe.com/pricing'),
      'public-price': fact('yes', 'The price is on the page.', 'https://stripe.com/pricing'),
      'no-payout-fee': fact(
        'yes',
        'Ordinary payouts to a bank are free. Instant ones have a fee.',
        'https://docs.stripe.com/payouts',
      ),
      'itemized-invoice': fact(
        'yes',
        'Lines, quantities, discounts and taxes.',
        'https://docs.stripe.com/invoicing/overview',
      ),
      'pdf-documents': fact(
        'yes',
        'Invoice and receipt as PDF, and a credit note with a PDF of its own.',
        'https://docs.stripe.com/receipts',
      ),
      'e-invoice': fact(
        'partial',
        'Through apps of partners, such as Billit.',
        'https://docs.stripe.com/invoicing/e-invoicing',
      ),
      embedded: fact(
        'partial',
        'The checkout stands inside your page. The stablecoin step opens on a page of Stripe.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      'own-look': fact(
        'yes',
        'Colors, fonts and shapes of the checkout. The wallet step is a page of Stripe.',
        'https://docs.stripe.com/elements/appearance-api',
      ),
      gasless: fact(
        'yes',
        'Gas sponsorship is included in the price.',
        'https://stripe.com/pricing/local-payment-methods',
      ),
      'wrong-amount': fact(
        'partial',
        'The payer confirms the exact amount in a connected wallet. A late payment is not documented.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      refunds: fact(
        'yes',
        'Full and partial, returned as stablecoins to the wallet that paid.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      screening: fact(
        'yes',
        'Wallet and AML screening is included in the price.',
        'https://stripe.com/pricing/local-payment-methods',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDC on Ethereum, Polygon and Base, and other tokens in the US.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      solana: fact('yes', 'USDC on Solana.', 'https://docs.stripe.com/payments/stablecoin-payments'),
      'other-chains': fact(
        'no',
        'The accepted tokens are USDC, USDP and USDG.',
        'https://docs.stripe.com/payments/stablecoin-payments',
      ),
      cards: fact('yes', 'Cards, bank debits and transfers, wallets.', 'https://stripe.com/pricing'),
      'bank-payout': fact('yes', 'Payouts to a bank account are part of Stripe.', 'https://docs.stripe.com/payouts'),
      'shop-plugins': fact(
        'yes',
        'Adobe Commerce, PrestaShop, Shopware 6 and others. Stablecoins in each of them are not described.',
        'https://docs.stripe.com/use-stripe-apps',
      ),
    },
  },
  {
    id: 'coinbase-business',
    name: 'Coinbase Business',
    shortName: 'Coinbase',
    segment: 'platforms',
    url: 'https://www.coinbase.com/business',
    summary:
      'A business account at Coinbase with payment links, invoices and a checkout API for USDC and USDT, trading and withdrawals to a bank. For companies in the US and Singapore.',
    license: 'Closed',
    pricing: {
      text: 'A fee on each completed payment, shown after you sign in. The help center names 1% for merchants who moved from Coinbase Commerce.',
      sourceUrl: 'https://help.coinbase.com/en/transitioning-from-coinbase-commerce-to-coinbase-business',
      checkedAt: CHECKED,
    },
    chooseWhen:
      'You are a company in the US or Singapore and want payments, trading and withdrawals to a bank in one account.',
    tuwaDifference:
      'With TUWA the token goes to a wallet of your own instead of an account, the price is public, and the Community Edition runs on your server.',
    facts: {
      'own-wallet': fact(
        'no',
        'The payment is credited to your Coinbase Business account.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payment-links-invoices',
      ),
      'no-provider-contract': fact(
        'no',
        'Payments go through a protocol of smart contracts.',
        'https://www.coinbase.com/legal/user_agreement/united_states',
      ),
      'no-review': fact(
        'no',
        'The business and its owners are verified in the application.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/business-overview',
      ),
      'oss-server': fact(
        'partial',
        'The contracts of the Commerce Payments Protocol are MIT. The terms do not name the protocol of this product, and the service is closed.',
        'https://github.com/base/commerce-payments',
      ),
      'oss-checkout': fact(
        'undocumented',
        'Not documented.',
        'https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/overview',
      ),
      'self-host': fact(
        'undocumented',
        'Not documented: the service is hosted.',
        'https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/overview',
      ),
      'no-percentage': fact(
        'no',
        'A fee on all volume. The reference shows an example rate of 1.25%.',
        'https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/overview',
      ),
      'public-price': fact(
        'no',
        'The rate is shown after you sign in. The help center names 1% for merchants who moved from Coinbase Commerce.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payment-links-invoices',
      ),
      'no-payout-fee': fact(
        'partial',
        'Sending on Base is free. The fee of a withdrawal to a bank is not documented.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payout',
      ),
      'itemized-invoice': fact(
        'yes',
        'Lines, a discount, a tax and the addresses of both sides.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payment-links-invoices',
      ),
      'pdf-documents': fact(
        'undocumented',
        'Not documented for the buyer. Account statements come as PDF.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/tax-reporting',
      ),
      'e-invoice': fact(
        'undocumented',
        'Not documented. There is a sync with QuickBooks.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/tax-reporting',
      ),
      embedded: fact(
        'partial',
        'A checkout address to show in your page or app. A component is not documented for this product.',
        'https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/overview',
      ),
      'own-look': fact(
        'undocumented',
        'Not documented.',
        'https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/overview',
      ),
      gasless: fact(
        'partial',
        'No gas on Base. Other networks may need it.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payment-links-invoices',
      ),
      'wrong-amount': fact(
        'partial',
        'A checkout can expire or fail. Too little or too much is not documented.',
        'https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/migrate-from-commerce/api-schema-mapping',
      ),
      refunds: fact(
        'yes',
        'Full or partial by API, linked to the checkout.',
        'https://docs.cdp.coinbase.com/coinbase-business/checkout-apis/overview',
      ),
      screening: fact(
        'partial',
        'The product page names sanctions screening, without details.',
        'https://www.coinbase.com/business',
      ),
      'evm-stablecoins': fact(
        'yes',
        'USDC on Ethereum, Base, Polygon, Optimism and Arbitrum, USDT on Ethereum.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payment-links-invoices',
      ),
      solana: fact(
        'yes',
        'USDC on Solana in hosted checkouts, since October 2026.',
        'https://docs.cdp.coinbase.com/coinbase-business/introduction/changelog',
      ),
      'other-chains': fact(
        'no',
        'Payment links, invoices and checkouts take stablecoins. Bitcoin can come to the account as a deposit.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payment-links-invoices',
      ),
      cards: fact(
        'undocumented',
        'Not documented: the buyer pays in USDC or USDT.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/payment-links-invoices',
      ),
      'bank-payout': fact(
        'yes',
        'To a linked bank account, also on a schedule. For companies in the US and Singapore.',
        'https://help.coinbase.com/en/coinbase/other-topics/business/automate-withdrawals-liquidation',
      ),
      'shop-plugins': fact(
        'yes',
        'Plugins for WooCommerce, Magento (Adobe Commerce) and WHMCS.',
        'https://www.coinbase.com/business/features-checkouts',
      ),
    },
  },
];

// What one payment in stablecoins costs by the public price of the ordinary plan, without the network fee unless the price
// includes it. A test fails as soon as a payout costs something: the table has no column for it
const COSTS: CostRow[] = [
  {
    id: 'quasar-community',
    product: 'tuwa',
    name: 'Quasar Community Edition',
    group: 'own-server',
    of20: 0,
    of100: 0,
    of1000: 0,
    payout: 0,
    how: 'Free software. Not counted: your own server, from 4 GB of memory in the minimal setup, and the network fee, which the buyer pays.',
    sourceUrl: 'https://docs.tuwa.io/quasar/self-hosting',
  },
  {
    id: 'btcpay',
    product: 'btcpay',
    name: 'BTCPay Server',
    group: 'own-server',
    of20: 0,
    of100: 0,
    of1000: 0,
    payout: 0,
    how: '"There are no subscriptions, no transaction fees." Not counted: your own server, from $10 a month by their deployment page, and the network fee.',
    sourceUrl: 'https://docs.btcpayserver.org/FAQ/General/',
  },
  {
    id: 'payram',
    product: 'payram',
    name: 'PayRam',
    group: 'own-server',
    of20: null,
    of100: null,
    of1000: null,
    payout: 0,
    how: '"PayRam doesn\'t publish its commercial terms. They are agreed case by case." Collecting to your cold wallet costs the network fee, paid from your own gas wallet.',
    sourceUrl: 'https://docs.payram.com/faqs/general-faqs',
  },
  {
    id: 'quasar-cloud',
    product: 'tuwa',
    name: 'Quasar Cloud',
    group: 'hosted',
    of20: 0.21,
    of100: 0.21,
    of1000: 0.21,
    payout: 0,
    how: 'An invoice paid in one transfer uses 101 to 105 quota units; 105 are counted here, at the list price of $0.002. Units are bought in advance, once Billing offers them, and never expire. The buyer pays the network fee.',
    sourceUrl: 'https://tuwa.io/pricing',
  },
  {
    id: 'request-network',
    product: 'request-network',
    name: 'Request Network',
    group: 'hosted',
    of20: 0.18,
    of100: 0.9,
    of1000: 9.0,
    payout: 0,
    how: 'The flat 0.9% on an EVM network, with the gas and the screening of the payer in it. On Tron the payer adds $3.99 to each payment, whatever its amount.',
    sourceUrl: 'https://request.network/pricing/',
  },
  {
    id: 'moonpay-commerce',
    product: 'moonpay-commerce',
    name: 'MoonPay Commerce',
    group: 'hosted',
    of20: 0.4,
    of100: 2.0,
    of1000: 20.0,
    payout: 0,
    how: 'The standard fee of 2%, paid in stablecoins to your own wallet. With a HelioX Pass it is 1%. Payout to a bank adds 0.5%.',
    sourceUrl: 'https://dev.commerce.moonpay.com/docs/pricing-fees',
  },
  {
    id: 'orcarail',
    product: 'orcarail',
    name: 'OrcaRail',
    group: 'hosted',
    of20: 0.1,
    of100: 0.5,
    of1000: 5.0,
    payout: 0,
    how: "0.5% of the payment, after the first 100 free ones. Not counted: the support fee on top of the buyer's amount, 0.5% by default, which can be changed for each quote.",
    sourceUrl: 'https://orcarail.com/pricing/',
  },
  {
    id: 'coingate',
    product: 'coingate',
    name: 'CoinGate',
    group: 'hosted',
    of20: 0.2,
    of100: 1.0,
    of1000: 10.0,
    payout: 0,
    how: '1% of the payment. An automatic conversion at the checkout costs nothing more. A withdrawal in crypto or by SEPA is free from 50 EUR.',
    sourceUrl: 'https://coingate.com/pricing',
  },
  {
    id: 'bitpay',
    product: 'bitpay',
    name: 'BitPay',
    group: 'hosted',
    of20: 0.65,
    of100: 2.25,
    of1000: 20.25,
    payout: 0,
    how: '2% + $0.25, the tier below $500,000 a month. The price page names no fee for the daily settlement to a wallet or a bank account.',
    sourceUrl: 'https://www.bitpay.com/pricing',
  },
  {
    id: 'nowpayments',
    product: 'nowpayments',
    name: 'NOWPayments',
    group: 'hosted',
    of20: 0.2,
    of100: 1.0,
    of1000: 10.0,
    payout: 0,
    how: '1%, a payment without an exchange. Network fees of the transfer to your wallet are extra.',
    sourceUrl: 'https://nowpayments.io/help/about-nowpayments/about/what-are-your-fees',
  },
  {
    id: 'stripe',
    product: 'stripe',
    name: 'Stripe stablecoin payments',
    group: 'hosted',
    of20: 0.3,
    of100: 1.5,
    of1000: 15.0,
    payout: 0,
    how: '1.5% of the payment, with the conversion to dollars, the gas and the screening of the wallet in it. Through Link it is 0.8% until January 1, 2027, then 1%. An ordinary payout to a bank account is free.',
    sourceUrl: 'https://stripe.com/pricing/local-payment-methods',
  },
  {
    id: 'coinbase-business',
    product: 'coinbase-business',
    name: 'Coinbase Business',
    group: 'hosted',
    of20: null,
    of100: null,
    of1000: null,
    payout: null,
    how: 'The rate for a new merchant is not public. The API reference uses 1.25% as an example of a settlement.',
    sourceUrl: 'https://help.coinbase.com/en/transitioning-from-coinbase-commerce-to-coinbase-business',
  },
];

export const PAYMENTS: Comparison = {
  id: 'payments',
  route: '/comparisons/payments',
  axes: AXES,
  criteria: CRITERIA,
  segments: SEGMENTS,
  tuwa: TUWA,
  competitors: COMPETITORS,
  // The strongest of the others on the first axes: the page opens on a fair match
  defaultProduct: 'btcpay',
  dataUrl: 'https://github.com/TuwaIO/docs/blob/main/apps/docs-hub/src/lib/comparisons/payments.ts',
  costs: COSTS,
};
