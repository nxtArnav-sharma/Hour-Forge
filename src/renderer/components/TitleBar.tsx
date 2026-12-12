import mark from '../assets/mark.png';
import React, { useState, useEffect } from 'react';
import { Minus, X, Search, Sun, Moon } from 'lucide-react';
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
    <header className="h-12 shrink-0 w-full bg-[#080B11]/80 border-b border-white/[0.08] flex items-center justify-between px-3.5 drag-region select-none z-50 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <img src={mark} alt="" width="25" height="25"/>
        <span className="text-[15px] font-semibold tracking-tight">HourForge</span>
        {version && <span className="text-[11px] text-slate-500 font-medium">{version}</span>}

        {/* Engine status indicator badge */}
        <div className="flex items-center gap-1.5 ml-3 pl-3 border-l border-white/[0.08]">
          <div className="flex items-center gap-1.5 px-2 py-0.5 liquid-glass-pill text-[11px] font-medium">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isRunning
                  ? 'bg-emerald-400 '
                  : isPaused
                  ? 'bg-amber-400 '
                  : 'bg-slate-500'
              }`}
            />
            <span className={isRunning ? 'text-emerald-300 font-medium' : isPaused ? 'text-amber-300' : 'text-slate-400'}>
              {isRunning ? 'Running' : isPaused ? 'Paused' : 'Idle'}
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
          className="p-2 rounded-md hover:bg-white/10"
          title={isLight ? 'Use dark theme' : 'Use light theme'}
        >
          {isLight ? <Moon size={16}/> : <Sun size={16}/>}
        </button>

        <button
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
          className="px-2 py-0.5 liquid-glass-pill text-[11px] font-medium text-slate-400 hover:text-white hover:border-ember-400/40 flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Command Palette (Ctrl+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search · Ctrl K</span>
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
