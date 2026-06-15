import React from 'react';
import { STATIONS } from './audioConfig';

const MusicPlayer = ({ 
  selectedStation, 
  musicVolume, 
  selectStation, 
  setMusicVolume 
}) => {
  const handleStationClick = (id) => {
    selectStation(id);
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.selectionChanged();
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="text-[var(--text-sm)] font-bold text-[var(--text-secondary)] uppercase tracking-caps">Station</span>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide snap-x">
        {STATIONS.map((station) => (
          <button
            key={station.id}
            onClick={() => handleStationClick(station.id)}
            className={`shrink-0 px-4 py-2 rounded-full border transition-all duration-300 snap-start ${
              selectedStation?.id === station.id 
                ? 'bg-[var(--accent-muted)] border-[var(--accent)] text-[var(--accent)]' 
                : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <span className="text-[13px] font-medium">{station.label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold">
          <span>Volume</span>
          <span className="tabular-nums">{musicVolume}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={musicVolume}
          onChange={(e) => setMusicVolume(parseInt(e.target.value))}
          className="w-full h-1 bg-[var(--border-strong)] rounded-full appearance-none cursor-pointer accent-[var(--accent)]"
        />
      </div>
    </div>
  );
};

export default MusicPlayer;
