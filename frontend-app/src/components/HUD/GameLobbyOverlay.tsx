
interface GameLobbyOverlayProps {
  onPlayNow: () => void;
}

export default function GameLobbyOverlay({ onPlayNow }: GameLobbyOverlayProps) {
  const days = [
    { name: 'Mon', date: 6 },
    { name: 'Tue', date: 7 },
    { name: 'Wed', date: 8 },
    { name: 'Thu', date: 9 },
    { name: 'Fri', date: 10, isToday: true },
    { name: 'Sat', date: 11 },
    { name: 'Sun', date: 12 },
  ];

  return (
    <div className="fixed inset-0 z-40 flex flex-col pointer-events-none select-none font-sans bg-slate-950/10">
      
      {/* ── TOP HUD NAVIGATION BAR ── */}
      <div className="w-full h-16 bg-slate-950/60 backdrop-blur-md border-b border-white/10 px-8 flex items-center justify-between pointer-events-auto shadow-xl">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-2">
          <span className="text-xl font-black text-rose-500 tracking-tighter uppercase italic">
            GEOMONITOR <span className="text-white font-light text-sm tracking-normal not-italic opacity-60">v1.0</span>
          </span>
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
          <button className="text-slate-400 hover:text-white transition-colors cursor-pointer text-lg">
            🔍
          </button>
          
          <div className="flex items-center gap-3 bg-slate-900/40 border border-white/5 pl-2 pr-4 py-1 rounded-full backdrop-blur-sm">
            <div className="relative w-8 h-8 rounded-full bg-slate-700 border border-white/20 overflow-hidden flex items-center justify-center text-sm">
              🧑💻
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black text-slate-200">Explorer_Dev</span>
              <span className="text-[10px] text-purple-400 font-bold">✨ Premium</span>
            </div>
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-black text-[10px] shadow-md ring-2 ring-yellow-400/20 ml-1">
              1
            </div>
          </div>
        </div>

      </div>

      {/* ── MAIN DASHBOARD INTERACTIVE CONTENT GRID ── */}
      <div className="w-full grid grid-cols-12 items-center gap-6 p-8 flex-1">
        
        {/* Left Panel: Promotional Content */}
        <div className="col-span-12 lg:col-span-3 bg-indigo-950/40 backdrop-blur-md border border-indigo-500/20 rounded-2xl p-6 pointer-events-auto shadow-2xl flex flex-col gap-4 self-center">
          <div className="w-full h-36 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
            <span className="text-4xl animate-bounce">🌍</span>
          </div>
          <div>
            <h3 className="text-lg font-black tracking-tight mb-2 text-white">Subscribe to play without limits!</h3>
            <ul className="text-xs space-y-1.5 text-slate-300 font-medium">
              <li className="flex items-center gap-2">✓ Ad free, unlimited play</li>
              <li className="flex items-center gap-2">✓ 1000s of regional species</li>
              <li className="flex items-center gap-2">✓ Discover industrial minerals</li>
            </ul>
          </div>
          <button className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl text-sm tracking-wide transition-colors cursor-pointer text-white">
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

          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center text-xs px-1">
              <span className="text-slate-400">Ends in</span>
              <span className="font-mono font-bold text-orange-400 tracking-wider">09:25:07</span>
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
