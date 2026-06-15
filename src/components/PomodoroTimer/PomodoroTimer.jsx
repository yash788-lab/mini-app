import { useEffect, useMemo, useState, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import BottomSheet from '../UI/BottomSheet';
import { useApp } from '../AudioPlayer/AppContext';

const DEFAULT_SETTINGS = {
  totalMinutes: 120,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakEvery: 4,
};

export default function PomodoroTimer({ externalSettingsOpen = false, onSettingsClose = () => {} }) {
  const { currentVisual, isTimerMinimized, setIsTimerMinimized } = useApp();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [draftSettings, setDraftSettings] = useState(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_SETTINGS.focusMinutes * 60);
  const timerRef = useRef(null);

  // Open settings from external trigger (top bar Timer icon)
  useEffect(() => {
    if (externalSettingsOpen) setShowSettings(true);
  }, [externalSettingsOpen]);

  // Close external settings
  const handleSettingsClose = () => {
    setShowSettings(false);
    onSettingsClose();
  };

  // Sync with visual immersive state
  useEffect(() => {
    setIsTimerMinimized(!!currentVisual);
  }, [currentVisual, setIsTimerMinimized]);

  const sequence = useMemo(() => buildSequence(settings), [settings]);
  const currentPhase = sequence[currentStep] ?? sequence[0];

  const phaseDuration = Math.max(currentPhase?.duration ?? 1, 1);
  const progressPercent = (phaseDuration - timeLeft) / phaseDuration;

  // Ring geometry — r=110 to fit in smaller container
  const R = 110;
  const SIZE = 260;
  const circumference = 2 * Math.PI * R;
  const strokeDashoffset = circumference * (1 - progressPercent);

  // Reset on settings change
  useEffect(() => {
    setCurrentStep(0);
    setTimeLeft(sequence[0]?.duration ?? settings.focusMinutes * 60);
    setIsPaused(true);
    setIsComplete(false);
  }, [sequence, settings.focusMinutes]);

  // Clean interval approach
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (isPaused || isComplete) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isPaused, isComplete]);

  // Phase transition when timeLeft hits 0
  useEffect(() => {
    if (timeLeft === 0 && !isComplete && !isPaused) {
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
      setCurrentStep((prev) => {
        const next = prev + 1;
        if (next >= sequence.length) {
          setIsComplete(true);
          setIsPaused(true);
          return prev;
        }
        return next;
      });
    }
  }, [timeLeft, isComplete, isPaused, sequence.length]);

  // Reset timeLeft when step changes (after phase transition)
  useEffect(() => {
    if (currentPhase && !isComplete && timeLeft === 0 && !isPaused) {
      setTimeLeft(currentPhase.duration);
    }
  }, [currentStep]);

  const toggleTimer = (e) => {
    e?.stopPropagation();
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
    if (isComplete) { resetTimer(); return; }
    setIsPaused((p) => !p);
  };

  const resetTimer = () => {
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('medium');
    setCurrentStep(0);
    setTimeLeft(sequence[0]?.duration ?? settings.focusMinutes * 60);
    setIsPaused(true);
    setIsComplete(false);
  };

  const applySettings = () => {
    const n = normalizeSettings(draftSettings);
    setSettings(n);
    setDraftSettings(n);
    handleSettingsClose();
  };

  const handleRestore = (e) => {
    e?.stopPropagation();
    setIsTimerMinimized(false);
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('medium');
  };

  return (
    <div
      className={`flex flex-col items-center transition-all duration-700 ease-out ${
        isTimerMinimized
          ? 'fixed bottom-[148px] right-4 z-50 scale-[0.28] origin-bottom-right pointer-events-auto'
          : 'relative'
      }`}
    >

      {/* Ring + Clock — tapping restores when minimized, toggles timer when normal */}
      <div
        className="relative flex items-center justify-center cursor-pointer active:scale-[0.97] transition-transform"
        style={{ width: SIZE, height: SIZE }}
        onClick={(e) => isTimerMinimized ? handleRestore(e) : toggleTimer(e)}
      >
        <svg
          width={SIZE}
          height={SIZE}
          className="-rotate-90 absolute inset-0"
          style={{ overflow: 'visible' }}
        >
          {/* Track */}
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke="var(--border)" strokeWidth="2" fill="transparent" />
          {/* Progress */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            stroke="var(--accent)"
            strokeWidth="5"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.3s ease-out' }}
          />
        </svg>

        {/* Text content */}
        <div className="z-10 flex flex-col items-center gap-1 pointer-events-none">
          <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[var(--text-muted)]">
            {isComplete ? 'Done' : currentPhase?.type === 'focus' ? 'Focus' : 'Break'}
          </span>
          <span className="text-[62px] font-semibold tabular-nums leading-none tracking-tight">
            {formatClock(timeLeft)}
          </span>
          {/* Session dots */}
          {!isTimerMinimized && (
            <div className="flex gap-1.5 mt-3">
              {sequence.map((step, idx) => {
                if (step.type !== 'focus') return null;
                const done = idx < currentStep || isComplete;
                return (
                  <div
                    key={step.id}
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${done ? 'bg-[var(--accent)] scale-110 shadow-[0_0_8px_var(--accent-glow)]' : 'bg-[var(--border-strong)]'}`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      {!isTimerMinimized && (
        <div className="flex flex-col items-center gap-5 mt-12 w-full max-w-[260px]">
          <button
            onClick={toggleTimer}
            className="btn-primary w-full py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl text-base font-bold"
          >
            {isPaused
              ? <><Play size={20} fill="currentColor" className="ml-1" /> {isComplete ? 'Restart' : 'Start Session'}</>
              : <><Pause size={20} fill="currentColor" /> Pause Session</>}
          </button>
          {(!isPaused || isComplete || currentStep > 0) && (
            <button
              onClick={resetTimer}
              className="text-[10px] uppercase tracking-widest font-bold text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors flex items-center gap-2"
            >
              <RotateCcw size={11} /> Reset Session
            </button>
          )}
        </div>
      )}

      {/* Settings Sheet */}
      <BottomSheet
        isOpen={showSettings}
        onClose={handleSettingsClose}
        title="Session Engine"
      >
        <div className="flex flex-col gap-5 pt-2 pb-10">
          <SettingField label="Daily Target" value={draftSettings.totalMinutes} unit="min" onChange={(v) => setDraftSettings({ ...draftSettings, totalMinutes: v })} />
          <SettingField label="Focus Burst" value={draftSettings.focusMinutes} unit="min" onChange={(v) => setDraftSettings({ ...draftSettings, focusMinutes: v })} />
          <div className="grid grid-cols-2 gap-4">
            <SettingField label="Short Break" value={draftSettings.shortBreakMinutes} unit="min" onChange={(v) => setDraftSettings({ ...draftSettings, shortBreakMinutes: v })} />
            <SettingField label="Long Break" value={draftSettings.longBreakMinutes} unit="min" onChange={(v) => setDraftSettings({ ...draftSettings, longBreakMinutes: v })} />
          </div>
          <button onClick={applySettings} className="btn-primary w-full py-4 mt-2">
            Update Engine
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}

function SettingField({ label, value, unit, onChange }) {
  return (
    <div className="flex items-center justify-between p-4 bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl">
      <span className="text-sm font-bold text-[var(--text-secondary)]">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-14 bg-transparent text-right font-bold text-[var(--accent)] focus:outline-none text-sm"
        />
        <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-widest font-black">{unit}</span>
      </div>
    </div>
  );
}

function buildSequence(settings) {
  const seq = [];
  let remaining = settings.totalMinutes;
  let count = 0;
  while (remaining > 0) {
    const mins = Math.min(settings.focusMinutes, remaining);
    count++;
    seq.push({ id: `focus-${count}`, type: 'focus', duration: mins * 60 });
    remaining -= mins;
    if (remaining <= 0) break;
    const long = count % settings.longBreakEvery === 0;
    seq.push({
      id: `break-${count}`,
      type: long ? 'longBreak' : 'shortBreak',
      duration: (long ? settings.longBreakMinutes : settings.shortBreakMinutes) * 60,
    });
  }
  return seq;
}

function normalizeSettings(s) {
  return {
    totalMinutes: clamp(s.totalMinutes, 15, 480),
    focusMinutes: clamp(s.focusMinutes, 5, 120),
    shortBreakMinutes: clamp(s.shortBreakMinutes, 1, 45),
    longBreakMinutes: clamp(s.longBreakMinutes, 5, 60),
    longBreakEvery: clamp(s.longBreakEvery, 2, 8),
  };
}

function clamp(v, min, max) {
  return Math.min(Math.max(Number(v) || min, min), max);
}

function formatClock(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const p = (n) => n.toString().padStart(2, '0');
  return h > 0 ? `${p(h)}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}
