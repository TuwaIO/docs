import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { productScores } from './comparisons';
import drawn from './comparisons/og-comparison.json';
import { PAYMENTS } from './comparisons/payments';
import { OG_IMAGE, PAGE_IMAGES, withPageMetadata } from './site';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const src = path.resolve(__dirname, '..');
const imagesAt = (route: string) => {
  const { openGraph, twitter } = withPageMetadata({ title: 'A page' }, route);
  return { openGraph: openGraph?.images, twitter: twitter?.images };
};

// The files are of tuwa.io, drawn there at 1200×630. The square picture of the logo was declared at that size: a
// messenger laid the link out for a wide picture and got a square one
describe('the picture of a link to a page of the hub', () => {
  it.each([
    ['/payments', 'og-payments'],
    ['/quasar', 'og-quasar'],
    ['/comparisons/payments', 'og-comparison'],
  ])('shows the product, in every language: %s', (route, file) => {
    const picture = PAGE_IMAGES[route];
    expect(picture).toMatchObject({ width: 1200, height: 630 });
    expect(picture?.url).toBe(`https://tuwa.io/brand/${file}.png`);
    const { alts, ...image } = picture!;
    for (const [language, alt] of [
      ['', image.alt],
      ['/uk', alts?.uk ?? image.alt],
      ['/zh-CN', alts?.['zh-CN'] ?? image.alt],
    ])
      expect(imagesAt(`${language}${route}`)).toEqual({ openGraph: [{ ...image, alt }], twitter: [image.url] });
  });

  it.each(['/', '/guides', '/quasar/webhooks', '/uk/quasar/webhooks', '/comparisons'])(
    'is the common one: %s',
    (route) => {
      expect(imagesAt(route)).toEqual({ openGraph: [OG_IMAGE], twitter: ['https://tuwa.io/brand/social.png'] });
    },
  );

  // A messenger keeps a picture for long after the page has changed. When this fails, tuwa.io draws the picture again
  // from the new facts (`scripts/previews`), and its data comes here with it
  it('shows the comparison by the facts of its page', () => {
    expect(drawn.axes).toEqual(PAYMENTS.axes.map(({ id, label }) => ({ id, label })));
    const btcpay = PAYMENTS.competitors.find(({ name }) => name === drawn.products[1]!.name)!;
    expect(drawn.products).toEqual(
      [PAYMENTS.tuwa, btcpay].map((product) => ({ name: product.name, scores: productScores(PAYMENTS, product) })),
    );
    // Its words, for those who do not see it, name the same two products and count the axes
    const { alt, alts } = PAGE_IMAGES['/comparisons/payments']!;
    expect(PAYMENTS.axes).toHaveLength(8);
    for (const [words, count] of [
      [alt, 'eight axes'],
      [alts!.uk, 'вісьмома осями'],
      [alts!['zh-CN'], '八个维度'],
    ]) {
      expect(words).toMatch(/TUWA.* BTCPay Server/);
      expect(words).toContain(count);
    }
  });

  it('is named in one place', () => {
    const files = (readdirSync(src, { recursive: true }) as string[]).filter(
      (file) => /\.(tsx?|mdx)$/.test(file) && !file.endsWith('.test.ts') && file !== path.join('lib', 'site.ts'),
    );
    expect(files.length).toBeGreaterThan(100);
    for (const file of files)
      expect(readFileSync(path.join(src, file), 'utf8'), file).not.toMatch(
        /tuwa\.io\/brand\/(preview-logo|social|og-)/,
      );
    expect(readFileSync(path.join(src, 'lib/site.ts'), 'utf8')).not.toContain('preview-logo');
  });
});
