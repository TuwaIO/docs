// The translated pages imported by route (`COUNTRY_PAGES`): an MDX module as Nextra compiles it
declare module '*.mdx' {
  import type { EvaluateResult } from 'nextra';

  const MDXContent: EvaluateResult['default'];
  export default MDXContent;
  export const toc: EvaluateResult['toc'];
  export const metadata: EvaluateResult['metadata'];
  export const sourceCode: EvaluateResult['sourceCode'];
}
