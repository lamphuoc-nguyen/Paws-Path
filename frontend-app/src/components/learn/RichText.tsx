import { createContext, Fragment, useContext } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import GamePanel from '../HUD/skin/GamePanel';
import GameIconButton from '../HUD/skin/GameIconButton';
import { TERM_RELATED } from '../../config/lessons';

/** Opens a glossary word's card (provided by the Learn panel). */
// eslint-disable-next-line react-refresh/only-export-components
export const TermContext = createContext<(id: string) => void>(() => undefined);

/** A glossary word inside lesson text: tap it to read what it means. */
export function Term({ id, children }: { id: string; children: ReactNode }) {
  const open = useContext(TermContext);
  return (
    <button
      type="button"
      onClick={() => open(id)}
      className="inline rounded font-extrabold text-[#0b4f8a] underline decoration-[#0b4f8a]/50 decoration-dotted decoration-2 underline-offset-[3px] hover:bg-[#e3effb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a]"
    >
      {children}
    </button>
  );
}

const TERM_MARK = /\[\[([a-z-]+)(?:\|([^\]]+))?\]\]/g;

/** Lesson text with its [[term]] / [[term|shown words]] marks turned into tappable glossary words. */
export function RichText({ text }: { text: string }) {
  const { t } = useTranslation('learn');
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TERM_MARK)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(
      <Term key={m.index} id={m[1]}>
        {m[2] ?? t(`terms.${m[1]}.word`)}
      </Term>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>;
}

/** The glossary card: simple definition, how to say it, an example and related words. */
export function TermSheet({ id, onOpen, onClose }: { id: string; onOpen: (id: string) => void; onClose: () => void }) {
  const { t } = useTranslation('learn');
  const say = t(`terms.${id}.say`, { defaultValue: '' });
  const related = TERM_RELATED[id] ?? [];
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] flex justify-center p-2 sm:p-4" role="dialog" aria-modal="false" aria-label={t(`terms.${id}.word`)}>
      <GamePanel
        title={t(`terms.${id}.word`)}
        headerColor="yellow"
        headerExtra={<GameIconButton label={t('glossary.close')} sprite="close" size={36} onClick={onClose} />}
        className="w-full max-w-md shadow-[0_8px_24px_rgba(0,0,0,0.45)] motion-safe:animate-pop-in"
        bodyClassName="flex flex-col gap-2 px-2 pb-2 text-sm leading-snug"
      >
        {say && <p className="text-xs font-bold text-[#4a4f68]">{t('glossary.say', { say })}</p>}
        <p className="text-base font-semibold">{t(`terms.${id}.def`)}</p>
        <p>
          <span className="font-black">{t('glossary.example')}: </span>
          {t(`terms.${id}.example`)}
        </p>
        {related.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-black uppercase tracking-wide text-[#4a4f68]">{t('glossary.related')}</span>
            {related.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onOpen(r)}
                className="min-h-[32px] rounded-full bg-[#e3effb] px-2.5 text-xs font-extrabold text-[#0b4f8a] ring-1 ring-[#9cc3ea] hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b4f8a]"
              >
                {t(`terms.${r}.word`)}
              </button>
            ))}
          </div>
        )}
      </GamePanel>
    </div>
  );
}
