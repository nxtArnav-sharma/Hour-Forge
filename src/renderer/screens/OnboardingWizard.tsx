import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Monitor, Timer, Gamepad2 } from 'lucide-react';
import { useStore } from '../store/useStore';

export const OnboardingWizard = () => {
  const { settings, saveSettings, profiles, navigate, games } = useStore();
  const [configure, setConfigure] = useState(false);
  const [profile, setProfile] = useState(settings?.preferredProfileId ?? 'regular');
  const [startup, setStartup] = useState(settings?.startWithWindows ?? false);
  const [online, setOnline] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!configure) return;
    let disposed = false;
    const check = async () => {
      try {
        const status = await window.hourforge.steam.getClientStatus();
        if (!disposed) setOnline(status.isLoggedOn);
      } catch { if (!disposed) setOnline(false); }
    };
    check();
    const timer = setInterval(check, 4000);
    return () => { disposed = true; clearInterval(timer); };
  }, [configure]);
  const finish = async () => {
    if (!settings || saving) return;
    setSaving(true);
    try {
      await saveSettings({ ...settings, preferredProfileId: profile, startWithWindows: startup, firstRunCompleted: true });
      navigate(games.length ? 'dashboard' : 'games');
    } catch {
      setError('Could not save preferences. Check your folder permissions and try again.');
      setSaving(false);
    }
  };
  return <div className="welcome">
    <section>
      <div className="landscape" />
      <div className="welcome-content">
        <small>{configure ? '02   /   Preferences' : '01   /   Getting started'}</small>
        {!configure ? <>
          <h1>Welcome to HourForge</h1>
          <p>Schedule Steam sessions and breaks, then follow your playtime from the Windows tray.</p>
          <div className="setup-row"><Gamepad2 size={19}/>Choose which games to run. Steam shows them as in-game.</div>
          <div className="setup-row"><Timer size={19}/>Set session lengths, daily limits and target hours.</div>
          <div className="setup-row"><Monitor size={19}/>Use your existing Steam sign-in. No password needed here.</div>
        </> : <>
          <h1>Set your defaults</h1>
          <label>Session profile
            <select className="liquid-glass-input w-full mt-2 p-2" value={profile} onChange={e=>setProfile(e.target.value)}>
              {profiles.map(p=><option key={p.id} value={p.id}>{p.name.replace(' (Default)', '')} · {p.session.minMin}–{p.session.maxMin} min</option>)}
            </select>
          </label>
          <label className="setup-row"><input type="checkbox" checked={startup} onChange={e=>setStartup(e.target.checked)}/>Start HourForge with Windows</label>
          <div className="setup-row" aria-live="polite">{online ? <><CheckCircle2 size={17}/>Steam connected</> :
            <>Sign in to Steam before running a game.<button className="underline ml-auto" onClick={()=>window.hourforge.steam.launchClient().catch(()=>setError('Open Steam from the Start menu.'))}>Open Steam</button></>}</div>
        </>}
        {error && <p role="alert">{error}</p>}
        <footer>
          {configure ? <button disabled={saving} onClick={()=>setConfigure(false)}>Back</button> : <span>Step 1 of 2</span>}
          <button disabled={saving} className="liquid-glass-btn-primary flex gap-2 items-center px-5 py-2" onClick={configure ? finish : ()=>setConfigure(true)}>
            {configure ? (games.length ? 'Open dashboard' : 'Open library') : 'Next'}<ArrowRight size={16}/>
          </button>
        </footer>
      </div>
    </section>
  </div>;
};
