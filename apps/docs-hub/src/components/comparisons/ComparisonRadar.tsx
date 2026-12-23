'use client';

import { ExternalLinkIcon } from '@tuwaio/nova-core';
import { useEffect, useRef, useState } from 'react';

import { useI18n } from '@/i18n';
import { type Axis, type Criterion, fullNameOf, type Product, productScores, shortNameOf } from '@/lib/comparisons';

import { useComparison } from './ComparisonContext';
import { capsClassName, chipClassName, frameClassName, noteClassName } from './comparisonStyles';
import { MarkIcon, SourceRef } from './MarkIcon';

/**
 * What is said of a product, in the cell it shares with the same of every other one: the cell is as large as the largest
 * of them, so nothing moves when another product is chosen.
 *
 * @param shown - Whether it is of the chosen product; the others are out of sight, out of reach of the keyboard and of a
 *   screen reader.
 * @returns The classes of its place.
 */
const inOneCell = (shown: boolean) => `[grid-area:1/1] ${shown ? '' : 'invisible'}`;

/** A drawing of the radar, in the units of its `viewBox`. */
interface Geometry {
  width: number;
  height: number;
  /** The centre and the radius of the outer ring */
  cx: number;
  cy: number;
  radius: number;
  /** How far the labels of the axes stand from the outer ring */
  labelGap: number;
  /** The sides of the squares that mark a score: of TUWA, and the smaller one of the other product */
  points: [number, number];
  /** Whether the rings carry their numbers */
  numbered: boolean;
  className: string;
  labelClassName: string;
}

/** Six axes: one drawing for every width, whose labels grow on phones. */
const SIX_AXES: Geometry[] = [
  {
    width: 560,
    height: 425,
    cx: 280,
    cy: 205,
    radius: 150,
    labelGap: 22,
    points: [8, 6],
    numbered: true,
    className: 'max-w-[620px]',
    labelClassName: 'text-[12px] tracking-[0.06em] max-sm:text-[17px] max-sm:tracking-normal',
  },
];

/**
 * Eight axes: a drawing from 768px and one of its own for narrower screens. Scaled down, the wide one gave labels of less
 * than 8px on the narrowest phones; this one is drawn there unit by pixel.
 */
const EIGHT_AXES: Geometry[] = [
  {
    width: 560,
    height: 430,
    cx: 280,
    cy: 212,
    radius: 150,
    labelGap: 20,
    points: [8, 6],
    numbered: true,
    className: 'max-w-[620px] max-md:hidden',
    labelClassName: 'text-[12px] tracking-[0.06em]',
  },
  {
    width: 254,
    height: 222,
    cx: 127,
    cy: 110,
    radius: 66,
    labelGap: 11,
    points: [7, 5],
    numbered: false,
    className: 'max-w-[330px] md:hidden',
    labelClassName: 'text-[11px] tracking-normal',
  },
];

const RINGS = [25, 50, 75, 100];

const lineClassName = 'border-[var(--tuwa-border-primary)]';

// The angle of an axis: the first one points up, the others follow clockwise
const angleOf = (index: number, axes: number) => -Math.PI / 2 + (index * 2 * Math.PI) / axes;

function pointAt({ cx, cy, radius }: Geometry, index: number, axes: number, value: number): [number, number] {
  const r = (Math.max(0, Math.min(100, value)) / 100) * radius;
  return [cx + r * Math.cos(angleOf(index, axes)), cy + r * Math.sin(angleOf(index, axes))];
}

const polygon = (geometry: Geometry, values: number[]) =>
  values
    .map((value, index) =>
      pointAt(geometry, index, values.length, value)
        .map((n) => n.toFixed(1))
        .join(','),
    )
    .join(' ');

// Moves the competitor's polygon to its new scores (ease-out, 550 ms; instant with reduced motion)
function useTweenedScores(target: number[]): number[] {
  const [values, setValues] = useState(target);
  const current = useRef(target);
  const key = target.join(',');

  useEffect(() => {
    const goal = key.split(',').map(Number);
    const from = current.current;
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 550;
    const start = performance.now();
    let frame = 0;

    const step = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const next = goal.map((value, index) => from[index] + (value - from[index]) * eased);
      current.current = next;
      setValues(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return values;
}

// Splits a long axis label into two lines at the space closest to its middle
function labelLines(label: string): string[] {
  const spaces = [...label.matchAll(/ /g)].map((match) => match.index ?? 0);
  if (label.length <= 10 || spaces.length === 0) return [label];
  const split = spaces.reduce((best, index) =>
    Math.abs(index - label.length / 2) < Math.abs(best - label.length / 2) ? index : best,
  );
  return [label.slice(0, split), label.slice(split + 1)];
}

/** Placement of an axis label around the radar */
function labelPlacement(
  { cx, cy, radius, labelGap }: Geometry,
  index: number,
  axes: number,
): { x: number; y: number; anchor: 'start' | 'middle' | 'end' } {
  const angle = angleOf(index, axes);
  const x = cx + (radius + labelGap) * Math.cos(angle);
  const y = cy + (radius + labelGap) * Math.sin(angle);
  const cos = Math.cos(angle);
  const anchor = Math.abs(cos) < 0.1 ? 'middle' : cos > 0 ? 'start' : 'end';
  const dy = Math.sin(angle) < -0.9 ? -4 : Math.sin(angle) > 0.9 ? 14 : 5;
  return { x, y: y + dy, anchor };
}

/**
 * One drawing of the radar: rings and spokes of 1px, TUWA lit and solid, the other product in ink and dashed on top, square
 * points on the scores, and the axes by their names, where a click shows the criteria of the axis.
 *
 * @param props.geometry - The drawing.
 * @param props.label - What the picture shows, in words.
 * @param props.tuwa - The scores of TUWA.
 * @param props.other - The scores of the other product, on their way to where they are.
 * @param props.active - The id of the axis whose criteria are open.
 * @param props.onAxis - Opens the criteria of an axis.
 * @returns The drawing.
 */
function RadarDrawing({
  geometry,
  label,
  tuwa,
  other,
  active,
  onAxis,
}: {
  geometry: Geometry;
  label: string;
  tuwa: number[];
  other: number[];
  active: string;
  onAxis: (id: string) => void;
}) {
  const { comparison, axisText } = useComparison();
  const { axes } = comparison;
  const { cx, cy } = geometry;

  const points = (values: number[], side: number, fill: string) =>
    values.map((value, index) => {
      const [x, y] = pointAt(geometry, index, axes.length, value);
      return (
        <rect
          key={axes[index]!.id}
          x={x - side / 2}
          y={y - side / 2}
          width={side}
          height={side}
          className={`${fill} stroke-[var(--tuwa-docs-raised)]`}
          strokeWidth={1.5}
        />
      );
    });

  return (
    <svg
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      className={`mx-auto mt-2 h-auto w-full select-none overflow-visible ${geometry.className}`}
      role="img"
      aria-label={label}
    >
      {/* Rings and spokes: lines of 1px, the outer ring the strongest */}
      {RINGS.map((ring) => (
        <polygon
          key={ring}
          points={polygon(
            geometry,
            axes.map(() => ring),
          )}
          fill="none"
          className={ring === 100 ? 'stroke-[var(--tuwa-border-strong)]' : 'stroke-[var(--tuwa-border-primary)]'}
          strokeWidth={1}
        />
      ))}
      {axes.map((item, index) => {
        const [x, y] = pointAt(geometry, index, axes.length, 100);
        return (
          <line
            key={item.id}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            className={item.id === active ? 'stroke-[var(--tuwa-text-primary)]' : 'stroke-[var(--tuwa-border-primary)]'}
            strokeWidth={1}
          />
        );
      })}
      {geometry.numbered &&
        RINGS.map((ring) => {
          const [, y] = pointAt(geometry, 0, axes.length, ring);
          return (
            <text key={ring} x={cx + 5} y={y + 11} className="fill-[var(--tuwa-text-secondary)] font-mono text-[9px]">
              {ring}
            </text>
          );
        })}

      {/* Fills: flat, the other product under TUWA */}
      <polygon points={polygon(geometry, other)} className="fill-[var(--tuwa-text-primary)]" fillOpacity={0.07} />
      <polygon points={polygon(geometry, tuwa)} className="fill-[var(--tuwa-docs-lit)]" fillOpacity={0.16} />

      {/* Outlines: TUWA solid, the other product dashed on top, so both stay visible where they overlap */}
      <polygon
        points={polygon(geometry, tuwa)}
        fill="none"
        className="stroke-[var(--tuwa-docs-lit)]"
        strokeWidth={2}
        strokeLinejoin="miter"
      />
      <polygon
        points={polygon(geometry, other)}
        fill="none"
        className="stroke-[var(--tuwa-text-primary)]"
        strokeWidth={1.5}
        strokeDasharray="5 4"
        strokeLinejoin="miter"
      />
      {points(tuwa, geometry.points[0], 'fill-[var(--tuwa-docs-lit)]')}
      {points(other, geometry.points[1], 'fill-[var(--tuwa-text-primary)]')}

      {/* Axis labels: a click shows the criteria of the axis */}
      {axes.map((item, index) => {
        const { x, y, anchor } = labelPlacement(geometry, index, axes.length);
        const axisLabel = axisText(item).label;
        // Only the side labels need two lines: the top and bottom ones have the whole width
        const lines = anchor === 'middle' ? [axisLabel] : labelLines(axisLabel);
        const sin = Math.sin(angleOf(index, axes.length));
        // Bottom labels grow down, the top one up, side ones around their anchor point
        const shift = sin > 0.9 ? 0 : sin < -0.9 ? lines.length - 1 : (lines.length - 1) / 2;
        return (
          <text
            key={item.id}
            x={x}
            y={y}
            textAnchor={anchor}
            onClick={() => onAxis(item.id)}
            className={`cursor-pointer font-mono font-bold uppercase transition-colors ${geometry.labelClassName} ${item.id === active ? 'fill-[var(--tuwa-text-accent)]' : 'fill-[var(--tuwa-text-secondary)] hover:fill-[var(--tuwa-text-primary)]'}`}
          >
            {lines.map((line, lineIndex) => (
              <tspan key={line} x={x} dy={lineIndex === 0 ? `${-shift * 1.15}em` : '1.15em'}>
                {line}
              </tspan>
            ))}
          </text>
        );
      })}
    </svg>
  );
}

/**
 * A score as a bar of 3px: a track of 1px lines' grey with a solid fill, TUWA's lit, the other product's in the colour
 * of the text around it. In the open tab, a block of ink, both are in the colour of the text: the lit one could not be
 * seen on it in the dark theme, and the words beside the bars say whose they are.
 *
 * @param props.value - The score, from 0 to 100.
 * @param props.lit - Whether the fill is the accent (TUWA) rather than the colour of the text.
 * @returns The bar.
 */
function ScoreBar({ value, lit = false }: { value: number; lit?: boolean }) {
  return (
    <span className="relative block h-[3px] w-full bg-[color-mix(in_srgb,currentColor_22%,transparent)]">
      <span
        className={`absolute inset-y-0 left-0 ${lit ? 'bg-[var(--tuwa-docs-lit)]' : 'bg-current'}`}
        style={{ width: `${value}%` }}
      />
    </span>
  );
}

/**
 * The radar of a comparison, in paper and ink: TUWA against one product on the axes of the page, drawn with lines of 1px and
 * square points, with no gradient and no glow ({@link RadarDrawing}); a product picker grouped by segment, square buttons
 * whose chosen one is a block of ink; and, on shared lines under them, the axes as tabs (the chosen one a block of ink)
 * with the criteria of the chosen axis, the fact and the source of each product. Two outlines and no more: an axis of three
 * criteria has seven scores, so a third one would run over the same points.
 *
 * @returns The radar.
 */
export function ComparisonRadar() {
  const { t } = useI18n();
  const { comparison, texts, selected, select, axisText, criterionText, segmentLabel } = useComparison();
  const { axes, segments, tuwa, competitors } = comparison;
  const [activeAxis, setActiveAxis] = useState(axes[0]!.id);

  const tuwaScores = productScores(comparison, tuwa);
  const selectedScores = productScores(comparison, selected);
  const animated = useTweenedScores(selectedScores);
  const axis = axes.find((item) => item.id === activeAxis) ?? axes[0]!;
  const axisNote = texts.axisNotes[axis.id];
  const axisCriteria = comparison.criteria.filter((criterion) => criterion.axis === axis.id);
  const name = fullNameOf(selected);

  const scores = axes
    .map((item, index) => `${axisText(item).label}: TUWA ${tuwaScores[index]}, ${name} ${selectedScores[index]}`)
    .join('; ');

  return (
    <div className={frameClassName}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Radar: from 1024px in the middle of its cell, beside a taller column */}
        <div className={`p-4 md:p-6 lg:flex lg:flex-col lg:border-r ${lineClassName}`}>
          <div
            className={`flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[var(--tuwa-text-primary)] ${capsClassName}`}
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 bg-[var(--tuwa-docs-lit)]" />
              TUWA
            </span>
            <span className="inline-flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 border border-dashed border-[var(--tuwa-text-primary)]" />
              {/* As wide as the longest name: on the narrowest phones it takes a line of its own, and does for all */}
              <span className="grid">
                {competitors.map((product) => (
                  <span key={product.id} className={inOneCell(product.id === selected.id)}>
                    {fullNameOf(product)}
                  </span>
                ))}
              </span>
            </span>
          </div>
          <div className="lg:my-auto">
            {(axes.length > 6 ? EIGHT_AXES : SIX_AXES).map((geometry) => (
              <RadarDrawing
                key={geometry.width}
                geometry={geometry}
                label={`${texts.radar.chartLabel}: TUWA & ${name}. ${scores}.`}
                tuwa={tuwaScores}
                other={animated}
                active={axis.id}
                onAxis={setActiveAxis}
              />
            ))}
          </div>
        </div>

        {/* Product picker and profile */}
        <div className={`flex flex-col gap-6 border-t p-4 md:p-6 lg:border-t-0 ${lineClassName}`}>
          <div>
            <p className={`m-0 text-[var(--tuwa-text-secondary)] ${capsClassName}`}>
              {t.ui.comparisonsExtra.compareTuwaWith}
            </p>
            <div className="mt-4 flex flex-col gap-4">
              {segments.map((group) => (
                <div key={group.id} role="group" aria-labelledby={`radar-segment-${group.id}`}>
                  <p
                    id={`radar-segment-${group.id}`}
                    className="m-0 font-mono text-[11px] leading-[1.35] text-[var(--tuwa-text-secondary)]"
                  >
                    {segmentLabel(group)}
                  </p>
                  <div className="mt-2 flex flex-wrap pr-px pb-px">
                    {competitors
                      .filter((product) => product.segment === group.id)
                      .map((product) => {
                        const isSelected = product.id === selected.id;
                        return (
                          <button
                            key={product.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => select(product.id)}
                            className={`-mr-px -mb-px h-[34px] cursor-pointer border px-3 font-mono text-[11px] font-bold uppercase leading-none tracking-[0.08em] whitespace-nowrap transition-colors ${isSelected ? 'relative z-[1] border-[var(--tuwa-text-primary)] bg-[var(--tuwa-text-primary)] text-[var(--tuwa-docs-paper)]' : 'border-[var(--tuwa-border-strong)] text-[var(--tuwa-text-primary)] hover:bg-[color-mix(in_srgb,var(--tuwa-text-primary)_3.5%,transparent)]'}`}
                          >
                            {product.name}
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Every profile in one cell, the chosen one in sight: the cell is as high as the longest of them, and the radar
              and the tabs stay where they are when another product is chosen. So do the scores and the facts of the open
              axis, whose lengths moved the sections under them */}
          <div className="grid">
            {competitors.map((product) => (
              <ProductProfile
                key={product.id}
                product={product}
                counterpart={segments.find((item) => item.id === product.segment)?.counterpart}
                shown={product.id === selected.id}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Axis tabs and criteria */}
      <div className={`border-t ${lineClassName}`}>
        <div
          role="tablist"
          aria-label={t.ui.comparisonsExtra.radarAxesAria}
          className={`grid grid-cols-2 gap-px border-b bg-[var(--tuwa-border-primary)] ${axes.length > 6 ? 'md:grid-cols-4' : 'md:grid-cols-3 lg:grid-cols-6'} ${lineClassName}`}
        >
          {axes.map((item, index) => {
            const isActive = item.id === axis.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`axis-tab-${item.id}`}
                aria-selected={isActive}
                aria-controls="axis-panel"
                onClick={() => setActiveAxis(item.id)}
                // On the narrowest phones a tab is 142px wide and the longest word of an axis (Ukrainian, 17 letters) is
                // wider than its text column: there the tab has smaller margins and its label tighter letters
                className={`cursor-pointer px-4 py-3.5 text-left transition-colors max-[374px]:px-2.5 ${isActive ? 'bg-[var(--tuwa-text-primary)] text-[var(--tuwa-docs-paper)]' : 'bg-[var(--tuwa-docs-raised)] text-[var(--tuwa-text-secondary)] hover:bg-[color-mix(in_srgb,var(--tuwa-text-primary)_3.5%,var(--tuwa-docs-raised))]'}`}
              >
                <span
                  className={`block max-[374px]:tracking-[0.04em] ${capsClassName} ${isActive ? 'text-[var(--tuwa-docs-paper)]' : 'text-[var(--tuwa-text-primary)]'}`}
                >
                  {axisText(item).label}
                </span>
                <span className="mt-2.5 grid grid-cols-[auto_1fr] items-center gap-x-2.5 gap-y-1.5 font-mono text-[10px] leading-none">
                  <span>TUWA</span>
                  <ScoreBar value={tuwaScores[index]!} lit={!isActive} />
                  <span className="truncate">{shortNameOf(selected)}</span>
                  <ScoreBar value={selectedScores[index]!} />
                </span>
              </button>
            );
          })}
        </div>

        <div id="axis-panel" role="tabpanel" aria-labelledby={`axis-tab-${axis.id}`} className="p-4 md:p-6">
          <AxisHead axis={axis} />
          {axisNote && (
            <p className={`m-0 mt-4 text-[13px] leading-normal text-[var(--tuwa-text-secondary)] ${noteClassName}`}>
              {axisNote}
            </p>
          )}

          <div className={`mt-4 border-t ${lineClassName}`}>
            {axisCriteria.map((criterion) => {
              const { label, description } = criterionText(criterion);
              return (
                <div
                  key={criterion.id}
                  className={`grid grid-cols-1 gap-x-6 gap-y-2.5 border-b py-3.5 last:border-b-0 last:pb-0 md:grid-cols-3 ${lineClassName}`}
                >
                  <div>
                    <p className="m-0 text-sm font-semibold leading-[1.35] text-[var(--tuwa-text-primary)]">{label}</p>
                    <p className="m-0 mt-1 text-[13px] leading-normal text-[var(--tuwa-text-secondary)]">
                      {description}
                    </p>
                  </div>
                  <AxisFact product={tuwa} criterion={criterion} />
                  <div className="grid">
                    {competitors.map((product) => (
                      <AxisFact
                        key={product.id}
                        product={product}
                        criterion={criterion}
                        className={inOneCell(product.id === selected.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** The head of the open axis: what it measures and the two scores. */
function AxisHead({ axis }: { axis: Axis }) {
  const { comparison, axisText, selected } = useComparison();
  const index = comparison.axes.indexOf(axis);
  return (
    <div className="flex flex-col gap-1.5 md:flex-row md:items-baseline md:justify-between md:gap-6">
      <p className="m-0 text-[15px] font-medium leading-[1.4] text-[var(--tuwa-text-primary)]">
        {axisText(axis).question}
      </p>
      <p className="m-0 grid font-mono text-xs text-[var(--tuwa-text-secondary)] md:text-right md:whitespace-nowrap">
        {comparison.competitors.map((product) => (
          <span key={product.id} className={inOneCell(product.id === selected.id)}>
            TUWA {productScores(comparison, comparison.tuwa)[index]} · {fullNameOf(product)}{' '}
            {productScores(comparison, product)[index]}
          </span>
        ))}
      </p>
    </div>
  );
}

/**
 * A fact of the open axis: the mark of a product on a criterion, and the note with its source.
 *
 * @param props.product - The product.
 * @param props.criterion - The criterion.
 * @param props.className - Its place among the facts of the other products ({@link inOneCell}).
 * @returns The fact.
 */
function AxisFact({
  product,
  criterion,
  className = '',
}: {
  product: Product;
  criterion: Criterion;
  className?: string;
}) {
  const { noteOf } = useComparison();
  const fact = product.facts[criterion.id]!;
  return (
    <div className={`flex items-start gap-2.5 ${className}`}>
      <span className="mt-0.5 inline-flex">
        <MarkIcon mark={fact.mark} />
      </span>
      <p className="m-0 text-[13px] leading-normal text-[var(--tuwa-text-secondary)]">
        <span className="font-semibold text-[var(--tuwa-text-primary)]">{product.name}: </span>
        {noteOf(product, criterion)}
        <SourceRef url={fact.sourceUrl} />
      </p>
    </div>
  );
}

/** The widest licence a chip holds on one line on the narrowest phone, in Latin letters; a Chinese one takes two places. */
const CHIP_WIDTH = 36;
const fitsChip = (text: string) =>
  [...text].reduce((width, letter) => width + (letter.codePointAt(0)! > 0x2e80 ? 2 : 1), 0) <= CHIP_WIDTH;

/**
 * The profile of the chosen product beside the radar: its name as a link to its site, its licence in a square chip (one
 * that takes a sentence, as a row of its own), a line on what it is, its pricing with the source and the TUWA projects
 * that do the same job.
 *
 * @param props.product - The product.
 * @param props.counterpart - The TUWA projects that do the same job, if the product has a segment.
 * @param props.shown - Whether it is in sight; the others keep their place, out of reach of the keyboard and of a screen
 *   reader.
 * @returns The profile.
 */
function ProductProfile({ product, counterpart, shown }: { product: Product; counterpart?: string; shown: boolean }) {
  const { t } = useI18n();
  const texts = useComparison().productText(product);
  const label = `m-0 text-[var(--tuwa-text-secondary)] ${capsClassName}`;
  return (
    <div className={`flex flex-col gap-4 border-t pt-5 ${inOneCell(shown)} ${lineClassName}`}>
      <div className="flex flex-col items-start gap-2.5">
        <a
          href={product.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-mono text-base font-bold leading-[1.25] text-[var(--tuwa-text-primary)] transition-colors hover:text-[var(--tuwa-text-accent)]"
        >
          {fullNameOf(product)}
          <ExternalLinkIcon className="h-3 w-3 shrink-0" />
        </a>
        {fitsChip(texts.license) && <span className={chipClassName}>{texts.license}</span>}
        <p className="m-0 text-[13px] leading-normal text-[var(--tuwa-text-secondary)]">{texts.summary}</p>
      </div>
      <dl className="m-0 grid gap-3.5">
        {!fitsChip(texts.license) && (
          <div>
            <dt className={label}>{t.comparisons.matrix.licenseRow}</dt>
            <dd className="m-0 mt-1.5 text-[13px] leading-normal text-[var(--tuwa-text-primary)]">{texts.license}</dd>
          </div>
        )}
        <div>
          <dt className={label}>{t.comparisons.matrix.pricingRow}</dt>
          <dd className="m-0 mt-1.5 text-[13px] leading-normal text-[var(--tuwa-text-primary)]">
            {texts.pricingText}
            <SourceRef url={product.pricing.sourceUrl} />
          </dd>
        </div>
        {counterpart && (
          <div>
            <dt className={label}>{t.ui.comparisonsExtra.tuwaCounterpartLabel}</dt>
            <dd className="m-0 mt-1.5 font-mono text-[13px] font-bold leading-[1.35] text-[var(--tuwa-text-accent)]">
              {counterpart}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
