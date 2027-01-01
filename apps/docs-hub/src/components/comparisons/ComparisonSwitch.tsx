'use client';

import Link from '@/components/LocaleNextLink';
import { useI18n } from '@/i18n';
import type { Comparison } from '@/lib/comparisons';

const PAGES = [
  { id: 'payments', href: '/comparisons/payments' },
  { id: 'packages', href: '/comparisons' },
] as const;

/**
 * The way between the two comparisons, at the top of both: two links that look as the chips of the product picker, the
 * open page a block of ink. Each comparison is a page of its own, so these are links, not tabs.
 *
 * @param props.current - The open comparison.
 * @returns The links.
 */
export function ComparisonSwitch({ current }: { current: Comparison['id'] }) {
  const texts = useI18n().t.comparisons.switch;
  return (
    <nav aria-label={texts.aria} className="mb-6 flex pr-px pb-px">
      {PAGES.map(({ id, href }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === current ? 'page' : undefined}
          className={`-mr-px -mb-px inline-flex h-10 items-center border px-4 font-mono text-[11px] font-bold uppercase leading-none tracking-[0.08em] whitespace-nowrap transition-colors ${id === current ? 'relative z-[1] border-[var(--tuwa-text-primary)] bg-[var(--tuwa-text-primary)] text-[var(--tuwa-docs-paper)]' : 'border-[var(--tuwa-border-strong)] text-[var(--tuwa-text-primary)] hover:bg-[color-mix(in_srgb,var(--tuwa-text-primary)_3.5%,transparent)]'}`}
        >
          {texts[id]}
        </Link>
      ))}
    </nav>
  );
}
