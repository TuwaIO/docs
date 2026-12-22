import type { Metadata } from 'next';

import { HubShell } from '../components/HubShell';
import { NotFoundContent } from '../components/NotFoundContent';
import { PageBackground } from '../components/PageBackground';
import { HOLD_TEXTS } from '../lib/addressLanguage';
import { RootDocument } from './rootDocument';

export const metadata: Metadata = {
  title: 'Page Not Found — TUWA Docs Hub',
  description: 'This page of the TUWA Docs Hub does not exist or has moved.',
};

/**
 * The 404 of every address with no page, such as `/de/quasar`, `/uk/nowhere` or `/guides/nowhere`. It is prerendered once,
 * in English; the browser puts it in the language its address names, else in that of the reader (`detectLocale` of
 * docs-ui). Where the address names a language, the English texts are not drawn on the way ({@link HOLD_TEXTS}).
 *
 * @returns The page.
 */
export default function GlobalNotFound() {
  return (
    <RootDocument lang="en">
      <script dangerouslySetInnerHTML={{ __html: HOLD_TEXTS }} />
      <PageBackground />
      <HubShell framed>
        <NotFoundContent />
      </HubShell>
    </RootDocument>
  );
}
