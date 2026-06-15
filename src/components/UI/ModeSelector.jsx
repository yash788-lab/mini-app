import React from 'react';
import BottomSheet from '../UI/BottomSheet';
import { useApp } from '../AudioPlayer/AppContext';

const MODES = [
  { 
    id: 'midnight', 
    name: 'Midnight', 
    color: '#C8C8C8',
    bg: '#0D0D0F'
  },
  { 
    id: 'ember', 
    name: 'Ember', 
    color: '#E05A3A',
    bg: '#0F0A0A'
  },
  { 
    id: 'canopy', 
    name: 'Canopy', 
    color: '#7EC94A',
    bg: '#080D08'
  }
];

const ModeSelector = ({ isOpen, onClose }) => {
  const { mode, setMode } = useApp();

  const handleSelect = (modeId) => {
    setMode(modeId);
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.selectionChanged();
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Select Mode">
      <div className="grid grid-cols-3 gap-3 pt-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => handleSelect(m.id)}
            className={`flex flex-col items-center gap-3 p-4 rounded-xl transition-all duration-300 border-2 ${
              mode === m.id 
                ? 'border-[var(--accent)] bg-[var(--accent-muted)]' 
                : 'border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div 
              className="w-10 h-10 rounded-full shadow-lg"
              style={{ backgroundColor: m.bg, border: `2px solid ${m.color}` }}
            />
            <span 
              className="font-display italic text-sm"
              style={{ color: mode === m.id ? 'var(--accent)' : 'var(--text-secondary)' }}
            >
              {m.name}
            </span>
          </button>
        ))}
      </div>
    </BottomSheet>
  );
};

export default ModeSelector;
