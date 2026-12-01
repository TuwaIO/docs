import { COUNTRY_PAGES } from '@/i18n/countries';
import { createSectionPage } from '@/lib/nextraSection';

const { generateStaticParams, generateMetadata, Page } = createSectionPage('countries', 'Countries', COUNTRY_PAGES);

export { generateMetadata, generateStaticParams };
export default Page;
