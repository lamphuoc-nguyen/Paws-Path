import logo from '../../assets/LOGO.svg';
import { useState, useEffect } from 'react';

interface GameLobbyOverlayProps {
  onPlayNow: () => void;
  username?: string;
  level?: number;
}

const getWeekDays = () => {
  const days = [];
  const today = new Date();
  const dayOfWeek = today.getDay();
  const distanceToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const monday = new Date(today);
  monday.setDate(today.getDate() - distanceToMonday);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push({
      name: dayNames[d.getDay()],
      date: d.getDate(),
      isToday: d.toDateString() === today.toDateString()
    });
  }
  return days;
};

const getRemainingTime = () => {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  const diff = tomorrow.getTime() - now.getTime();
  
  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diff % (1000 * 60)) / 1000);
  
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export default function GameLobbyOverlay({ onPlayNow, username, level }: GameLobbyOverlayProps) {
  const [days, setDays] = useState(getWeekDays());
  const [timeLeft, setTimeLeft] = useState(getRemainingTime());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getRemainingTime());
      setDays(getWeekDays());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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
        <div className="flex items-center gap-6 pointer-events-auto">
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
      <div className="w-full grid grid-cols-12 items-center gap-6 p-8 flex-1">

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

        {/* Right Panel: Daily Tasks & Game Launch Trigger */}
        <div className="col-span-12 lg:col-span-3 bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-2xl p-6 pointer-events-auto shadow-2xl h-auto min-h-[380px] flex flex-col justify-between self-center">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm tracking-wide text-slate-200 flex items-center gap-1.5">📅 Daily Challenge</h3>
              <span className="text-xs text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded-md border border-orange-500/20">🔥 0 streak</span>
            </div>

            <div className="grid grid-cols-7 gap-1 bg-slate-950/40 p-2 rounded-xl border border-white/5 mb-4">
              {days.map((d) => (
                <div key={d.date} className={`flex flex-col items-center py-2 rounded-lg ${d.isToday ? 'bg-sky-500 text-white font-bold shadow-md shadow-sky-500/20 ring-2 ring-sky-300/30' : 'text-slate-400'}`}>
                  <span className="text-[9px] uppercase font-semibold">{d.name}</span>
                  <span className="text-xs mt-0.5">{d.date}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Challenge Detail to fill the gap */}
          <div className="flex-1 flex flex-col justify-center items-center py-4 opacity-90">
            <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mb-3 shadow-inner border border-white/5">
              <span className="text-2xl">🗺️</span>
            </div>
            <p className="text-sm font-bold text-slate-200 text-center mb-1">Explore 3 Provinces</p>
            <p className="text-[10px] text-slate-400 text-center max-w-[180px]">
              Discover new regions on the map to earn bonus XP and rare minerals.
            </p>
            
            <div className="w-full mt-4 bg-slate-950/40 p-3 rounded-xl border border-white/5">
              <div className="flex justify-between text-[10px] font-bold mb-1.5">
                <span className="text-emerald-400">Progress</span>
                <span className="text-slate-300">0 / 3</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[5%] shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 mt-2">
            <div className="flex justify-between items-center text-xs px-1">
              <span className="text-slate-400">Ends in</span>
              <span className="font-mono font-bold text-orange-400 tracking-wider">{timeLeft}</span>
            </div>
            <button
              onClick={onPlayNow}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black tracking-widest rounded-xl text-center shadow-lg shadow-emerald-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-base cursor-pointer"
            >
              PLAY NOW
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
