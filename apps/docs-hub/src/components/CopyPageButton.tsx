'use client';

import { cn, useCopyToClipboard } from '@tuwaio/nova-core';
import { Button, Select } from 'nextra/components';
import { ArrowRightIcon, ChatGPTIcon, ClaudeIcon, CopyIcon, LinkArrowIcon } from 'nextra/icons';
import type { ComponentType, SVGProps } from 'react';

import { useI18n } from '@/i18n';

/** The assistants the menu opens: the name, the icon and the address that takes a question. */
const ASSISTANTS = [
  { id: 'chatgpt', name: 'ChatGPT', Icon: ChatGPTIcon, url: 'https://chatgpt.com/?hints=search&prompt=' },
  { id: 'claude', name: 'Claude', Icon: ClaudeIcon, url: 'https://claude.ai/new?q=' },
];

interface MenuItemProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  note: string;
  isExternal?: boolean;
}

function MenuItem({ icon: Icon, title, note, isExternal }: MenuItemProps) {
  return (
    <div className="x:flex x:gap-3 x:items-center">
      <Icon width="16" />
      <div className="x:flex x:flex-col">
        <span className="x:font-medium x:flex x:gap-1">
          {title}
          {isExternal && <LinkArrowIcon height="1em" />}
        </span>
        <span className="x:text-xs">{note}</span>
      </div>
    </div>
  );
}

/**
 * The button at the top of an article: copies the Markdown of the page, and its menu opens the page in an assistant.
 * It is the button of the Nextra theme, whose texts are English in every language, with the same classes.
 *
 * Side effects: writes to the clipboard, and opens the site of the assistant in a new tab with a question that names
 * the address of the page.
 *
 * @param props - Component props.
 * @param props.sourceCode - The Markdown to copy.
 * @param props.inEnglish - The Markdown is in English, whatever the language of the page: the menu of a translated page
 * says so.
 */
export function CopyPageButton({ sourceCode, inEnglish }: { sourceCode: string; inEnglish: boolean }) {
  const labels = useI18n().t.nextra.copyPage;
  const { isCopied, copy } = useCopyToClipboard(2000);

  const choose = (id: string) => {
    const assistant = ASSISTANTS.find((item) => item.id === id);
    if (!assistant) return void copy(sourceCode);
    const question = labels.question.replace('{url}', () => window.location.href);
    window.open(`${assistant.url}${encodeURIComponent(question)}`, '_blank', 'noopener');
  };

  return (
    <div className="x:border x:inline-flex rounded-[var(--tuwa-rounded-corners)] x:items-stretch nextra-border x:float-end x:overflow-hidden">
      <Button
        className={({ hover }: { hover: boolean }) =>
          cn(
            'x:ps-2 x:pe-1 x:flex x:gap-2 x:text-sm x:font-medium x:items-center',
            isCopied && 'x:opacity-70',
            hover && 'x:bg-gray-200 x:text-gray-900 x:dark:bg-primary-100/5 x:dark:text-gray-50',
          )
        }
        onClick={() => void copy(sourceCode)}
      >
        <CopyIcon width="16" />
        {isCopied ? labels.copied : labels.copy}
      </Button>
      <Select
        anchor={{ to: 'bottom end', gap: 10 }}
        className="x:rounded-none"
        title={labels.menu}
        value=""
        selectedOption={<ArrowRightIcon width="12" className="x:rotate-90" />}
        options={[
          {
            id: 'copy',
            name: (
              <MenuItem
                icon={CopyIcon}
                title={labels.copy}
                note={inEnglish ? labels.copyNoteEnglish : labels.copyNote}
              />
            ),
          },
          ...ASSISTANTS.map(({ id, name, Icon }) => ({
            id,
            name: (
              <MenuItem icon={Icon} title={labels.openIn.replace('{name}', name)} note={labels.askNote} isExternal />
            ),
          })),
        ]}
        onChange={choose}
      />
    </div>
  );
}
