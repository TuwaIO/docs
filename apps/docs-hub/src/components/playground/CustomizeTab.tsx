'use client';

import { cn } from '@tuwaio/nova-core/utils';
import { ChevronDownIcon } from '@tuwaio/sdk/nova-icons/24/outline';
import type { ReactNode } from 'react';

import { useI18n } from '@/i18n';
import {
  CARD_GAPS,
  cardGapOf,
  CONNECT_LABEL_MAX_LENGTH,
  defaultCustomizationFor,
  type NovaCustomization,
  STYLE_KITS,
  type StyleKit,
  TOAST_POSITIONS,
} from '@/lib/playground/customization';

import { Choice, Group } from '../configurator/StackOptionsForm';
import { usePlayground } from './PlaygroundContext';
import { ThemeEditor } from './ThemeEditor';

// The settings that are switched on and off
type Flag = {
  [Key in keyof NovaCustomization]: NovaCustomization[Key] extends boolean ? Key : never;
}[keyof NovaCustomization];

const COMPONENTS: { flag: Flag; label: string; api: string }[] = [
  { flag: 'historyIcons', label: 'Icons by transaction type in the history', api: 'HistoryItem' },
  { flag: 'confirmationsBar', label: 'Confirmations as a bar in the toasts', api: 'ConfirmationsBadge' },
  { flag: 'emptyHistory', label: 'Illustrated empty history', api: 'Placeholder' },
];

const BEHAVIOR: { flag: Flag; label: string; api: string }[] = [
  { flag: 'withBalance', label: 'Balance in the connect button', api: 'withBalance' },
  { flag: 'withChain', label: 'Network selector', api: 'withChain' },
  { flag: 'popularWallet', label: 'Nebula Wallet in a "Popular" group', api: 'popularConnectors' },
  { flag: 'legalLinks', label: 'Terms and privacy links', api: 'legal' },
  { flag: 'trackingModal', label: 'Tracking modal on submission', api: 'features.trackingTxModal' },
  { flag: 'autoCloseToasts', label: 'Close the toasts after 5 seconds', api: 'autoClose' },
  { flag: 'logButtonClicks', label: 'Log connect button clicks to Events', api: 'handlers.onButtonClick' },
];

function Layer({ title, api, open, children }: { title: string; api: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="border border-[var(--tuwa-border-primary)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
        <span className="font-mono text-[11px] leading-[1.35] font-bold tracking-[0.12em] text-[var(--tuwa-text-primary)] uppercase">
          {title}
        </span>
        <code className="truncate font-mono text-[11px] text-[var(--tuwa-text-secondary)]">{api}</code>
      </summary>
      <div className="flex flex-col gap-4 border-t border-[var(--tuwa-border-primary)] p-3">{children}</div>
    </details>
  );
}

function Toggles({ items }: { items: { flag: Flag; label: string; api: string }[] }) {
  const { t } = useI18n();
  const { customization, changeCustomization } = usePlayground();

  return (
    <div className="flex flex-col gap-2">
      {items.map(({ flag, label, api }) => (
        <label key={flag} className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={customization[flag]}
            onChange={(event) => changeCustomization({ [flag]: event.target.checked })}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--tuwa-text-accent)]"
          />
          <span className="flex min-w-0 flex-col">
            <span className="text-[var(--tuwa-text-primary)]">
              {t.playground.inspector.customize.flags[flag] ?? label}
            </span>
            <code className="font-mono text-[11px] text-[var(--tuwa-text-secondary)]">{api}</code>
          </span>
        </label>
      ))}
    </div>
  );
}

/**
 * The customization of Nova UI Kit in its layers: the theme variables, class names, replaced components, texts and
 * provider options. Changes apply to the stage at once; the Code tab shows them as files for an app.
 */
export function CustomizeTab() {
  const { t, locale } = useI18n();
  const { settings, customization, changeCustomization, resetCustomization } = usePlayground();
  const customized = JSON.stringify(customization) !== JSON.stringify(defaultCustomizationFor(locale));
  const cust = t.playground.inspector.customize;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-[var(--tuwa-text-secondary)]">{cust.intro}</p>
      {settings.ui === 'headless' && (
        <p className="relative m-0 border border-[var(--tuwa-border-primary)] py-2 pr-3 pl-4 text-xs text-[var(--tuwa-text-primary)] before:absolute before:-inset-y-px before:-left-px before:w-[3px] before:bg-[var(--tuwa-docs-lit)]">
          {cust.headlessNotice}
        </p>
      )}

      <Layer title={cust.themeLayer} api="--tuwa-* variables" open>
        <ThemeEditor />
      </Layer>

      <Layer title={cust.styleLayer} api="customization.classNames">
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(STYLE_KITS) as StyleKit[]).map((kit) => (
            <button
              key={kit}
              type="button"
              aria-pressed={customization.style === kit}
              onClick={() => changeCustomization({ style: kit })}
              className={cn(
                'flex cursor-pointer flex-col gap-1 border p-3 text-left transition-colors',
                customization.style === kit
                  ? 'border-[var(--tuwa-text-primary)] bg-[color-mix(in_srgb,var(--tuwa-text-primary)_3.5%,transparent)]'
                  : 'border-[var(--tuwa-border-primary)] hover:border-[var(--tuwa-border-strong)]',
                kit === 'mono' && 'font-mono',
              )}
            >
              <span className="text-sm font-semibold text-[var(--tuwa-text-primary)]">
                {cust.styleKits[kit]?.label ?? STYLE_KITS[kit].label}
              </span>
              <span className="text-xs text-[var(--tuwa-text-secondary)]">
                {cust.styleKits[kit]?.description ?? STYLE_KITS[kit].description}
              </span>
            </button>
          ))}
        </div>
        {/* The gap between the cards of the connect modal, as the corners of the theme: a slider in steps of 4 px */}
        <div className="grid grid-cols-1 gap-1.5 text-xs text-[var(--tuwa-text-secondary)]">
          <label htmlFor="nova-card-gap">
            {cust.cardGapLabel} <code className="font-mono text-[11px]">config.layout.mouseGap</code>
          </label>
          <div className="flex min-w-0 max-w-sm items-center gap-3">
            <input
              id="nova-card-gap"
              type="range"
              min={CARD_GAPS[0]}
              max={CARD_GAPS.at(-1)}
              step={4}
              value={cardGapOf(customization)}
              onChange={(event) => {
                const gap = CARD_GAPS.find((value) => value === Number(event.target.value));
                if (gap !== undefined) changeCustomization({ cardGap: gap });
              }}
              className="h-5 min-w-0 flex-1 cursor-pointer accent-[var(--tuwa-text-accent)]"
            />
            <span className="w-10 shrink-0 text-right font-mono">{cardGapOf(customization)}px</span>
          </div>
        </div>
      </Layer>

      <Layer title={cust.componentsLayer} api="customization.components">
        <Toggles items={COMPONENTS} />
      </Layer>

      <Layer title={cust.textsLayer} api="labels">
        <Group label={cust.languageLabel} compact>
          <Choice
            pressed={customization.language === 'en'}
            onClick={() => changeCustomization({ language: 'en' })}
            compact
          >
            English
          </Choice>
          <Choice
            pressed={customization.language === 'zh'}
            onClick={() => changeCustomization({ language: 'zh' })}
            compact
          >
            简体中文
          </Choice>
          <Choice
            pressed={customization.language === 'uk'}
            onClick={() => changeCustomization({ language: 'uk' })}
            compact
          >
            Українська
          </Choice>
        </Group>
        <label className="flex flex-col gap-1.5 text-xs text-[var(--tuwa-text-secondary)]">
          <span>
            {cust.connectTextLabel} <code className="font-mono text-[11px]">connectWallet</code>
          </span>
          <input
            type="text"
            value={customization.connectLabel}
            maxLength={CONNECT_LABEL_MAX_LENGTH}
            placeholder={
              customization.language === 'uk'
                ? 'Підключити Гаманець'
                : customization.language === 'zh'
                  ? '连接钱包'
                  : 'Connect Wallet'
            }
            onChange={(event) => changeCustomization({ connectLabel: event.target.value })}
            className="border border-[var(--tuwa-border-strong)] bg-transparent px-3 py-2 text-sm text-[var(--tuwa-text-primary)] outline-none focus:border-[var(--tuwa-text-accent)]"
          />
        </label>
      </Layer>

      <Layer title={cust.behaviorLayer} api="provider props, handlers">
        <Toggles items={BEHAVIOR} />
        <label className="flex flex-col gap-1.5 text-xs text-[var(--tuwa-text-secondary)]">
          <span>
            {cust.toastPositionLabel} <code className="font-mono text-[11px]">position</code>
          </span>
          {/* A chevron in place of the native arrow: WebKit rounds the corners of a native list, whatever its styles say */}
          <span className="relative">
            <select
              value={customization.toastPosition}
              onChange={(event) => {
                const position = TOAST_POSITIONS.find((value) => value === event.target.value);
                if (position) changeCustomization({ toastPosition: position });
              }}
              className="w-full cursor-pointer appearance-none border border-[var(--tuwa-border-strong)] bg-[var(--tuwa-docs-raised)] py-2 pr-9 pl-3 text-sm text-[var(--tuwa-text-primary)]"
            >
              {TOAST_POSITIONS.map((position) => (
                <option key={position} value={position}>
                  {position}
                </option>
              ))}
            </select>
            <ChevronDownIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[var(--tuwa-text-secondary)]"
            />
          </span>
        </label>
      </Layer>

      {customized && (
        <button
          type="button"
          onClick={resetCustomization}
          className="self-start text-xs text-[var(--tuwa-text-secondary)] hover:text-[var(--tuwa-text-primary)] cursor-pointer"
        >
          {cust.resetNova}
        </button>
      )}
    </div>
  );
}
