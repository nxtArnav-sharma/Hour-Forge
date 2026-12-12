import { useEffect, useRef, useState } from 'react';
import { Check, Gamepad2, LoaderCircle, Plus, Search, X } from 'lucide-react';
import type { SteamSuggestion } from '../../shared/models';
import { useStore } from '../store/useStore';

type Props = {onDismiss: () => void; onAdded: () => void};

export function AddGameDialog({onDismiss, onAdded}: Props) {
  const games = useStore(s=>s.games);
  const addGame = useStore(s=>s.addGame);
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<SteamSuggestion[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const term = query.trim();
  const inLibrary = (id: number) => games.some(g=>g.appId===id);

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    modal.querySelector('input')?.focus();
    return () => modal.close();
  }, []);

  useEffect(() => {
    if (!term) return;
    let stale = false;
    const timer = window.setTimeout(async () => {
      try {
        const results = await window.hourforge.steam.searchApps(term);
        if (!stale) setMatches(results);
      } catch {
        if (!stale) setError('Steam search is unavailable. Check your connection.');
      } finally {
        if (!stale) setLoading(false);
      }
    }, 300);
    return () => { stale = true; window.clearTimeout(timer); };
  }, [term, retry]);

  useEffect(() => {
    dialog.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({block:'nearest'});
  }, [index, matches]);

  async function choose(game: SteamSuggestion) {
    if (adding || inLibrary(game.appId)) return;
    setAdding(game.appId);
    setError('');
    try {
      const details = await window.hourforge.steam.resolveApp(String(game.appId));
      if (!details || details.appId !== game.appId) {
        setError('Steam could not load this title. Try again or choose another game.');
        return;
      }
      await addGame(details);
      onAdded();
      onDismiss();
    } catch {
      setError('Could not add this game. Please try again.');
    } finally {
      setAdding(null);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="add-title" className="steam-picker"
      onCancel={e=>{e.preventDefault(); if (!adding) onDismiss();}}
      onKeyDown={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between mb-4">
        <h3 id="add-title" className="text-xl font-semibold tracking-tight">Add a Steam game</h3>
        <button aria-label="Close" onClick={onDismiss} disabled={!!adding} className="p-1"><X size={18}/></button>
      </div>
      <div className="relative">
        <Search size={17} className="absolute top-3.5 left-3 text-slate-400"/>
        <input role="combobox" aria-label="Find a Steam game" autoComplete="off"
          aria-controls="steam-matches" aria-expanded={matches.length>0} aria-autocomplete="list"
          aria-activedescendant={matches[index] ? 'steam-'+matches[index]!.appId : undefined}
          className="liquid-glass-input text-sm w-full pl-10 pr-10 h-11"
          placeholder="Game name, App ID or Steam link" value={query} readOnly={!!adding} maxLength={200}
          onChange={e=>{
            const value = e.target.value;
            setQuery(value);
            if (term === value.trim()) return;
            setIndex(0); setMatches([]); setError(''); setLoading(!!value.trim());
          }}
          onKeyDown={e=>{
            if (e.nativeEvent.isComposing || !matches.length || adding) return;
            if (e.key==='ArrowUp' || e.key==='ArrowDown') {
              e.preventDefault();
              setIndex(i=>(i+(e.key==='ArrowUp' ? -1 : 1)+matches.length)%matches.length);
            } else if (e.key==='Enter' && matches[index]) {
              e.preventDefault();
              void choose(matches[index]!);
            }
          }}/>
        {loading && <LoaderCircle size={16} className="animate-spin absolute right-3 top-3.5 text-ember-400"/>}
      </div>
      <div role="status" className="text-xs text-slate-400 my-3">
        {error || (!term ? 'Search by name. Pick a result to add it with its Steam App ID.' :
          loading ? 'Searching Steam…' : adding ? 'Adding to your library…' :
          matches.length ? 'Choose a game to add it to your library.' : 'No matches. Try a shorter name or a Steam store link.')}
        {error && !matches.length && <button className="ml-2 underline" onClick={()=>{
          setError(''); setLoading(true); setRetry(r=>r+1);
        }}>Retry</button>}
      </div>
      <ul id="steam-matches" role="listbox" aria-label="Steam results" className="max-h-[48vh] overflow-y-auto">
        {matches.map((game,i)=>{
          const exists = inLibrary(game.appId);
          return <li key={game.appId} id={'steam-'+game.appId} role="option" aria-selected={i===index}
            aria-disabled={exists || !!adding} onMouseMove={()=>setIndex(i)}
            onMouseDown={e=>e.preventDefault()} onClick={()=>void choose(game)}>
            <span className="relative flex items-center justify-center w-24 h-10 rounded overflow-hidden bg-black/10 shrink-0">
              <Gamepad2 size={19} className="text-slate-400"/>
              {game.thumbnail && <img src={game.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover"
                onError={e=>{e.currentTarget.hidden=true;}}/>}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold leading-tight">{game.name}</div>
              <div className="text-xs text-slate-400 mt-1">App ID {game.appId}</div>
            </div>
            <span className="flex items-center gap-1 text-xs font-semibold shrink-0">
              {exists ? <><Check size={15}/>In library</> : adding===game.appId ?
                <LoaderCircle size={15} className="animate-spin"/> : <><Plus size={15}/>Add</>}
            </span>
          </li>;
        })}
      </ul>
    </dialog>
  );
}
