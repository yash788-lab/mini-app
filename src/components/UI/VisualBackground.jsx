import React from 'react';
import { useApp } from '../AudioPlayer/AppContext';

const VisualBackground = () => {
  const { currentVisual } = useApp();

  if (!currentVisual) return null;

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none transition-opacity duration-1000 animate-in fade-in">
      <img 
        src={currentVisual} 
        alt="Background" 
        className="w-full h-full object-cover opacity-60 grayscale-[0.2]"
      />
      {/* Texture & Grain Overlay */}
      <div className="absolute inset-0 bg-[var(--bg-base)]/30 backdrop-blur-[1px]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-base)] via-transparent to-[var(--bg-base)]/40" />
    </div>
  );
};

export default VisualBackground;
