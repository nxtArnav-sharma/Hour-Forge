import React, { useState, useEffect } from 'react';
import { Minus, X, Hourglass, Search, Sun, Moon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { resolveEffectiveTheme } from '../../shared/theme';

export const TitleBar: React.FC = () => {
  const engineState = useStore(state => state.engineState);
  const storeVersion = useStore(state => state.appVersion);
  const settings = useStore(state => state.settings);
  const toggleTheme = useStore(state => state.toggleTheme);
  const [version, setVersion] = useState<string>(storeVersion);
  const [systemPrefersLight, setSystemPrefersLight] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: light)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersLight(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const effectiveTheme = resolveEffectiveTheme(settings?.theme, systemPrefersLight);
  const isLight = effectiveTheme === 'light';

  useEffect(() => {
    if (storeVersion) {
      setVersion(storeVersion);
      return;
    }
    window.hourforge?.app?.getVersion?.().then(v => {
      if (v) setVersion(v.startsWith('v') ? v : `v${v}`);
    }).catch(() => {});
  }, [storeVersion]);

  const isRunning = engineState?.status === 'RUNNING';
  const isPaused = engineState?.status === 'PAUSED';

  return (
    <header className="h-10 w-full bg-[#080B11]/80 border-b border-white/[0.08] flex items-center justify-between px-3.5 drag-region select-none z-50 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <div className="w-5 h-5 rounded-md bg-purple-500/15 border border-purple-400/30 flex items-center justify-center shadow-[0_0_12px_rgba(168,85,247,0.3)]">
          <Hourglass className="w-3 h-3 text-purple-300" />
        </div>
        <span className="text-xs font-semibold tracking-wider bg-gradient-to-r from-white via-slate-100 to-purple-300 bg-clip-text text-transparent font-sans hf-brand-text">
          HOURFORGE
        </span>
        {version && <span className="text-[10px] text-slate-500 font-mono">{version}</span>}

        {/* Engine status indicator badge */}
        <div className="flex items-center gap-1.5 ml-3 pl-3 border-l border-white/[0.08]">
          <div className="flex items-center gap-1.5 px-2 py-0.5 liquid-glass-pill text-[11px] font-mono">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isRunning
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                  : isPaused
                  ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                  : 'bg-slate-500'
              }`}
            />
            <span className={isRunning ? 'text-emerald-300 font-medium' : isPaused ? 'text-amber-300' : 'text-slate-400'}>
              {engineState?.status || 'IDLE'}
            </span>
          </div>
        </div>
      </div>

      {/* Center/Right Actions & Window Controls */}
      <div className="flex items-center gap-2 no-drag">
        <button
          type="button"
          role="switch"
          aria-checked={isLight}
          aria-label="Toggle Light and Dark Theme"
          data-testid="titlebar-theme-toggle"
          onClick={() => toggleTheme(systemPrefersLight)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus:outline-none ${
            isLight
              ? 'bg-purple-500/20 border-purple-500/40'
              : 'bg-white/[0.08] border-white/[0.14]'
          }`}
          title={isLight ? 'Theme: Light (Click to switch to Dark)' : 'Theme: Dark (Click to switch to Light)'}
        >
          <Moon
            className={`absolute left-1.5 w-3 h-3 transition-opacity ${
              isLight ? 'text-slate-500 opacity-45' : 'text-purple-300 opacity-100'
            }`}
          />
          <Sun
            className={`absolute right-1.5 w-3 h-3 transition-opacity ${
              isLight ? 'text-amber-500 opacity-100' : 'text-slate-400 opacity-45'
            }`}
          />
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full shadow-sm transition-transform duration-200 ${
              isLight
                ? 'translate-x-6 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.55)]'
                : 'translate-x-1 bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.55)]'
            }`}
          />
        </button>

        <button
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
          className="px-2 py-0.5 liquid-glass-pill text-[10px] font-mono text-slate-400 hover:text-white hover:border-purple-400/40 flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Command Palette (Ctrl+K)"
        >
          <Search className="w-2.5 h-2.5 text-purple-400" />
          <span>Ctrl+K</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => window.hourforge.system.minimize()}
            className="h-7 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors"
            title="Minimize to Tray"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => window.hourforge.system.close()}
            className="h-7 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-rose-500/80 transition-colors"
            title="Close to Tray"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
