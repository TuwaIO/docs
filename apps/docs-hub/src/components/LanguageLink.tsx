'use client';

import { LOCALE_STORAGE_KEY, localizedPath, type TuwaLocale } from '@tuwaio/docs-ui/locale';
import { useLocaleRouting } from '@tuwaio/docs-ui/routing';
import { usePathname } from 'next/navigation';
import { Link } from 'nextra-theme-docs';
import type { MouseEvent, ReactNode } from 'react';

import { useI18n } from '@/i18n';
import { hasLanguageUrl } from '@/lib/languageUrls';

/**
 * A link in the text of a page to the same page in another language, such as a part of it that is not translated yet.
 * It changes the language as the switch of the header does. Any other link keeps a reader in their language, and the
 * English address takes a reader whose saved language is another one back to it (`useLocaleRouting`).
 *
 * A click that opens another tab saves the language alone: that tab reads it, and this one stays as it is.
 *
 * @param props.to - The language of the page it leads to.
 * @param props.children - The text of the link.
 * @returns The link.
 */
export function LanguageLink({ to, children }: { to: TuwaLocale; children: ReactNode }) {
  const { locale, setLocale, resolved } = useI18n();
  const selectLocale = useLocaleRouting({ locale, setLocale, resolved, hasLanguageUrl });

  const follow = (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, to);
      } catch {
        // Storage blocked: the other tab opens in the language of the browser
      }
      return;
    }
    event.preventDefault();
    selectLocale(to);
  };

  return (
    <Link href={localizedPath(usePathname(), to)} hrefLang={to} onClick={follow} onAuxClick={follow}>
      {children}
    </Link>
  );
}
