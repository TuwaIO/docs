'use client';

import { ARROW_RIGHT, PixelArt } from '@tuwaio/docs-ui';
import { ExternalLinkIcon } from '@tuwaio/nova-core';
import { InvoiceIcon } from '@tuwaio/sdk/nova-icons/tuwa';

import Link from '@/components/LocaleNextLink';
import { useI18n } from '@/i18n';

import { primaryButtonClassName, secondaryButtonClassName } from '../buttonStyles';

const buttonClassName =
  'group inline-flex h-11 items-center gap-2.5 whitespace-nowrap px-[18px] font-mono text-xs font-bold uppercase leading-none tracking-[0.12em] transition-colors';

const arrowClassName =
  'h-3.5 w-3.5 [--tuwa-pixel-ink:currentColor] transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:!translate-none';

/**
 * First featured entry card on the Docs Hub home page, directly beneath the hero and ahead of the ecosystem board and
 * package stages: guides integrators straight to setting up Quasar Payments on EVM and Solana.
 *
 * @returns The Payments start card.
 */
export function PaymentsStartCard() {
  const { t } = useI18n();
  const card = t.home.paymentsCard;
  const steps = [card.steps.invoice, card.steps.checkout, card.steps.check, card.steps.receipt];

  return (
    <section
      aria-labelledby="payments-start-title"
      className="mt-12 border border-[var(--tuwa-border-strong)] border-t-2 border-t-[var(--tuwa-text-accent)] bg-[var(--tuwa-docs-raised)] p-6 md:p-7"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center border border-[var(--tuwa-border-primary)] text-[var(--tuwa-text-primary)]">
              <InvoiceIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="m-0 font-mono text-[11px] font-bold uppercase leading-[1.3] tracking-[0.12em] text-[var(--tuwa-text-secondary)]">
              {card.kicker}
            </p>
          </div>
          <h2
            id="payments-start-title"
            className="mt-4 font-mono text-2xl font-medium leading-[1.15] tracking-[-0.03em] text-[var(--tuwa-text-primary)] md:text-[28px]"
          >
            {card.title}
          </h2>
          <p className="mt-2.5 max-w-[640px] text-[15px] leading-normal text-[var(--tuwa-text-secondary)]">
            {card.description}
          </p>
          <ol className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
            {steps.map((step, index) => (
              <li
                key={step}
                className="inline-flex items-center gap-2 border border-[var(--tuwa-border-primary)] px-2.5 py-1 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.1em] text-[var(--tuwa-text-secondary)]"
              >
                <span className="font-bold text-[var(--tuwa-text-accent)]">{String(index + 1).padStart(2, '0')}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3 lg:flex-col lg:items-stretch">
          <Link href="/payments" className={`${buttonClassName} justify-center ${primaryButtonClassName}`}>
            {card.primaryCta}
            <PixelArt
              art={ARROW_RIGHT}
              className={`${arrowClassName} group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]`}
            />
          </Link>
          <a
            href="https://payments.docs.tuwa.io/"
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonClassName} justify-center ${secondaryButtonClassName}`}
          >
            {card.secondaryCta}
            <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
