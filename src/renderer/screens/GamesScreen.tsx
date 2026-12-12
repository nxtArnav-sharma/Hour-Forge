import React, { useState } from 'react';
import {
  Gamepad2,
  Plus,
  Trash2,
  ExternalLink,
  Sparkles,
  GripVertical
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { AddGameDialog } from '../components/AddGameDialog';

export const GamesScreen: React.FC = () => {
  const games = useStore(state => state.games);
  const removeGame = useStore(state => state.removeGame);
  const reorderGames = useStore(state => state.reorderGames);
  const addFreeLicense = useStore(state => state.addFreeLicense);

  const [query, setQuery] = useState('');
  const matches = games.filter(g => (g.name + ' ' + g.appId).toLowerCase().includes(query.trim().toLowerCase()));
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [licenseStatus, setLicenseStatus] = useState<Record<number, string>>({});

  const handleClaimLicense = async (appId: number) => {
    setLicenseStatus({ ...licenseStatus, [appId]: 'Claiming...' });
    try {
      await addFreeLicense(appId);
      setLicenseStatus({ ...licenseStatus, [appId]: 'License Added!' });
    } catch {
      setLicenseStatus({ ...licenseStatus, [appId]: 'Error claiming' });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-ember-400" />
            Game library
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Drag games to change their order in the launch picker.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold liquid-glass-btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add game
        </button>
      </div>

      {games.length > 0 ? (
        <div className="flex items-center gap-3">
          <input type="search" className="liquid-glass-input px-3 py-2 text-sm flex-1" aria-label="Search library" placeholder="Search by game or Steam App ID" value={query} onChange={e=>setQuery(e.target.value)}/>
          <span className="text-slate-400 text-xs">{matches.length} of {games.length}</span>
        </div>
      ) : <div className="landscape hero">
        <h2>Your first game</h2>
        <p>Type the game’s name and choose a Steam match. HourForge fills in the App ID.</p>
        <button className="hero-link" onClick={()=>setShowAddModal(true)}>Find a game →</button>
      </div>}
      {games.length > 0 && !matches.length && <button className="text-sm" onClick={()=>setQuery('')}>No matches. Clear search</button>}
      {/* Games Grid (with Drag-and-Drop Reordering) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map(game => {
          const idx = games.indexOf(game);
          const isDragging = dragIndex === idx;
          const isDragOver = dragOverIndex === idx && dragIndex !== idx;

          return (
            <div
              key={game.appId}
              draggable
              onDragStart={e => {
                setDragIndex(idx);
                e.dataTransfer.setData('text/plain', String(idx));
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={e => {
                e.preventDefault();
                setDragOverIndex(idx);
              }}
              onDragLeave={() => {
                if (dragOverIndex === idx) setDragOverIndex(null);
              }}
              onDrop={e => {
                e.preventDefault();
                if (dragIndex !== null && dragIndex !== idx) {
                  reorderGames(dragIndex, idx);
                }
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              className={`liquid-glass-card overflow-hidden flex flex-col group transition-all duration-200 ${
                isDragging ? 'opacity-40 scale-95 border-ember-500/50' : ''
              } ${isDragOver ? 'border-cyan-400/80  scale-[1.02]' : ''}`}
            >
              <div className="h-32 bg-slate-900/60 relative overflow-hidden hf-dark-scrim">
                {/* Drag Handle */}
                <div
                  className="absolute top-2 left-2 z-10 p-1.5 bg-black/60 rounded-lg text-slate-400 group-hover:text-white cursor-grab active:cursor-grabbing backdrop-blur-sm transition-opacity"
                  title="Drag to reorder"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </div>
              {game.headerImage ? (
                <img
                  src={game.headerImage}
                  alt={game.name}
                  onError={e => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs font-mono">
                  No Image Available
                </div>
              )}
              <div className="absolute top-2 right-2 flex items-center gap-1">
                <button
                  onClick={() => { if (window.confirm("Remove " + game.name + " from your library?")) removeGame(game.appId); }}
                  className="p-1.5 bg-black/60 hover:bg-rose-600/90 text-slate-300 hover:text-white rounded-lg transition-colors backdrop-blur-sm"
                  title="Remove from Library"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-white truncate">{game.name}</h3>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  App ID: {game.appId}
                </p>
                {game.developer && (
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {game.developer}
                  </p>
                )}
              </div>

              {/* Mirroring process names */}
              {game.processNames && game.processNames.length > 0 && (
                <div className="pt-2 border-t border-[#1A2234]">
                  <span className="text-[11px] text-slate-500 block uppercase font-mono mb-1">
                    Process Mirroring
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {game.processNames.map((p, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.5 bg-[#0B0E14] text-[11px] font-mono text-slate-400 rounded border border-[#1A2234]"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Free License helper */}
              <div className="pt-2 border-t border-[#1A2234] flex items-center justify-between">
                <button
                  onClick={() => handleClaimLicense(game.appId)}
                  className="text-[11px] font-medium text-ember-400 hover:text-ember-300 flex items-center gap-1 transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  {licenseStatus[game.appId] || 'Claim Free License'}
                </button>

                <a
                  href={`https://store.steampowered.com/app/${game.appId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-500 hover:text-slate-300"
                  title="View in Steam Store"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        );
      })}
    </div>

      {showAddModal && (
        <AddGameDialog onDismiss={() => setShowAddModal(false)} onAdded={() => setQuery('')} />
      )}
    </div>
  );
};
