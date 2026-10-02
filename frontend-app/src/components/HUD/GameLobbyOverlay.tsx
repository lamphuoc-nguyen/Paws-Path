import logo from '../../assets/LOGO.svg';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDailyRewards } from '../../hooks/useDailyRewards';
import { useToast } from '../ui/Toast';
import type { DailyQuestCode } from '../../services/dailyApi';
import type { ProgressResponse } from '../../services/progressApi';
import DailyPanel from './daily/DailyPanel';
import DailyLoginModal from './daily/DailyLoginModal';
import TitleBadge from '../titles/TitleBadge';
import type { TitleDef } from '../titles/titleCatalog';

interface GameLobbyOverlayProps {
  onPlayNow: () => void;
  username?: string;
  level?: number;
  /** Called with the new XP/level after a daily reward is claimed. */
  onProgress?: (progress: ProgressResponse) => void;
  /** Equipped title shown next to the profile; click opens the title gallery. */
  title?: TitleDef;
  onOpenTitles?: () => void;
}

const LOGIN_PROMPT_KEY = 'pawpaths_daily_login_prompt';

export default function GameLobbyOverlay({ onPlayNow, username, level, onProgress, title, onOpenTitles }: GameLobbyOverlayProps) {
  const { t: tTitles } = useTranslation('titles');
  const { t } = useTranslation('game');
  const toast = useToast();
  const daily = useDailyRewards(onProgress);
  const [loginOpen, setLoginOpen] = useState(false);

  // Offer the login reward once per day when the lobby first shows it as claimable.
  useEffect(() => {
    const state = daily.state;
    if (!state?.login.canClaim) return;
    try {
      if (sessionStorage.getItem(LOGIN_PROMPT_KEY) === state.today) return;
      sessionStorage.setItem(LOGIN_PROMPT_KEY, state.today);
    } catch {
      // storage unavailable: still show the prompt
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoginOpen(true);
  }, [daily.state]);

  const { reload: reloadDaily, claimQuest: claimDailyQuest } = daily;
  const reloadSilently = useCallback(() => void reloadDaily(true), [reloadDaily]);

  const claimQuest = useCallback(
    (code: DailyQuestCode | 'BONUS') => {
      claimDailyQuest(code).catch(() => toast.error(t('daily.claimError')));
    },
    [claimDailyQuest, toast, t]
  );

  return (
    <div className="fixed inset-0 z-40 flex flex-col pointer-events-none select-none font-sans bg-slate-950/10">

      {/* ── TOP HUD NAVIGATION BAR ── */}
      <div className="w-full h-16 bg-slate-950/60 backdrop-blur-md border-b border-white/10 px-8 flex items-center justify-between pointer-events-auto shadow-xl">

        {/* Left: Brand Identity */}
        <div className="flex items-center">
          <img src={logo} alt="Paw & Paths" className="h-9 w-auto object-contain" />
        </div>

        {/* Center: Main Game Navigation Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-black tracking-wide uppercase italic text-slate-100">
          <button className="hover:text-rose-400 transition-colors cursor-pointer text-white">Singleplayer</button>
          <button className="hover:text-rose-400 transition-colors cursor-pointer opacity-70">Multiplayer</button>
          <button className="hover:text-rose-400 transition-colors cursor-pointer opacity-70">Party</button>

          <span className="text-white/20 not-italic font-light">|</span>

          <div className="flex items-center gap-5 text-xs font-bold not-italic tracking-wider text-slate-300">
            <button className="hover:text-white transition-colors cursor-pointer uppercase">Quiz</button>
            <button className="hover:text-white transition-colors cursor-pointer uppercase">Community</button>
            <button className="relative hover:text-white transition-colors cursor-pointer uppercase">
              Shop
              <span className="absolute -top-1 -right-2 w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
            </button>
            <button className="hover:text-white transition-colors cursor-pointer uppercase">Merch</button>
          </div>
        </div>

        {/* Right: Search & User Profile Profile Card */}
        <div className="flex items-center gap-4 pointer-events-auto">
          {title && onOpenTitles && (
            <button
              type="button"
              onClick={onOpenTitles}
              aria-label={`${tTitles(`names.${title.id}`)} · ${tTitles('change')}`}
              className="hidden rounded-full transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:inline-flex"
            >
              <TitleBadge title={title} size="sm" />
            </button>
          )}
          <div className="flex items-center gap-3 bg-slate-900/40 border border-white/5 pl-2 pr-4 py-1 rounded-full backdrop-blur-sm">
            <div className="relative w-8 h-8 rounded-full bg-slate-700 border border-white/20 overflow-hidden flex items-center justify-center text-sm">
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username || 'Guest'}&backgroundColor=1e293b`} 
                alt="Avatar" 
                className="w-full h-full object-cover" 
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black text-slate-200">{username || 'Guest'}</span>
              <span className="text-[10px] text-purple-400 font-bold">✨ Premium</span>
            </div>
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black text-[10px] shadow-md ring-2 ring-yellow-400/20 ml-1">
              {level || 1}
            </div>
          </div>
        </div>

      </div>

      {/* ── MAIN DASHBOARD INTERACTIVE CONTENT GRID ── */}
      <div className="grid w-full flex-1 grid-cols-12 items-center gap-6 p-4 max-lg:pointer-events-auto max-lg:overflow-y-auto max-lg:overscroll-contain lg:p-8">

        {/* Left Panel: Promotional Content */}
        <div className="col-span-12 lg:col-span-3 bg-indigo-950/40 backdrop-blur-md border border-indigo-500/20 rounded-2xl p-6 pointer-events-auto shadow-2xl flex flex-col gap-4 self-center">
          <div className="w-full h-36 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
            <img src="/images/lobby/lobby1.gif" alt="Promo GIF" className="w-full h-full object-cover" />
          </div>
          <div>
            <h3 className="text-lg font-black tracking-tight mb-2 text-white">Subscribe to play without limits!</h3>
            <ul className="text-xs space-y-1.5 text-slate-300 font-medium">
              <li className="flex items-center gap-2">✓ Ad free, unlimited play</li>
              <li className="flex items-center gap-2">✓ 1000s of regional species</li>
              <li className="flex items-center gap-2">✓ Discover industrial minerals</li>
            </ul>
          </div>
          <button
            onClick={() => window.location.href = '/#pricing'}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-sm tracking-wide transition-colors cursor-pointer text-white"
          >
            VIEW PLANS
          </button>
        </div>

        {/* Center Panel: Empty Space for 3D Globe Display */}
        <div className="col-span-12 lg:col-span-6 h-full flex flex-col justify-end items-center pb-6">
          <div className="bg-slate-950/80 backdrop-blur-sm border border-white/10 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide flex items-center gap-2 shadow-lg pointer-events-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300">12,275 active users exploring map</span>
          </div>
        </div>

        {/* Right Panel: Daily login, daily quests & game launch trigger */}
        <DailyPanel
          state={daily.state}
          loading={daily.loading}
          error={!!daily.error}
          claiming={daily.claiming}
          onRetry={() => void daily.reload()}
          onOpenLogin={() => setLoginOpen(true)}
          onClaimQuest={claimQuest}
          onNewDay={reloadSilently}
          onPlayNow={onPlayNow}
        />

      </div>

      {daily.state && (
        <DailyLoginModal
          open={loginOpen}
          state={daily.state}
          claiming={daily.claiming === 'LOGIN_DAY'}
          onClaim={daily.claimLogin}
          onClose={() => setLoginOpen(false)}
        />
      )}
    </div>
  );
}
