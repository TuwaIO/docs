import type { TuwaLocale } from './locale';
import type { PolicySlug } from './policies';
import type { ThemeStateLabels } from './theme';

/**
 * Texts of the interface of a TUWA documentation site (the Nextra chrome, the footer, the language switch and the
 * note on pages that stay in English), shared by the project sites and the docs hub so every site words them the same
 * way. Page content is not part of it: each site keeps its own translated pages.
 */
export interface DocsLabels {
  /** Accessible name of the language switch in the navbar. */
  selectLanguage: string;
  /** Accessible name of the theme switch in the navbar. */
  toggleTheme: string;
  /** Accessible names and tooltips for the four states of the theme switch (system dark/light, manual dark/light). */
  themeState: ThemeStateLabels;
  /** Localized labels for the top-level TUWA site links (Payments, Quasar, Pricing, Services, Docs). */
  siteNav: {
    payments: string;
    quasar: string;
    pricing: string;
    services: string;
    docs: string;
  };
  /** The parts of the Nextra layout, passed to its props by `DocsLayout`. */
  nextra: {
    /** Title of the table of contents. */
    onThisPage: string;
    /** The button below the table of contents. */
    scrollToTop: string;
    /** The link to the source of the page on GitHub. */
    editThisPage: string;
    /** The link to a new GitHub issue about the page. */
    feedback: string;
    /** Text before the date of the last change of the page. */
    lastUpdated: string;
    /** Placeholder of the search field. */
    searchPlaceholder: string;
    /** Shown when the search finds nothing. */
    searchEmpty: string;
    /** Shown when the search index cannot be loaded. */
    searchError: string;
    /** Shown while the search index loads. */
    searchLoading: string;
    /**
     * The light option of Nextra's theme select.
     * @deprecated Nextra's own theme select is off; the theme switch of the navbar uses {@link DocsLabels.toggleTheme}.
     */
    themeLight: string;
    /**
     * The dark option of Nextra's theme select.
     * @deprecated Nextra's own theme select is off; the theme switch of the navbar uses {@link DocsLabels.toggleTheme}.
     */
    themeDark: string;
    /**
     * The system option of Nextra's theme select.
     * @deprecated Nextra's own theme select is off; the theme switch of the navbar uses {@link DocsLabels.toggleTheme}.
     */
    themeSystem: string;
  };
  /** The texts of the docs-ui `Footer` (its `labels` prop). */
  footer: {
    /** Description of TUWA. */
    description: string;
    /** License notice. */
    license: string;
    /** Payment-path caption rendered above the copyright rule. */
    tagline: string;
    /** Column headings for the Payments-first footer groups. */
    groups: {
      payments: string;
      ecosystem: string;
      company: string;
      policies: string;
    };
    /** Link labels inside the Payments-first footer groups. */
    links: {
      paymentsOverview: string;
      paymentsDocs: string;
      demoStore: string;
      quasar: string;
      pricing: string;
      docs: string;
      comparisons: string;
      quasarCommunity: string;
      services: string;
      brand: string;
      status: string;
      /** The page of tuwa.io that names the owner of the TUWA sites. */
      businessDetails: string;
    };
    /** Accessible name of the policies nav. */
    policiesAriaLabel: string;
    /** The link to all policies. */
    allPolicies: string;
    /** Copyright text after the year. */
    copyright: string;
    /** Titles of the policies. */
    policyTitles: Record<PolicySlug, string>;
  };
  /**
   * The note above a page that has no translation in the active language: on the project sites these are the package
   * READMEs and the generated API reference, which stay in English.
   */
  englishOnly: string;
  /**
   * Sidebar titles that every documentation site uses, by their English title (`Introduction`, `Packages`, `Guides`,
   * `Overview`). Empty for English.
   */
  sidebar: Record<string, string>;
  /** The texts of the flight plan of a page (`FlightPlan`): the craft that flies with the scroll, past its parts. */
  flight: {
    /** The name of the navigation of the rail, for assistive technology (the `labels.ariaLabel` of `FlightPlan`). */
    ariaLabel: string;
    /** The name of the first waypoint, the top of the page. */
    overview: string;
    /**
     * The name of the progress of the flight, which ends at the last waypoint, for assistive technology (the
     * `labels.progressLabel` of `FlightPlan`).
     */
    progressLabel: string;
  };
}

const en: DocsLabels = {
  selectLanguage: 'Select language',
  toggleTheme: 'Toggle theme',
  themeState: {
    systemDark: 'Theme: follows system (dark)',
    systemLight: 'Theme: follows system (light)',
    dark: 'Theme: dark',
    light: 'Theme: light',
  },
  siteNav: {
    payments: 'Payments',
    quasar: 'Quasar',
    pricing: 'Pricing',
    services: 'Services',
    docs: 'Docs',
  },
  nextra: {
    onThisPage: 'On This Page',
    scrollToTop: 'Scroll to top',
    editThisPage: 'Edit this page',
    feedback: 'Question? Give us feedback',
    lastUpdated: 'Last updated on',
    searchPlaceholder: 'Search documentation…',
    searchEmpty: 'No results found.',
    searchError: 'Failed to load search index.',
    searchLoading: 'Loading…',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
  },
  footer: {
    description:
      'Open-source TypeScript packages and backend software for self-custodial apps and direct-to-wallet crypto payments on EVM and Solana.',
    license: 'Licensed under Apache 2.0. Open source and free to use.',
    tagline: "From the buyer's wallet to the seller's receipt.",
    groups: {
      payments: 'Payments',
      ecosystem: 'Ecosystem',
      company: 'About',
      policies: 'Policies',
    },
    links: {
      paymentsOverview: 'Overview',
      paymentsDocs: 'Documentation',
      demoStore: 'Demo store',
      quasar: 'Quasar',
      pricing: 'Pricing',
      docs: 'Docs',
      comparisons: 'Comparisons',
      quasarCommunity: 'Quasar Community',
      services: 'Services',
      brand: 'Brand',
      status: 'Status',
      businessDetails: 'Business details',
    },
    policiesAriaLabel: 'Policies',
    allPolicies: 'All policies',
    copyright: 'All rights reserved.',
    policyTitles: {
      terms: 'Terms of Service',
      privacy: 'Privacy Policy',
      cookie: 'Cookie Policy',
      refund: 'Refund Policy',
      security: 'Security Policy',
      dpa: 'Data Processing Addendum',
    },
  },
  englishOnly:
    'This page is in English only: package READMEs and the API reference are generated from the source code and are not translated.',
  sidebar: {},
  flight: {
    ariaLabel: 'Flight plan of this page',
    overview: 'Overview',
    progressLabel: 'Flight progress',
  },
};

const uk: DocsLabels = {
  selectLanguage: 'Виберіть мову',
  toggleTheme: 'Перемкнути тему',
  themeState: {
    systemDark: 'Тема: як у системі (зараз темна)',
    systemLight: 'Тема: як у системі (зараз світла)',
    dark: 'Тема: темна',
    light: 'Тема: світла',
  },
  siteNav: {
    payments: 'Payments',
    quasar: 'Quasar',
    pricing: 'Тарифи',
    services: 'Послуги',
    docs: 'Документація',
  },
  nextra: {
    onThisPage: 'На цій сторінці',
    scrollToTop: 'Прокрутити вгору',
    editThisPage: 'Редагувати цю сторінку',
    feedback: 'Є запитання? Залиште відгук',
    lastUpdated: 'Востаннє оновлено',
    searchPlaceholder: 'Пошук у документації…',
    searchEmpty: 'Нічого не знайдено.',
    searchError: 'Не вдалося завантажити пошуковий індекс.',
    searchLoading: 'Завантаження…',
    themeLight: 'Світла',
    themeDark: 'Темна',
    themeSystem: 'Системна',
  },
  footer: {
    description:
      'Open-source TypeScript пакети та бекенд для self-custodial застосунків і прямих криптоплатежів на гаманець у мережах EVM і Solana.',
    license: 'Ліцензовано під Apache 2.0. Відкритий код та безкоштовне використання.',
    tagline: 'Від гаманця покупця до квитанції продавця.',
    groups: {
      payments: 'Payments',
      ecosystem: 'Екосистема',
      company: 'Про TUWA',
      policies: 'Політики',
    },
    links: {
      paymentsOverview: 'Огляд',
      paymentsDocs: 'Документація',
      demoStore: 'Демо-магазин',
      quasar: 'Quasar',
      pricing: 'Тарифи',
      docs: 'Документація',
      comparisons: 'Порівняння',
      quasarCommunity: 'Quasar Community',
      services: 'Послуги',
      brand: 'Бренд',
      status: 'Стан системи',
      businessDetails: 'Реквізити',
    },
    policiesAriaLabel: 'Політики',
    allPolicies: 'Усі політики',
    copyright: 'Усі права захищено.',
    policyTitles: {
      terms: 'Умови надання послуг',
      privacy: 'Політика конфіденційності',
      cookie: 'Політика щодо файлів cookie',
      refund: 'Політика повернення коштів',
      security: 'Політика безпеки',
      dpa: 'Додаток про обробку даних',
    },
  },
  englishOnly:
    'Ця сторінка доступна лише англійською: README пакетів і довідник API генеруються з вихідного коду й не перекладаються.',
  sidebar: {
    Introduction: 'Вступ',
    Packages: 'Пакети',
    Guides: 'Посібники',
    Overview: 'Огляд',
  },
  flight: {
    ariaLabel: 'План польоту цієї сторінки',
    overview: 'Огляд',
    progressLabel: 'Прогрес польоту',
  },
};

const zhCN: DocsLabels = {
  selectLanguage: '选择语言',
  toggleTheme: '切换主题',
  themeState: {
    systemDark: '主题：跟随系统设置（深色）',
    systemLight: '主题：跟随系统设置（浅色）',
    dark: '主题：深色',
    light: '主题：浅色',
  },
  siteNav: {
    payments: 'Payments',
    quasar: 'Quasar',
    pricing: '定价',
    services: '服务',
    docs: '文档',
  },
  nextra: {
    onThisPage: '本页目录',
    scrollToTop: '返回顶部',
    editThisPage: '编辑此页',
    feedback: '有疑问？向我们反馈',
    lastUpdated: '最后更新于',
    searchPlaceholder: '搜索文档…',
    searchEmpty: '未找到匹配结果。',
    searchError: '加载搜索索引失败。',
    searchLoading: '正在加载…',
    themeLight: '浅色',
    themeDark: '深色',
    themeSystem: '跟随系统',
  },
  footer: {
    description: '面向 EVM 与 Solana 上非托管应用及直达钱包加密支付的开源 TypeScript 包和后端软件。',
    license: '基于 Apache 2.0 协议开源。完全免费使用。',
    tagline: '从买方的钱包到卖方的收据。',
    groups: {
      payments: 'Payments',
      ecosystem: '生态',
      company: '关于 TUWA',
      policies: '法律与安全政策',
    },
    links: {
      paymentsOverview: '概览',
      paymentsDocs: '文档',
      demoStore: '演示商店',
      quasar: 'Quasar',
      pricing: '定价',
      docs: '文档',
      comparisons: '对比分析',
      quasarCommunity: 'Quasar Community',
      services: '服务',
      brand: '品牌',
      status: '系统状态',
      businessDetails: '经营者信息',
    },
    policiesAriaLabel: '法律与安全政策',
    allPolicies: '全部政策',
    copyright: '保留所有权利。',
    policyTitles: {
      terms: '服务条款',
      privacy: '隐私政策',
      cookie: 'Cookie 政策',
      refund: '退款政策',
      security: '安全政策',
      dpa: '数据处理协议（DPA）',
    },
  },
  englishOnly: '本页仅提供英文版：软件包 README 与 API 参考由源代码生成，不提供翻译。',
  sidebar: {
    Introduction: '简介',
    Packages: '软件包',
    Guides: '指南',
    Overview: '概览',
  },
  flight: {
    ariaLabel: '本页飞行计划',
    overview: '概览',
    progressLabel: '飞行进度',
  },
};

/**
 * The {@link DocsLabels} of every {@link TuwaLocale}. `DocsLayout` and `LocalizedPage` (`@tuwaio/docs-ui/nextra`) read
 * them; the docs hub builds its own dictionaries on them.
 */
export const docsLabels: Readonly<Record<TuwaLocale, DocsLabels>> = { en, uk, 'zh-CN': zhCN };
