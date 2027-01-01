import { COUNTRY_PAGES } from '@/i18n/countries';
import { createSectionPage } from '@/lib/nextraSection';

// Each page in the language of its URL: the translations of `COUNTRY_PAGES`
const { generateStaticParams, generateMetadata, Page } = createSectionPage('countries', 'Countries', COUNTRY_PAGES);

// Only the pages that exist: the 404 of an unknown one stays static
export const dynamicParams = false;

export { generateMetadata, generateStaticParams };
export default Page;
