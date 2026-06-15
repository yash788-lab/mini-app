import React from 'react';

const AmbientPlayer = ({
  ambientTracks,
  toggleAmbient,
  setAmbientVolume,
  masterAmbientVolume,
  setMasterAmbientVolume,
}) => {
  const handleToggle = (id) => {
    toggleAmbient(id);
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--text-secondary)]">Ambient Layer</span>
        <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest">Layer your atmosphere</span>
      </div>

      {/* Compact single-row horizontal track pills */}
      <div className="flex gap-2 flex-wrap">
        {ambientTracks.map((track) => (
          <div key={track.id} className="flex flex-col items-center gap-2 flex-1 min-w-0">
            <button
              onClick={() => handleToggle(track.id)}
              className={`w-full py-2.5 px-2 rounded-xl border text-center transition-all duration-300 ${
                track.active
                  ? 'bg-[var(--accent-muted)] border-[var(--accent)] text-[var(--accent)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="text-[10px] font-black uppercase tracking-widest block truncate">{track.label}</span>
            </button>
            {track.active && (
              <input
                type="range"
                min="0"
                max="100"
                value={track.volume}
                onChange={(e) => setAmbientVolume(track.id, parseInt(e.target.value))}
                className="w-full h-1 rounded-full appearance-none cursor-pointer accent-[var(--accent)] bg-[var(--border)]"
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        ))}
      </div>

      {/* Master volume */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex justify-between text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-bold">
          <span>Master Ambient</span>
          <span className="tabular-nums text-[var(--accent)]">{masterAmbientVolume}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={masterAmbientVolume}
          onChange={(e) => setMasterAmbientVolume(parseInt(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[var(--accent)] bg-[var(--border)]"
        />
      </div>
    </div>
  );
};

export default AmbientPlayer;
