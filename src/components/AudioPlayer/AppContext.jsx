import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Howl } from 'howler';
import { STATIONS, AMBIENT_TRACKS } from './audioConfig';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // --- Mode (Theme) State ---
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('mellow_mode');
    return saved || 'midnight';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-mode', mode);
    localStorage.setItem('mellow_mode', mode);
  }, [mode]);

  // --- Music Layer State ---
  const [selectedStation, setSelectedStation] = useState(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(50);

  // --- Ambient Layer State ---
  const [ambientStates, setAmbientStates] = useState(
    AMBIENT_TRACKS.reduce((acc, track) => ({
      ...acc,
      [track.id]: { active: false, volume: 50 }
    }), {})
  );
  const [masterAmbientVolume, setMasterAmbientVolume] = useState(50);
  
  const howlsRef = useRef({});

  // --- Visuals State ---
  const [currentVisual, setCurrentVisual] = useState(() => {
    return localStorage.getItem('mellow_current_visual') || null;
  });
  const [isTimerMinimized, setIsTimerMinimized] = useState(false);

  useEffect(() => {
    if (currentVisual) {
      localStorage.setItem('mellow_current_visual', currentVisual);
    } else {
      localStorage.removeItem('mellow_current_visual');
    }
  }, [currentVisual]);

  // --- Music Actions ---
  const selectStation = (stationOrId) => {
    // Accept either a station object or an id string
    const station = typeof stationOrId === 'string'
      ? STATIONS.find(s => s.id === stationOrId)
      : stationOrId;
    if (!station) return;
    setSelectedStation(station);
    setIsMusicPlaying(true);
  };

  const toggleMusic = () => {
    setIsMusicPlaying(prev => !prev);
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }
  };

  // --- Ambient Actions ---
  const toggleAmbient = (trackId) => {
    const track = AMBIENT_TRACKS.find(t => t.id === trackId);
    if (!track) return;

    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }

    setAmbientStates(prev => {
      const currentTrackState = prev[trackId] || { active: false, volume: 50 };
      const newState = !currentTrackState.active;
      
      if (newState && !howlsRef.current[trackId]) {
        howlsRef.current[trackId] = new Howl({
          src: [track.file],
          loop: true,
          volume: (currentTrackState.volume / 100) * (masterAmbientVolume / 100) * (track.defaultVolume || 1),
          html5: false,
        });
      }

      if (newState) {
        howlsRef.current[trackId]?.play();
      } else {
        howlsRef.current[trackId]?.pause();
      }

      return {
        ...prev,
        [trackId]: { ...currentTrackState, active: newState }
      };
    });
  };

  const setAmbientVolume = (trackId, volume) => {
    setAmbientStates(prev => ({
      ...prev,
      [trackId]: { ...(prev[trackId] || { active: false, volume: 50 }), volume }
    }));
  };

  useEffect(() => {
    AMBIENT_TRACKS.forEach(track => {
      const howl = howlsRef.current[track.id];
      const state = ambientStates[track.id];
      if (howl && state) {
        const targetVolume = (state.volume / 100) * (masterAmbientVolume / 100) * (track.defaultVolume || 1);
        howl.volume(targetVolume);
      }
    });
  }, [ambientStates, masterAmbientVolume]);

  const [isMixerOpen, setIsMixerOpen] = useState(false);

  const value = {
    mode,
    setMode,
    selectedStation,
    isMusicPlaying,
    musicVolume,
    selectStation,
    toggleMusic,
    setMusicVolume,
    ambientTracks: AMBIENT_TRACKS.map(track => ({
      ...track,
      active: ambientStates[track.id].active,
      volume: ambientStates[track.id].volume,
    })),
    toggleAmbient,
    setAmbientVolume,
    masterAmbientVolume,
    setMasterAmbientVolume,
    currentVisual,
    setCurrentVisual,
    isTimerMinimized,
    setIsTimerMinimized,
    isMixerOpen,
    setIsMixerOpen,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
