import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Modal from '../ui/Modal';
import GameButton from '../HUD/skin/GameButton';
import { GameWell } from '../HUD/skin/GamePanel';
import { PawsArt } from '../companion/PawsCompanion';
import type { PetCode } from '../../services/shopApi';
import type { Sticker, StickerAlbum as Album, StickerPageId } from '../../services/stickerApi';
import { playSfx } from '../../utils/uiSound';

const SEEN_KEY = 'pawpaths_album_seen';

/** Last time the album was opened (stickers earned after it get a "New!" tag). */
function lastSeen(): number {
  try {
    return Number(localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
}

/** A small, stable tilt per sticker so the page looks hand-stuck. */
function tilt(ref: string): number {
  let h = 0;
  for (let i = 0; i < ref.length; i++) h = (h * 31 + ref.charCodeAt(i)) | 0;
  return (Math.abs(h) % 13) - 6;
}

function StickerSlot({ sticker, mastered, isNew, name }: { sticker: Sticker; mastered: number; isNew: boolean; name: string }) {
  const { t } = useTranslation('stickers');
  const earned = sticker.earnedAt !== null;
  return (
    <li className="flex flex-col items-center gap-1 text-center">
      <div className="relative">
        {earned ? (
          <span
            className="block h-20 w-20 overflow-hidden rounded-full bg-white p-1 shadow-[0_3px_6px_rgba(0,0,0,0.35)] ring-1 ring-black/10 sm:h-24 sm:w-24"
            style={{ transform: `rotate(${tilt(sticker.ref)}deg)` }}
          >
            {sticker.imageUrl ? (
              <img src={sticker.imageUrl} alt="" loading="lazy" className="h-full w-full rounded-full bg-[#e0f2fe] object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center rounded-full bg-[#fde68a] text-3xl">★</span>
            )}
          </span>
        ) : (
          <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-[3px] border-dashed border-[#9aa0b8] bg-white/40 sm:h-24 sm:w-24">
            {sticker.imageUrl && (
              <img src={sticker.imageUrl} alt="" loading="lazy" className="h-full w-full rounded-full object-cover opacity-25 grayscale" />
            )}
          </span>
        )}
        {isNew && (
          <span className="absolute -right-2 -top-1 rotate-12 rounded-full bg-[#ef4444] px-1.5 py-0.5 text-[10px] font-black uppercase text-white ring-2 ring-white">
            {t('new')}
          </span>
        )}
      </div>
      <p className={`line-clamp-2 max-w-[7rem] text-xs font-extrabold leading-tight ${earned ? 'text-[#2b2f45]' : 'text-[#6b7088]'}`}>{name}</p>
      {!earned && (
        <p className="flex items-center gap-0.5" aria-label={t('memory', { level: Math.min(sticker.level, mastered), max: mastered })}>
          {Array.from({ length: mastered }, (_, i) => (
            <span key={i} aria-hidden="true" className={`h-2 w-2 rounded-full ${i < sticker.level ? 'bg-[#22c55e]' : 'bg-[#d4d7e2]'}`} />
          ))}
        </p>
      )}
    </li>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  album: Album | null;
  error: boolean;
  onRetry: () => void;
  /** Opens Memory Quiz (where stickers are earned). */
  onOpenQuiz?: () => void;
  accessory?: PetCode | null;
};

/**
 * The sticker album: a slot for everything the player learned, filled with a sticker once they
 * master it in Memory Quiz. Pages: landmarks by continent, then wonders and nature.
 */
export default function StickerAlbum({ open, onClose, album, error, onRetry, onOpenQuiz, accessory }: Props) {
  const { t, i18n } = useTranslation('stickers');
  const vi = i18n.language?.startsWith('vi');
  const [pageId, setPageId] = useState<StickerPageId | null>(null);
  // Read once per opening, so "New!" tags stay while the album is open.
  const [seen] = useState(lastSeen);

  const close = () => {
    try {
      localStorage.setItem(SEEN_KEY, String(Date.now()));
    } catch {
      // storage unavailable: "New!" tags just show again next time
    }
    onClose();
  };

  const page = useMemo(
    () => album?.pages.find((p) => p.id === pageId) ?? album?.pages[0] ?? null,
    [album, pageId]
  );

  return (
    <Modal open={open} onClose={close} title={t('title')} size="xl" tone="game">
      <div className="flex flex-col gap-3 text-[#2b2f45]">
        {error && (
          <div role="alert" className="flex items-center justify-between gap-2 text-sm font-bold text-[#b91c1c]">
            {t('error')}
            <GameButton size="sm" color="grey" onClick={onRetry}>{t('retry')}</GameButton>
          </div>
        )}
        {!album && !error && <p role="status" className="text-sm font-semibold">{t('loading')}</p>}

        {album && (
          <>
            <GameWell className="flex items-center gap-3 px-3 py-2">
              <PawsArt stage={album.companion.stage} accessory={accessory} size={64} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black">{t('progress', { earned: album.earned, total: album.total })}</p>
                <div
                  role="progressbar"
                  aria-label={t('title')}
                  aria-valuemin={0}
                  aria-valuemax={album.total}
                  aria-valuenow={album.earned}
                  className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#d4d7e2]"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#facc15]"
                    style={{ width: `${album.total ? (album.earned / album.total) * 100 : 0}%` }}
                  />
                </div>
                <p className="mt-1 text-xs leading-snug text-[#4a4f68]">{t('howTo', { level: album.masteredLevel })}</p>
              </div>
            </GameWell>

            {album.total === 0 ? (
              <GameWell className="px-3 py-4 text-center text-sm font-semibold">{t('empty')}</GameWell>
            ) : (
              <>
                <div role="tablist" aria-label={t('pagesLabel')} className="flex flex-wrap gap-1.5">
                  {album.pages.map((p) => (
                    <GameButton
                      key={p.id}
                      role="tab"
                      id={`album-tab-${p.id}`}
                      aria-selected={page?.id === p.id}
                      aria-controls="album-page"
                      size="sm"
                      color={page?.id === p.id ? 'blue' : 'grey'}
                      onClick={() => {
                        if (page?.id !== p.id) playSfx('pageTurn', 0.4);
                        setPageId(p.id);
                      }}
                      className="!normal-case !tracking-normal"
                    >
                      {t(`pages.${p.id}`)} · {p.earned}/{p.stickers.length}
                    </GameButton>
                  ))}
                </div>

                {page && (
                  <section
                    role="tabpanel"
                    id="album-page"
                    aria-labelledby={`album-tab-${page.id}`}
                    className="rounded-xl bg-[#fdf6e3] p-3 shadow-inner ring-1 ring-[#e7d8b1]"
                  >
                    <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 md:grid-cols-6">
                      {page.stickers.map((s) => (
                        <StickerSlot
                          key={`${s.kind}:${s.ref}`}
                          sticker={s}
                          mastered={album.masteredLevel}
                          isNew={s.earnedAt !== null && seen > 0 && Date.parse(s.earnedAt) > seen}
                          name={(vi && s.nameVi) || s.nameEn}
                        />
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}

            {onOpenQuiz && (
              <div className="flex justify-end">
                <GameButton
                  color="green"
                  onClick={() => {
                    close();
                    onOpenQuiz();
                  }}
                >
                  {t('playQuiz')}
                </GameButton>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
