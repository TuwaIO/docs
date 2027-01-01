'use client';

import { ARROW_RIGHT, type FlightWaypoint, PixelArt } from '@tuwaio/docs-ui';
import type { ReactNode } from 'react';

import Link from '@/components/LocaleNextLink';
import { formatLabel, useI18n } from '@/i18n';
import { type Comparison, formatCheckDate, verifiedAsOf } from '@/lib/comparisons';
import type { ComparisonTexts } from '@/lib/comparisons/texts';
import { formatPlural } from '@/lib/plural';

import {
  buttonArrowClassName,
  largeButtonClassName,
  primaryButtonClassName,
  secondaryButtonClassName,
} from '../buttonStyles';
import { homeContentClassName, homeFrameClassName } from '../home/homeLayout';
import { CrossMark, DottedParts, Kicker, SectionBar, SectionHead } from '../home/SectionHead';
import { PageFlightPlan } from '../PageFlightPlan';
import { ChooseInstead } from './ChooseInstead';
import { useComparison } from './ComparisonContext';
import { ComparisonProvider } from './ComparisonProvider';
import { ComparisonRadar } from './ComparisonRadar';
import { capsClassName } from './comparisonStyles';
import { ComparisonSwitch } from './ComparisonSwitch';
import { CriteriaMatrix } from './CriteriaMatrix';
import { Methodology } from './Methodology';
import { PaymentCosts } from './PaymentCosts';

const lineClassName = 'border-[var(--tuwa-border-primary)]';

/** A part of a comparison page under a bar of its own. */
interface ComparisonSection {
  /** The id of the section, the target of the links to it */
  id: string;
  /** Its short name, for its bar and the flight plan */
  name: string;
  /** What it holds, on the right of its bar */
  meta: ReactNode[];
  title: string;
  lead: string;
  content: ReactNode;
}

/**
 * A section of a comparison page, as a section of the main page: its bar, which sticks under the header (`01 / Radar`), its
 * title in large mono with its lead, then its content.
 *
 * @param props.section - The section.
 * @param props.number - Its number, from 1.
 * @returns The section.
 */
function Section({ section, number }: { section: ComparisonSection; number: number }) {
  const { id, name, meta, title, lead, content } = section;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-[104px] scroll-mt-[56px]">
      <SectionBar number={number} name={name} meta={meta} />
      <div className="pt-12">
        <SectionHead id={`${id}-title`} title={title} lead={lead} />
      </div>
      <div className="mt-11">{content}</div>
    </section>
  );
}

interface ComparisonsContentProps {
  comparison: Comparison;
  texts: ComparisonTexts;
  /** Where the two buttons at the end of the page lead */
  next: { primary: string; secondary: string };
  /** What the page says before its sections, under the lead */
  notice?: ReactNode;
  /** A section of this comparison alone, before the methodology */
  extraSection?: ComparisonSection;
}

/**
 * A comparison page, in paper and ink, on the frame of the main page: the way to the other comparison, the kicker (when the
 * facts were verified, how many products and criteria), the title in large mono and the lead; then its sections, each under
 * its bar: the radar (with the TUWA projects that do the job of each segment, on shared lines), the costs where the
 * comparison has them, every criterion with its sources, when to choose another product, a section of its own if it has
 * one, and the methodology; and two buttons to start with. Beside it flies the craft of its flight plan
 * (`PageFlightPlan`), from the top of the page to those buttons, the Earth.
 *
 * @returns The page.
 */
export function ComparisonsContent({ comparison, texts, ...rest }: ComparisonsContentProps) {
  return (
    <ComparisonProvider comparison={comparison} texts={texts}>
      <ComparisonPage {...rest} />
    </ComparisonProvider>
  );
}

function ComparisonPage({ next, notice, extraSection }: Omit<ComparisonsContentProps, 'comparison' | 'texts'>) {
  const { locale, t } = useI18n();
  const { comparison, texts, segmentLabel } = useComparison();
  const extra = t.ui.comparisonsExtra;
  const names = texts.sections;
  const checked = formatCheckDate(verifiedAsOf(comparison), locale);
  const verified = formatLabel(extra.verifiedBadge, { date: checked });
  const products = formatPlural(extra.productsCount, comparison.competitors.length, locale);
  const criteria = formatPlural(extra.criteriaCount, comparison.criteria.length, locale);

  const sections: ComparisonSection[] = [
    {
      id: 'radar',
      name: names.radar,
      meta: [products, criteria],
      title: texts.radar.title,
      lead: texts.radar.lead,
      content: (
        <>
          {/* The TUWA projects that do the job of each segment */}
          <dl className={`m-0 grid grid-cols-1 border-t border-l md:grid-cols-2 ${lineClassName}`}>
            {comparison.segments.map((segment) => (
              <div
                key={segment.id}
                className={`flex flex-col gap-1.5 border-r border-b bg-[var(--tuwa-docs-raised)] px-4 py-3.5 ${lineClassName}`}
              >
                <dt className={`text-[var(--tuwa-text-secondary)] ${capsClassName}`}>{segmentLabel(segment)}</dt>
                <dd className="m-0 font-mono text-sm leading-[1.35] font-bold text-[var(--tuwa-text-primary)]">
                  {segment.counterpart}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <ComparisonRadar />
          </div>
        </>
      ),
    },
    // Right after the radar: under the alternatives, a phone would scroll past them all to the price
    ...(texts.costs && names.cost
      ? [
          {
            id: 'cost',
            name: names.cost,
            meta: [checked],
            title: texts.costs.title,
            lead: texts.costs.lead,
            content: <PaymentCosts />,
          },
        ]
      : []),
    {
      id: 'criteria',
      name: names.criteria,
      meta: [criteria, verified],
      title: texts.criteria.title,
      lead: t.comparisons.matrix.lead,
      content: <CriteriaMatrix />,
    },
    {
      id: 'choose-instead',
      name: names.alternatives,
      meta: [products],
      title: texts.alternatives.title,
      lead: texts.alternatives.lead,
      content: <ChooseInstead />,
    },
    ...(extraSection ? [extraSection] : []),
    {
      id: 'methodology',
      name: names.method,
      meta: [verified],
      title: texts.method.title,
      lead: texts.method.lead,
      content: <Methodology />,
    },
  ];

  // The flight of the page: from its top past its sections, and the segments of the alternatives, to its end, where the
  // reader starts: the Earth
  const waypoints: FlightWaypoint[] = [
    { id: 'overview', kind: 'section', number: '00', name: t.common.flight.overview },
    ...sections.flatMap(({ id, name }, index): FlightWaypoint[] => [
      { id, kind: 'section', number: String(index + 1).padStart(2, '0'), name },
      ...(id === 'choose-instead'
        ? comparison.segments.map((segment): FlightWaypoint => ({
            id: `segment-${segment.id}`,
            kind: 'stage',
            name: segmentLabel(segment),
          }))
        : []),
    ]),
    { id: 'next', kind: 'section', name: names.next },
  ];

  return (
    <>
      {/* Outside the page below: its strip lies over the line of the header */}
      <PageFlightPlan waypoints={waypoints} />
      <div data-pagefind-body className="relative z-10">
        <div className={`${homeContentClassName} ${homeFrameClassName}`}>
          <CrossMark x="left" y="top" />
          <CrossMark x="right" y="top" />

          <header id="overview" className="scroll-mt-24 pt-12 md:pt-16 xl:pt-20">
            <ComparisonSwitch current={comparison.id} />
            <Kicker>
              <DottedParts parts={[verified, products, criteria]} />
            </Kicker>
            <h1
              className={`mt-5 max-w-[960px] font-mono text-[clamp(36px,6.2vw,76px)] leading-[0.98] font-medium text-[var(--tuwa-text-primary)] [&:lang(zh)]:break-keep ${locale === 'uk' ? 'tracking-normal' : 'tracking-[-0.04em]'}`}
            >
              {texts.title}
            </h1>
            <p className="mt-7 max-w-[680px] text-lg leading-[1.55] text-[var(--tuwa-text-primary)]">
              {texts.description}
            </p>
            {notice && <div className="mt-8 max-w-[680px]">{notice}</div>}
          </header>

          {sections.map((section, index) => (
            <Section key={section.id} section={section} number={index + 1} />
          ))}

          {/* Next steps */}
          <section
            id="next"
            aria-labelledby="comparisons-next"
            className={`mt-[104px] flex scroll-mt-[56px] flex-col gap-6 border-t pt-10 md:flex-row md:items-center md:justify-between ${lineClassName}`}
          >
            <h2
              id="comparisons-next"
              className="m-0 font-mono text-[clamp(24px,3vw,34px)] leading-[1.1] font-medium tracking-[-0.03em] text-[var(--tuwa-text-primary)]"
            >
              {texts.next.heading}
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link href={next.primary} className={`${largeButtonClassName} ${primaryButtonClassName}`}>
                {texts.next.primary}
                <PixelArt
                  art={ARROW_RIGHT}
                  className={`${buttonArrowClassName} group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]`}
                />
              </Link>
              <Link href={next.secondary} className={`${largeButtonClassName} ${secondaryButtonClassName}`}>
                {texts.next.secondary}
                <PixelArt
                  art={ARROW_RIGHT}
                  className={`${buttonArrowClassName} group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]`}
                />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
