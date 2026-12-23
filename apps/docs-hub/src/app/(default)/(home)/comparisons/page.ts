// `.ts` and not `.tsx`: Nextra reads every `page.tsx` outside a dynamic folder into its page map, and the header of the MDX
// sections would then lead to this page, not to the address that `_meta` gives the section (`/comparisons/payments`)
export { default, metadata } from './ComparisonsPage';
