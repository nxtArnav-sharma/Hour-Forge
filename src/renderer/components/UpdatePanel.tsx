import { useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import type { UpdateStatus } from '../../shared/update';
import { useStore } from '../store/useStore';

export function UpdatePanel() {
  const [status, setStatus] = useState<UpdateStatus>({phase:'checking'});
  const idle = useStore(s=>['IDLE','STOPPED','FINISHED'].includes(s.engineState?.status ?? ''));
  const {phase, version, percent} = status;
  useEffect(() => {
    const unsubscribe = window.hourforge.app.onUpdate(setStatus);
    window.hourforge.app.updateStatus().then(setStatus);
    return unsubscribe;
  }, []);
  const messages = {
    disabled: 'Automatic updates are off in development and simulation.',
    checking: 'Checking GitHub for updates…',
    current: 'You’re up to date. HourForge checks at launch and every six hours.',
    downloading: 'Downloading v' + version + (percent === undefined ? '…' : ' · ' + percent + '%'),
    ready: 'Version ' + version + ' will install when you quit HourForge from the tray.',
    failed: 'Update failed. Check your connection or try again later.',
    untrusted: 'Could not verify this release. Installation blocked.'
  };
  return <div className="flex items-center justify-between gap-3 py-3 border-y border-white/[0.08]">
    <div>
      <h4 className="text-sm font-semibold">Automatic updates</h4>
      <p role="status" className="text-xs text-slate-400 mt-1">{messages[phase]}</p>
    </div>
    {phase === 'ready' ?
      <button className="liquid-glass-btn-primary flex items-center gap-2 shrink-0 px-3 text-xs"
        disabled={!idle} title={idle ? 'Restart HourForge' : 'Stop your run before restarting'}
        onClick={()=>window.hourforge.app.installUpdate()}>
        <Download size={14}/>Restart to update
      </button> :
      <button className="liquid-glass-btn-secondary flex items-center gap-2 shrink-0 px-3 py-2 text-xs"
        disabled={['disabled','checking','downloading'].includes(phase)}
        onClick={()=>window.hourforge.app.checkUpdates()}>
        <RefreshCw size={14}/>Check now
      </button>}
  </div>;
}
