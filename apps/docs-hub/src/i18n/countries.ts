import type { LocalizedPageLoaders } from '@tuwaio/docs-ui/nextra/page';

/**
 * The translations of the country pages (`src/content/countries`) by route: each is served at the language URL of its page
 * (`/uk/countries/ukraine`) by the countries route, which `createSectionPage` gives them. Every English page has both.
 */
export const COUNTRY_PAGES: Readonly<Record<string, LocalizedPageLoaders>> = {
  '/countries': {
    uk: () => import('./uk/countries/index.mdx'),
    'zh-CN': () => import('./zh-CN/countries/index.mdx'),
  },
  '/countries/afghanistan': {
    uk: () => import('./uk/countries/afghanistan.mdx'),
    'zh-CN': () => import('./zh-CN/countries/afghanistan.mdx'),
  },
  '/countries/argentina': {
    uk: () => import('./uk/countries/argentina.mdx'),
    'zh-CN': () => import('./zh-CN/countries/argentina.mdx'),
  },
  '/countries/australia': {
    uk: () => import('./uk/countries/australia.mdx'),
    'zh-CN': () => import('./zh-CN/countries/australia.mdx'),
  },
  '/countries/brazil': {
    uk: () => import('./uk/countries/brazil.mdx'),
    'zh-CN': () => import('./zh-CN/countries/brazil.mdx'),
  },
  '/countries/canada': {
    uk: () => import('./uk/countries/canada.mdx'),
    'zh-CN': () => import('./zh-CN/countries/canada.mdx'),
  },
  '/countries/eu': {
    uk: () => import('./uk/countries/eu.mdx'),
    'zh-CN': () => import('./zh-CN/countries/eu.mdx'),
  },
  '/countries/georgia': {
    uk: () => import('./uk/countries/georgia.mdx'),
    'zh-CN': () => import('./zh-CN/countries/georgia.mdx'),
  },
  '/countries/hong-kong': {
    uk: () => import('./uk/countries/hong-kong.mdx'),
    'zh-CN': () => import('./zh-CN/countries/hong-kong.mdx'),
  },
  '/countries/india': {
    uk: () => import('./uk/countries/india.mdx'),
    'zh-CN': () => import('./zh-CN/countries/india.mdx'),
  },
  '/countries/indonesia': {
    uk: () => import('./uk/countries/indonesia.mdx'),
    'zh-CN': () => import('./zh-CN/countries/indonesia.mdx'),
  },
  '/countries/israel': {
    uk: () => import('./uk/countries/israel.mdx'),
    'zh-CN': () => import('./zh-CN/countries/israel.mdx'),
  },
  '/countries/japan': {
    uk: () => import('./uk/countries/japan.mdx'),
    'zh-CN': () => import('./zh-CN/countries/japan.mdx'),
  },
  '/countries/kazakhstan': {
    uk: () => import('./uk/countries/kazakhstan.mdx'),
    'zh-CN': () => import('./zh-CN/countries/kazakhstan.mdx'),
  },
  '/countries/kenya': {
    uk: () => import('./uk/countries/kenya.mdx'),
    'zh-CN': () => import('./zh-CN/countries/kenya.mdx'),
  },
  '/countries/korea': {
    uk: () => import('./uk/countries/korea.mdx'),
    'zh-CN': () => import('./zh-CN/countries/korea.mdx'),
  },
  '/countries/libya': {
    uk: () => import('./uk/countries/libya.mdx'),
    'zh-CN': () => import('./zh-CN/countries/libya.mdx'),
  },
  '/countries/macao': {
    uk: () => import('./uk/countries/macao.mdx'),
    'zh-CN': () => import('./zh-CN/countries/macao.mdx'),
  },
  '/countries/mainland-china': {
    uk: () => import('./uk/countries/mainland-china.mdx'),
    'zh-CN': () => import('./zh-CN/countries/mainland-china.mdx'),
  },
  '/countries/mexico': {
    uk: () => import('./uk/countries/mexico.mdx'),
    'zh-CN': () => import('./zh-CN/countries/mexico.mdx'),
  },
  '/countries/myanmar': {
    uk: () => import('./uk/countries/myanmar.mdx'),
    'zh-CN': () => import('./zh-CN/countries/myanmar.mdx'),
  },
  '/countries/nigeria': {
    uk: () => import('./uk/countries/nigeria.mdx'),
    'zh-CN': () => import('./zh-CN/countries/nigeria.mdx'),
  },
  '/countries/philippines': {
    uk: () => import('./uk/countries/philippines.mdx'),
    'zh-CN': () => import('./zh-CN/countries/philippines.mdx'),
  },
  '/countries/serbia': {
    uk: () => import('./uk/countries/serbia.mdx'),
    'zh-CN': () => import('./zh-CN/countries/serbia.mdx'),
  },
  '/countries/singapore': {
    uk: () => import('./uk/countries/singapore.mdx'),
    'zh-CN': () => import('./zh-CN/countries/singapore.mdx'),
  },
  '/countries/somalia': {
    uk: () => import('./uk/countries/somalia.mdx'),
    'zh-CN': () => import('./zh-CN/countries/somalia.mdx'),
  },
  '/countries/south-africa': {
    uk: () => import('./uk/countries/south-africa.mdx'),
    'zh-CN': () => import('./zh-CN/countries/south-africa.mdx'),
  },
  '/countries/south-sudan': {
    uk: () => import('./uk/countries/south-sudan.mdx'),
    'zh-CN': () => import('./zh-CN/countries/south-sudan.mdx'),
  },
  '/countries/sudan': {
    uk: () => import('./uk/countries/sudan.mdx'),
    'zh-CN': () => import('./zh-CN/countries/sudan.mdx'),
  },
  '/countries/switzerland': {
    uk: () => import('./uk/countries/switzerland.mdx'),
    'zh-CN': () => import('./zh-CN/countries/switzerland.mdx'),
  },
  '/countries/syria': {
    uk: () => import('./uk/countries/syria.mdx'),
    'zh-CN': () => import('./zh-CN/countries/syria.mdx'),
  },
  '/countries/thailand': {
    uk: () => import('./uk/countries/thailand.mdx'),
    'zh-CN': () => import('./zh-CN/countries/thailand.mdx'),
  },
  '/countries/turkiye': {
    uk: () => import('./uk/countries/turkiye.mdx'),
    'zh-CN': () => import('./zh-CN/countries/turkiye.mdx'),
  },
  '/countries/ukraine': {
    uk: () => import('./uk/countries/ukraine.mdx'),
    'zh-CN': () => import('./zh-CN/countries/ukraine.mdx'),
  },
  '/countries/united-arab-emirates': {
    uk: () => import('./uk/countries/united-arab-emirates.mdx'),
    'zh-CN': () => import('./zh-CN/countries/united-arab-emirates.mdx'),
  },
  '/countries/united-kingdom': {
    uk: () => import('./uk/countries/united-kingdom.mdx'),
    'zh-CN': () => import('./zh-CN/countries/united-kingdom.mdx'),
  },
  '/countries/united-states': {
    uk: () => import('./uk/countries/united-states.mdx'),
    'zh-CN': () => import('./zh-CN/countries/united-states.mdx'),
  },
  '/countries/venezuela': {
    uk: () => import('./uk/countries/venezuela.mdx'),
    'zh-CN': () => import('./zh-CN/countries/venezuela.mdx'),
  },
  '/countries/vietnam': {
    uk: () => import('./uk/countries/vietnam.mdx'),
    'zh-CN': () => import('./zh-CN/countries/vietnam.mdx'),
  },
  '/countries/yemen': {
    uk: () => import('./uk/countries/yemen.mdx'),
    'zh-CN': () => import('./zh-CN/countries/yemen.mdx'),
  },
};
