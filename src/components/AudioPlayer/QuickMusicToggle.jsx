import React from 'react';
import { useAudioPlayer } from './useAudioPlayer';

const QuickMusicToggle = () => {
  const { isMusicPlaying, toggleMusic, selectedStation, selectStation } = useAudioPlayer();

  const handleToggle = () => {
    if (!selectedStation) {
      selectStation('lofi-hip-hop');
    } else {
      toggleMusic();
    }
  };

  return (
    <div className="flex items-center ml-auto px-1">
      <button
        onClick={handleToggle}
        className={`relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-500 border ${isMusicPlaying
            ? 'bg-[var(--accent-muted)] border-[var(--accent)] shadow-[0_0_15px_var(--accent-glow)]'
            : 'bg-white/5 border-white/10 hover:bg-white/10'
          }`}
        title={isMusicPlaying ? 'Pause Music' : 'Play Music'}
      >
        {isMusicPlaying ? (
          <span className="text-[var(--accent)] text-xs">松</span>
        ) : (
          <span className="text-white text-xs ml-0.5">▶</span>
        )}

        {isMusicPlaying && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
        )}
      </button>
    </div>
  );
};

export default QuickMusicToggle;
