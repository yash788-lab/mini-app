import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Wind, ChevronRight } from 'lucide-react';
import BottomSheet from '../UI/BottomSheet';
import AmbientPlayer from './AmbientPlayer';
import { STATIONS } from './audioConfig';
import { useApp } from './AppContext';

const AudioPanel = () => {
  const {
    isMixerOpen,
    setIsMixerOpen,
    selectedStation,
    isMusicPlaying,
    musicVolume,
    toggleMusic,
    selectStation,
    setMusicVolume,
    ambientTracks,
    toggleAmbient,
    setAmbientVolume,
    masterAmbientVolume,
    setMasterAmbientVolume,
  } = useApp();

  const iframeRef = useRef(null);
  const widgetRef = useRef(null);
  const [isWidgetReady, setIsWidgetReady] = useState(false);
  const lastStationId = useRef(null);
  const [stationsCollapsed, setStationsCollapsed] = useState(false);

  // ── SoundCloud widget lifecycle ──────────────────────
  useEffect(() => {
    if (selectedStation?.id !== lastStationId.current) {
      setIsWidgetReady(false);
      widgetRef.current = null;
      lastStationId.current = selectedStation?.id;
    }
  }, [selectedStation?.id]);

  const onIframeLoad = () => {
    if (!window.SC || !iframeRef.current) return;
    const widget = window.SC.Widget(iframeRef.current);
    widgetRef.current = widget;
    widget.bind(window.SC.Widget.Events.READY, () => {
      setIsWidgetReady(true);
      if (isMusicPlaying) widget.play();
      widget.setVolume(musicVolume);
    });
  };

  useEffect(() => {
    if (!widgetRef.current || !isWidgetReady) return;
    isMusicPlaying ? widgetRef.current.play() : widgetRef.current.pause();
  }, [isMusicPlaying, isWidgetReady]);

  useEffect(() => {
    if (!widgetRef.current || !isWidgetReady) return;
    widgetRef.current.setVolume(musicVolume);
  }, [musicVolume, isWidgetReady]);

  const handleStationSelect = (station) => {
    selectStation(station); // passes full object; context auto-sets isMusicPlaying=true
    setStationsCollapsed(false);
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    toggleMusic();
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
  };

  const isActive = !!selectedStation;

  return (
    <>
      {/* ── Station Player ─────────────────────────────────────────── */}
      <div className="border-b border-[var(--border)]">

        {/* IDLE — no station selected: 3 equal text cards */}
        {!isActive && (
          <div className="flex items-stretch divide-x divide-[var(--border)] h-[64px]">
            {STATIONS.map((station) => (
              <button
                key={station.id}
                onClick={() => handleStationSelect(station)}
                className="flex-1 flex flex-col items-center justify-center gap-0.5 px-3 hover:bg-white/5 transition-colors group"
              >
                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--text-secondary)] group-hover:text-[var(--accent)] transition-colors leading-tight text-center">
                  {station.shortLabel}
                </span>
                <span className="text-[9px] text-[var(--text-muted)] truncate w-full text-center opacity-60">
                  {station.description}
                </span>
              </button>
            ))}
            {/* Play hint on the far right */}
            <div className="flex items-center px-3 text-[var(--text-muted)] shrink-0">
              <Play size={16} strokeWidth={2} className="opacity-40" />
            </div>
          </div>
        )}

        {/* ACTIVE — station selected */}
        {isActive && (
          <div className="h-[64px] flex items-center px-4 gap-3">
            {/* Station selector (collapsed pills or expanded text tabs) */}
            {stationsCollapsed ? (
              <div className="flex items-center gap-1.5 shrink-0">
                {STATIONS.map((station) => (
                  <button
                    key={station.id}
                    onClick={() => handleStationSelect(station)}
                    className={`px-2.5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${
                      selectedStation?.id === station.id
                        ? 'bg-[var(--accent)] text-[var(--bg-base)]'
                        : 'bg-white/5 text-[var(--text-muted)] hover:bg-white/10'
                    }`}
                  >
                    {station.shortLabel}
                  </button>
                ))}
                <button
                  onClick={() => setStationsCollapsed(false)}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <ChevronRight size={13} strokeWidth={3} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                {STATIONS.map((station) => (
                  <button
                    key={station.id}
                    onClick={() => handleStationSelect(station)}
                    className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border ${
                      selectedStation?.id === station.id
                        ? 'bg-[var(--accent)] text-[var(--bg-base)] border-transparent'
                        : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)]'
                    }`}
                  >
                    {station.shortLabel}
                  </button>
                ))}
                <button
                  onClick={() => setStationsCollapsed(true)}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors rotate-180"
                >
                  <ChevronRight size={13} strokeWidth={3} />
                </button>
              </div>
            )}

            {/* Active station name */}
            <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
              <span className="text-[13px] font-bold text-[var(--text-primary)] truncate leading-tight">
                {selectedStation?.label}
              </span>
              <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-[0.2em] font-black opacity-60">
                {isMusicPlaying ? 'Now Playing' : 'Paused'}
              </span>
            </div>

            {/* Play/Pause */}
            <button
              onClick={handleToggle}
              className="shrink-0 w-10 h-10 rounded-full bg-[var(--accent)] flex items-center justify-center text-[var(--bg-base)] shadow-lg shadow-[var(--accent-glow)] active:scale-95 hover:scale-105 transition-transform"
            >
              {isMusicPlaying
                ? <Pause size={17} fill="currentColor" strokeWidth={2.5} />
                : <Play size={17} fill="currentColor" strokeWidth={2.5} className="ml-0.5" />}
            </button>
          </div>
        )}
      </div>

      {/* ── Mixer Bottom Sheet ──────────────────────────────────────── */}
      <BottomSheet
        isOpen={isMixerOpen}
        onClose={() => setIsMixerOpen(false)}
        title="Atmosphere"
      >
        <div className="flex flex-col gap-8 pt-2 pb-10">
          {/* Music volume */}
          <div className="flex flex-col gap-3">
            <div className="flex justify-between text-[10px] uppercase tracking-widest font-black text-[var(--text-muted)]">
              <span>Music Volume</span>
              <span className="text-[var(--accent)]">{musicVolume}%</span>
            </div>
            <input
              type="range" min="0" max="100" value={musicVolume}
              onChange={(e) => setMusicVolume(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none accent-[var(--accent)] bg-[var(--border)] cursor-pointer"
            />
          </div>

          <div className="h-px bg-[var(--border)] opacity-40" />

          <AmbientPlayer
            ambientTracks={ambientTracks}
            toggleAmbient={toggleAmbient}
            setAmbientVolume={setAmbientVolume}
            masterAmbientVolume={masterAmbientVolume}
            setMasterAmbientVolume={setMasterAmbientVolume}
          />

          {/* Cookie Notice */}
          <p className="text-[10px] text-center text-[var(--text-muted)] opacity-50 leading-relaxed pt-1">
            The music player uses cookies in accordance with our Cookies policy.{' '}
            <a
              href="https://soundcloud.com/pages/cookies"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--accent)] transition-colors"
            >
              SoundCloud Policy
            </a>
          </p>
        </div>
      </BottomSheet>

      {/* ── Hidden SoundCloud iframe — ALWAYS mounted ───────────────── */}
      <div
        aria-hidden="true"
        style={{ position: 'fixed', bottom: -300, right: -300, width: 1, height: 1, overflow: 'hidden', pointerEvents: 'none', opacity: 0 }}
      >
        {selectedStation && (
          <iframe
            key={selectedStation.id}
            ref={iframeRef}
            src={selectedStation.soundcloudUrl}
            onLoad={onIframeLoad}
            allow="autoplay; encrypted-media"
            title="SC Player"
            style={{ width: 1, height: 1 }}
            frameBorder="0"
          />
        )}
      </div>
    </>
  );
};

export default AudioPanel;
