import React, { useState } from 'react';
import { Image as ImageIcon, Settings2, Monitor, Timer } from 'lucide-react';
import PomodoroTimer from './components/PomodoroTimer/PomodoroTimer';
import { RoomsPage } from './components/rooms';
import { useTelegram } from './hooks/useTelegram';
import AudioPanel from './components/AudioPlayer/AudioPanel';
import { AppProvider, useApp } from './components/AudioPlayer/AppContext';
import ModeSelector from './components/UI/ModeSelector';
import VisualSelector from './components/UI/VisualSelector';
import VisualBackground from './components/UI/VisualBackground';

// ── Nav Tab Button ───────────────────────────────────────────────────────
const NavButton = ({ active, icon, label, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-colors duration-200 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}
  >
    {React.cloneElement(icon, { size: 22, strokeWidth: active ? 2.5 : 1.5 })}
    <span className="text-[9px] font-bold tracking-widest uppercase">{label}</span>
    {active && <div className="w-1 h-1 rounded-full bg-[var(--accent)] mt-0.5" />}
  </button>
);

// ── Top Bar Icon Button ──────────────────────────────────────────────────
const TopIcon = ({ icon, active, onClick, 'aria-label': label }) => (
  <button
    onClick={onClick}
    aria-label={label}
    className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 active:scale-95 ${
      active
        ? 'bg-[var(--accent-muted)] border-[var(--accent)] text-[var(--accent)]'
        : 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--accent)]'
    }`}
  >
    {React.cloneElement(icon, { size: 18, strokeWidth: 2 })}
  </button>
);

// ── Timer Settings Sheet (just re-opens PomodoroTimer settings) ──────────
// We thread an open-settings signal through context, so the timer sheet
// can be opened from the top bar without prop drilling.

function MellowApp() {
  const { currentVisual, isMixerOpen, setIsMixerOpen } = useApp();
  const [activeTab, setActiveTab] = useState('focus');
  const [isModeOpen, setIsModeOpen] = useState(false);
  const [isVibeOpen, setIsVibeOpen] = useState(false);
  const [isTimerSettingsOpen, setIsTimerSettingsOpen] = useState(false);

  useTelegram();

  const isImmersive = !!currentVisual;

  return (
    <div className="relative flex flex-col min-h-screen text-[var(--text-primary)] select-none overflow-hidden">
      {/* Visual background — always here, opacity driven by state */}
      <VisualBackground />

      {/* ── Top Bar ─────────────────────────────────────────────────── */}
      <header className="relative z-40 h-[64px] shrink-0 flex items-center justify-between px-5">
        {/* Wordmark */}
        <h1 className="text-[26px] text-[var(--accent)] font-display italic leading-none">
          Mellow
        </h1>

        {/* 4 Icons */}
        <div className="flex items-center gap-2">
          <TopIcon
            icon={<ImageIcon />}
            active={isImmersive}
            onClick={() => setIsVibeOpen(true)}
            aria-label="Visual Vibe"
          />
          <TopIcon
            icon={<Settings2 />}
            active={isMixerOpen}
            onClick={() => setIsMixerOpen(true)}
            aria-label="Sound Settings"
          />
          <TopIcon
            icon={<Monitor />}
            onClick={() => setIsModeOpen(true)}
            aria-label="Select Mode"
          />
          <TopIcon
            icon={<Timer />}
            active={isTimerSettingsOpen}
            onClick={() => setIsTimerSettingsOpen((v) => !v)}
            aria-label="Timer Settings"
          />
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      {/* 
        In immersive mode the content scrolls out of view via CSS only
        so PomodoroTimer (and its timer interval) is NEVER unmounted.
      */}
      <main
        className={`relative z-10 flex-1 overflow-y-auto scrollbar-hide transition-opacity duration-700 ${
          isImmersive ? 'opacity-0 pointer-events-none pb-0' : 'opacity-100 pb-[180px]'
        }`}
      >
        <div className="px-5 pt-4">
          {activeTab === 'focus' ? (
            <PomodoroTimer
              externalSettingsOpen={isTimerSettingsOpen}
              onSettingsClose={() => setIsTimerSettingsOpen(false)}
            />
          ) : (
            <RoomsPage />
          )}
        </div>
      </main>

      {/* PomodoroTimer rendered in immersive mode as PIP — driven by isTimerMinimized inside the component */}
      {isImmersive && (
        <div className="relative z-30">
          <PomodoroTimer
            externalSettingsOpen={false}
            onSettingsClose={() => {}}
          />
        </div>
      )}

      {/* ── Footer — AudioPanel + Nav (always mounted, only hidden in immersive) ── */}
      <footer
        className={`fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-glass)] backdrop-blur-xl border-t border-[var(--border)] transition-all duration-500 ${
          isImmersive ? 'translate-y-full' : 'translate-y-0'
        }`}
      >
        <AudioPanel />
        <nav className="h-[60px] flex items-center justify-around px-10 pb-[env(safe-area-inset-bottom,0px)]">
          <NavButton
            active={activeTab === 'focus'}
            icon={<Timer />}
            label="Focus"
            onClick={() => setActiveTab('focus')}
          />
          <NavButton
            active={activeTab === 'rooms'}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
            label="Rooms"
            onClick={() => setActiveTab('rooms')}
          />
        </nav>
      </footer>

      {/* ── Sheets ──────────────────────────────────────────────────── */}
      <VisualSelector isOpen={isVibeOpen} onClose={() => setIsVibeOpen(false)} />
      <ModeSelector isOpen={isModeOpen} onClose={() => setIsModeOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MellowApp />
    </AppProvider>
  );
}
