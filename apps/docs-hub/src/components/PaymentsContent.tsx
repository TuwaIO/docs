'use client';

import { ARROW_RIGHT, getPolicyPageUrl, PixelArt } from '@tuwaio/docs-ui';
import { ExternalLinkIcon } from '@tuwaio/nova-core';
import { CommandLineIcon, LinkIcon } from '@tuwaio/sdk/nova-icons/24/outline';
import { CheckoutIcon, WebhooksIcon } from '@tuwaio/sdk/nova-icons/tuwa';
import type { ReactNode } from 'react';

import Link from '@/components/LocaleNextLink';
import { policyLanguageOf, useI18n } from '@/i18n';

import {
  buttonArrowClassName,
  largeButtonClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
  smallButtonClassName,
} from './buttonStyles';
import {
  homeBleedClassName,
  homeContentClassName,
  homeEdgeToEdgeClassName,
  homeFrameClassName,
  homeMarginLeftClassName,
  homeMarginRightClassName,
} from './home/homeLayout';
import { ledgerHover, ledgerProductGrid } from './home/ledgerLayout';
import { CrossMark, Kicker, SectionBar } from './home/SectionHead';
import { PaymentsNotLive } from './PaymentsNotLive';

const REFERENCE_URL = 'https://payments.docs.tuwa.io/';

/** The steps of a payment, each with its place on the shared lines: one under another, two by two, then four in a row */
const STEPS = [
  { id: 'invoice', className: `${homeMarginLeftClassName} pr-4 md:pr-8 lg:pr-6` },
  { id: 'checkout', className: 'border-t px-4 md:border-t-0 md:border-l md:px-8 lg:px-6' },
  { id: 'check', className: 'border-t px-4 md:px-8 lg:border-t-0 lg:border-l lg:px-6' },
  { id: 'receipt', className: `border-t pl-4 md:border-l md:pl-8 lg:border-t-0 lg:pl-6 ${homeMarginRightClassName}` },
] as const;

/** The ways to start, by who takes part, each with the name it has in code and the page that documents it */
const GROUPS = [
  {
    id: 'buyer',
    entries: [
      { id: 'link', Icon: LinkIcon, code: 'payUrl', href: '/quasar/api#api-1/tag/invoices' },
      {
        id: 'component',
        Icon: CheckoutIcon,
        code: '<PaymentCheckout token={…} />',
        href: `${REFERENCE_URL}?path=/docs/packages-nova-payments-overview--docs`,
      },
    ],
  },
  {
    id: 'server',
    entries: [
      {
        id: 'sdk',
        Icon: CommandLineIcon,
        code: 'payments.createInvoice()',
        href: `${REFERENCE_URL}?path=/docs/packages-quasar-sdk-overview--docs`,
      },
      {
        id: 'webhooks',
        Icon: WebhooksIcon,
        code: 'invoice.paid · verifyWebhook()',
        href: '/quasar/webhooks#payment-events',
      },
    ],
  },
] as const;

const NEXT = [
  // The setup files of a shop, on both chain families: `stackQuery` of the Stack Configurator writes this query
  {
    id: 'configurator',
    href: '/configurator?fw=next&chains=evm%2Csolana&ui=nova&payments=1',
    address: 'docs.tuwa.io/configurator',
  },
  { id: 'reference', href: REFERENCE_URL, address: 'payments.docs.tuwa.io' },
  { id: 'api', href: '/quasar/api', address: 'docs.tuwa.io/quasar/api' },
  { id: 'quota', href: '/quasar/quotas-and-limits#payments', address: 'docs.tuwa.io/quasar/quotas-and-limits' },
  { id: 'countries', href: '/countries', address: 'docs.tuwa.io/countries' },
  { id: 'comparison', href: '/comparisons/payments', address: 'docs.tuwa.io/comparisons/payments' },
] as const;

const lineClassName = 'border-[var(--tuwa-border-primary)]';
const capsClassName = 'font-mono text-[11px] font-bold uppercase leading-[1.35] tracking-[0.12em]';

/** A link of the page: another site in a new tab, a page of the hub in the language of the reader. */
function PageLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  if (href.startsWith('/'))
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/** The mark at the end of a link: the way out to another site, or the arrow on to a page of the hub. */
function LinkMark({ href, className = '' }: { href: string; className?: string }) {
  return href.startsWith('/') ? (
    <PixelArt art={ARROW_RIGHT} className={`shrink-0 ${buttonArrowClassName} ${className}`} />
  ) : (
    <ExternalLinkIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
  );
}

/** A part of the page under its bar, whose name is the heading of the part: the page has no larger title there. */
function Part({
  id,
  number,
  name,
  meta,
  children,
}: {
  id: string;
  number: number;
  name: string;
  meta: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[56px]">
      <SectionBar titleId={`${id}-title`} number={number} name={name} meta={[meta]} />
      {children}
    </section>
  );
}

/**
 * The content of `/payments`, in paper and ink, on the frame of the main page: what Quasar Payments does, with the ways
 * to its two references, the notice that it is not live yet ({@link PaymentsNotLive}) and who can use it; then three
 * parts under their bars, on shared lines of 1px: how a payment goes, in four steps; where to start, by who takes part
 * (where the buyer pays, what the server does), each way with the name it has in code; and what to read next, a row for
 * each page.
 *
 * @returns The page.
 */
export function PaymentsContent() {
  const { locale, t } = useI18n();
  const texts = t.payments;

  return (
    <div data-pagefind-body className="relative z-10">
      <div className={`${homeContentClassName} ${homeFrameClassName}`}>
        <CrossMark x="left" y="top" />
        <CrossMark x="right" y="top" />

        <header className="pt-12 pb-14 md:pt-16 md:pb-16 xl:pt-20">
          <Kicker>{texts.kicker}</Kicker>
          <h1
            className={`mt-5 font-mono text-[clamp(36px,6.2vw,76px)] leading-[0.98] font-medium text-[var(--tuwa-text-primary)] ${locale === 'uk' ? 'tracking-normal' : 'tracking-[-0.04em]'}`}
          >
            {texts.title}
          </h1>
          <p className="mt-7 max-w-[680px] text-lg leading-[1.55] text-[var(--tuwa-text-primary)]">{texts.lead}</p>
          <p className="mt-4 max-w-[680px] text-[15px] leading-[1.6] text-[var(--tuwa-text-secondary)]">
            {texts.limits}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <PageLink href={REFERENCE_URL} className={`${largeButtonClassName} ${primaryButtonClassName}`}>
              {texts.reference}
              <LinkMark href={REFERENCE_URL} />
            </PageLink>
            <PageLink href="/quasar/api" className={`${largeButtonClassName} ${secondaryButtonClassName}`}>
              {texts.api}
              <LinkMark
                href="/quasar/api"
                className="group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
              />
            </PageLink>
          </div>
          <div className="mt-8 max-w-[680px]">
            <PaymentsNotLive locale={locale} />
            <p className="mt-4 text-[15px] leading-[1.6] text-[var(--tuwa-text-secondary)]">
              {texts.access.before}
              <PageLink
                href={getPolicyPageUrl('terms', undefined, policyLanguageOf(locale))}
                className="text-[var(--tuwa-text-accent)] underline decoration-1 underline-offset-[3px]"
              >
                {texts.access.terms}
              </PageLink>
              {texts.access.after}
            </p>
          </div>
        </header>

        <Part id="steps" number={1} name={texts.bars.steps} meta={texts.meta.steps}>
          <ol className={`m-0 grid list-none grid-cols-1 p-0 md:grid-cols-2 lg:grid-cols-4 ${homeEdgeToEdgeClassName}`}>
            {STEPS.map(({ id, className }, index) => (
              <li key={id} className={`py-6 md:py-8 ${lineClassName} ${className}`}>
                <p className={`m-0 text-[var(--tuwa-text-primary)] ${capsClassName}`}>
                  <span className="text-[var(--tuwa-text-accent)]">{String(index + 1).padStart(2, '0')}</span>{' '}
                  {texts.steps[id].name}
                </p>
                <p className="m-0 mt-2.5 text-sm leading-normal text-[var(--tuwa-text-secondary)]">
                  {texts.steps[id].text}
                </p>
              </li>
            ))}
          </ol>
        </Part>

        <Part id="start" number={2} name={texts.bars.start} meta={texts.meta.parts}>
          {GROUPS.map((group) => (
            <section
              key={group.id}
              aria-labelledby={`start-${group.id}`}
              className={`border-b last:border-b-0 ${lineClassName} ${homeBleedClassName} ${ledgerProductGrid}`}
            >
              <div className={`py-6 lg:border-r lg:pr-6 ${lineClassName}`}>
                <h3
                  id={`start-${group.id}`}
                  className="m-0 font-mono text-[17px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--tuwa-text-primary)]"
                >
                  {texts.groups[group.id].name}
                </h3>
                <p className="m-0 mt-1.5 text-sm leading-[1.4] text-[var(--tuwa-text-secondary)]">
                  {texts.groups[group.id].note}
                </p>
              </div>
              <ul role="list" className={`m-0 list-none border-t p-0 lg:border-t-0 lg:pl-6 ${lineClassName}`}>
                {group.entries.map(({ id, Icon, code, href }) => (
                  <li
                    key={id}
                    className={`grid grid-cols-[34px_minmax(0,1fr)] gap-x-4 gap-y-4 border-b py-6 last:border-b-0 md:grid-cols-[34px_minmax(0,1fr)_auto] md:items-center md:gap-x-6 ${lineClassName}`}
                  >
                    <span
                      aria-hidden="true"
                      className="grid h-[34px] w-[34px] place-items-center border border-[var(--tuwa-text-primary)] text-[var(--tuwa-text-primary)] md:self-start"
                    >
                      {/* The size of the grid the icons are drawn on: at 20px their pixels come out uneven */}
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="m-0 font-mono text-lg leading-[1.25] font-bold text-[var(--tuwa-text-primary)]">
                        {texts.entries[id].name}
                      </h4>
                      <p className="m-0 mt-1.5 max-w-[640px] text-sm leading-normal text-[var(--tuwa-text-secondary)]">
                        {texts.entries[id].text}
                      </p>
                      <p className="m-0 mt-3">
                        <code className="font-mono text-[13px] text-[var(--tuwa-text-primary)]">{code}</code>
                      </p>
                    </div>
                    <div className="col-start-2 md:col-start-3">
                      <PageLink href={href} className={`${smallButtonClassName} ${secondaryButtonClassName}`}>
                        {texts.entries[id].action}
                        <LinkMark
                          href={href}
                          className="group-hover/button:translate-x-[3px] group-focus-visible/button:translate-x-[3px]"
                        />
                      </PageLink>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Part>

        <Part id="next" number={3} name={texts.bars.next} meta={texts.meta.pages}>
          {/* No crosses where its last line meets the frame: the footer starts right under it, and the sides of the frame
              that it runs on would lie over their lower half */}
          <ul role="list" className={`m-0 list-none p-0 ${homeEdgeToEdgeClassName}`}>
            {NEXT.map(({ id, href, address }) => (
              <li key={id} className={`border-b ${lineClassName}`}>
                <PageLink
                  href={href}
                  className={`group/row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-4 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--tuwa-text-accent)] md:grid-cols-[minmax(0,1fr)_auto_auto] ${ledgerHover} ${homeMarginLeftClassName} ${homeMarginRightClassName}`}
                >
                  <span className="text-[15px] leading-[1.3] font-medium text-[var(--tuwa-text-primary)] transition-colors group-hover/row:text-[var(--tuwa-text-accent)]">
                    {texts[id]}
                  </span>
                  <span className="col-start-1 font-mono text-xs leading-[1.4] text-[var(--tuwa-text-secondary)] md:col-start-2 md:row-start-1">
                    {address}
                  </span>
                  <span className="col-start-2 row-span-2 row-start-1 text-[var(--tuwa-text-secondary)] md:col-start-3 md:row-span-1">
                    <LinkMark
                      href={href}
                      className="group-hover/row:translate-x-[3px] group-focus-visible/row:translate-x-[3px]"
                    />
                  </span>
                </PageLink>
              </li>
            ))}
          </ul>
        </Part>
      </div>
    </div>
  );
}
