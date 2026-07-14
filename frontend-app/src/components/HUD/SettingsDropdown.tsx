import React, { useState, useRef, useEffect } from 'react';
import { Settings, X, Battery, Zap, Rocket, Globe, Cloud, CloudRain, Thermometer, Wind, LogOut } from 'lucide-react';
import type { GraphicsTier, WeatherLayer, WeatherStatus } from '../../hooks/useWeather';

interface SettingsDropdownProps {
  graphicsTier: GraphicsTier;
  onGraphicsChange: (tier: GraphicsTier) => void;
  weatherLayer: WeatherLayer;
  setWeatherLayer: (layer: WeatherLayer) => void;
  weatherStatus: WeatherStatus;
  legendCanvasRef: React.RefObject<HTMLDivElement | null>;
  showWindOverlay: boolean;
  setShowWindOverlay: (val: boolean) => void;
  onReturnToLobby?: () => void;
}

const SettingsDropdown: React.FC<SettingsDropdownProps> = ({
  graphicsTier,
  onGraphicsChange,
  weatherLayer,
  setWeatherLayer,
  weatherStatus,
  legendCanvasRef,
  showWindOverlay,
  setShowWindOverlay,
  onReturnToLobby,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const weatherOptions: Array<{ id: WeatherLayer; label: string; icon: React.ReactNode; hasStaticBadge: boolean }> = [
    { id: 'none', label: 'Clear', icon: <X size={16} />, hasStaticBadge: false },
    { id: 'clouds', label: 'Clouds', icon: <Cloud size={16} />, hasStaticBadge: false },
    { id: 'precipitation', label: 'Rain', icon: <CloudRain size={16} />, hasStaticBadge: true },
    { id: 'temp', label: 'Temperature', icon: <Thermometer size={16} />, hasStaticBadge: true },
    { id: 'wind', label: 'Wind', icon: <Wind size={16} />, hasStaticBadge: true },
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* 1. The Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-slate-900/90 backdrop-blur flex items-center justify-center rounded-full border border-slate-700 shadow-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors z-50 relative"
      >
        <Settings size={24} className={isOpen ? "rotate-90 transition-transform duration-300" : "transition-transform duration-300"} />
      </button>

      {/* 2. The Dropdown Panel */}
      <div
        className={`absolute top-16 right-0 w-72 bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-slate-700/60 shadow-2xl overflow-hidden transition-all duration-300 origin-top-right z-40 ${
          isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
        }`}
      >
        <div className="p-4 relative">
          {/* Close Button */}
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-3 right-3 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700/50 rounded-full p-1 transition-colors"
          >
            <X size={16} />
          </button>

          {/* 3. Section 1: GRAPHICS */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Settings size={14} className="text-slate-500" />
              <h3 className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Graphics</h3>
            </div>
            
            <div className="flex p-1 bg-slate-950/50 rounded-xl relative">
              {/* Animated active background slider */}
              <div
                className="absolute top-1 bottom-1 bg-slate-700/80 rounded-lg transition-all duration-300 ease-out shadow-sm"
                style={{
                  width: 'calc(33.333% - 5px)',
                  left: graphicsTier === 'low' ? '4px' : graphicsTier === 'medium' ? 'calc(33.333% + 2px)' : 'calc(66.666% - 1px)',
                }}
              />
              
              <button
                onClick={() => onGraphicsChange('low')}
                className={`relative z-10 flex-1 flex flex-col items-center justify-center py-2 transition-colors duration-200 ${graphicsTier === 'low' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Battery size={18} className="mb-1 text-green-500" />
                <span className="text-xs font-semibold">Low</span>
              </button>
              
              <button
                onClick={() => onGraphicsChange('medium')}
                className={`relative z-10 flex-1 flex flex-col items-center justify-center py-2 transition-colors duration-200 ${graphicsTier === 'medium' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Zap size={18} className="mb-1 text-yellow-400" />
                <span className="text-xs font-semibold">Med</span>
              </button>
              
              <button
                onClick={() => onGraphicsChange('high')}
                className={`relative z-10 flex-1 flex flex-col items-center justify-center py-2 transition-colors duration-200 ${graphicsTier === 'high' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Rocket size={18} className="mb-1 text-orange-500" />
                <span className="text-xs font-semibold">High</span>
              </button>
            </div>
          </div>

          <div className="h-px bg-slate-800 w-full mb-4" />

          {/* 4. Section 2: WEATHER */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Globe size={14} className="text-cyan-600" />
              <h3 className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Weather</h3>
            </div>
            
            <div className="flex flex-col gap-1">
              {weatherOptions.map((option) => {
                const isActive = weatherLayer === option.id;
                const isDisabled = graphicsTier === 'low' && option.id === 'clouds';
                
                return (
                  <button
                    key={option.id}
                    onClick={() => !isDisabled && setWeatherLayer(option.id)}
                    disabled={isDisabled}
                    className={`flex items-center px-3 py-2.5 rounded-xl transition-all duration-200 w-full text-left
                      ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                      ${isActive 
                        ? 'bg-slate-800 text-white shadow-inner border border-slate-700/50' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                      }`}
                  >
                    <div className={`mr-3 ${isActive ? 'text-white' : 'text-slate-500'}`}>
                      {option.icon}
                    </div>
                    <span className={`text-sm font-medium flex-1 ${isActive ? 'text-white' : ''} ${option.id === 'clouds' && !isActive && !isDisabled ? 'opacity-80' : ''}`}>
                      {option.label}
                    </span>
                    
                    {option.hasStaticBadge && graphicsTier !== 'high' && (
                      <span className="text-[9px] font-medium tracking-wide uppercase text-slate-500">
                        static
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Preserved functionality: Legend and Status */}
            {(weatherLayer === 'temp' || weatherLayer === 'precipitation') && (
              <div className="mt-3 p-3 bg-slate-950/40 rounded-xl border border-slate-800/50">
                <button
                  onClick={() => setShowWindOverlay(!showWindOverlay)}
                  className={`flex items-center justify-between w-full text-xs font-semibold transition-all duration-200 mb-2 ${showWindOverlay ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <div className="flex items-center gap-2">
                    <Wind size={14} /> Particle Overlay
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider font-bold ${showWindOverlay ? 'text-teal-400' : 'text-slate-600'}`}>
                    {showWindOverlay ? 'ON' : 'OFF'}
                  </span>
                </button>
                
                <div className="w-full h-px bg-slate-800 my-2" />
                
                <div ref={legendCanvasRef} className="w-full h-2.5 rounded overflow-hidden" />
                <div className="flex justify-between text-[9px] text-slate-500 font-medium mt-1">
                  <span>{weatherLayer === 'temp' ? '-10°C' : '0'}</span>
                  <span>{weatherLayer === 'temp' ? '50°C' : '50+ mm/h'}</span>
                </div>
              </div>
            )}

            {/* Status indicators */}
            <div className="mt-3">
              {weatherStatus === 'loading' && (
                <div className="flex items-center gap-2 text-yellow-400/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                  <span className="text-[10px] font-medium">Loading layer…</span>
                </div>
              )}
              {weatherStatus === 'ok' && (
                <div className="flex items-center gap-2 text-emerald-400/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-medium">
                    {graphicsTier === 'high' ? 'Animating ✓' : 'Loaded ✓'}
                  </span>
                </div>
              )}
              {weatherStatus === 'error' && (
                <div className="flex items-center gap-2 text-red-400/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  <span className="text-[10px] font-medium">Layer error</span>
                </div>
              )}
            </div>
          </div>
          
          {onReturnToLobby && (
            <>
              <div className="h-px bg-slate-800 w-full mb-4 mt-4" />
              <button
                onClick={() => {
                  onReturnToLobby();
                  setIsOpen(false);
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 transition-colors"
              >
                <LogOut size={16} />
                <span className="text-sm font-bold">Return to Lobby</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsDropdown;
