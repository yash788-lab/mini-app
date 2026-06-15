import React, { useState } from 'react';
import { Moon, Sun, Coffee, X } from 'lucide-react';
import { useApp } from '../AudioPlayer/AppContext';
import { VISUAL_CATEGORIES } from '../Gifs/visualsConfig';
import BottomSheet from './BottomSheet';

const ICON_MAP = {
  Moon: Moon,
  Sun: Sun,
  Coffee: Coffee
};

const VisualSelector = ({ isOpen, onClose }) => {
  const { currentVisual, setCurrentVisual } = useApp();
  const [activeTab, setActiveTab] = useState(VISUAL_CATEGORIES[0].id);

  const selectedCategory = VISUAL_CATEGORIES.find(c => c.id === activeTab);

  const handleSelect = (gifPath) => {
    setCurrentVisual(gifPath);
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
    }
  };

  const handleClear = () => {
    setCurrentVisual(null);
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Visual Settings">
      <div className="flex flex-col gap-6 pt-2">
        {/* Category Tabs */}
        <div className="flex bg-[var(--bg-surface)] p-1 rounded-full border border-[var(--border)]">
          {VISUAL_CATEGORIES.map((cat) => {
            const Icon = ICON_MAP[cat.icon];
            return (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === cat.id 
                    ? 'bg-[var(--accent)] text-[var(--bg-base)] shadow-sm' 
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon size={14} strokeWidth={2.5} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Gif Grid */}
        <div className="grid grid-cols-2 gap-3 max-h-[40vh] overflow-y-auto pr-1 scrollbar-hide">
          <button
            onClick={handleClear}
            className={`aspect-video rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${
              currentVisual === null 
                ? 'border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent)]' 
                : 'border-dashed border-[var(--border-strong)] text-[var(--text-muted)] hover:border-[var(--text-secondary)]'
            }`}
          >
            <X size={20} />
            <span className="text-[10px] font-bold uppercase tracking-widest">No Visual</span>
          </button>

          {selectedCategory.gifs.map((gif, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(gif)}
              className={`relative aspect-video rounded-xl overflow-hidden border-2 transition-all ${
                currentVisual === gif 
                  ? 'border-[var(--accent)]' 
                  : 'border-transparent hover:border-[var(--border-strong)]'
              }`}
            >
              <img 
                src={gif} 
                alt={`${activeTab}-${idx}`} 
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {currentVisual === gif && (
                <div className="absolute inset-0 bg-[var(--accent)]/10 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-ping" />
                </div>
              )}
            </button>
          ))}
        </div>

        <p className="text-[10px] text-[var(--text-muted)] text-center uppercase tracking-widest leading-relaxed">
          Select a backdrop to immerse yourself.<br/>The timer will shift to focus mode.
        </p>
      </div>
    </BottomSheet>
  );
};

export default VisualSelector;
