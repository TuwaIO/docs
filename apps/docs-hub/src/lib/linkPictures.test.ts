import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it, vi } from 'vitest';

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
  it.each(['/payments', '/quasar'])('shows the product, in every language: %s', (route) => {
    const picture = PAGE_IMAGES[route];
    expect(picture).toMatchObject({ width: 1200, height: 630 });
    expect(picture?.url).toBe(`https://tuwa.io/brand/og-${route.slice(1)}.png`);
    for (const language of ['', '/uk', '/zh-CN'])
      expect(imagesAt(`${language}${route}`)).toEqual({ openGraph: [picture], twitter: [picture!.url] });
  });

  it.each(['/', '/guides', '/quasar/webhooks', '/uk/quasar/webhooks', '/comparisons'])(
    'is the common one: %s',
    (route) => {
      expect(imagesAt(route)).toEqual({ openGraph: [OG_IMAGE], twitter: ['https://tuwa.io/brand/social.png'] });
    },
  );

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
