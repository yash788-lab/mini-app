/**
 * src/components/rooms/JoinRoomModal.jsx
 * ----------------------------------------
 * Modal sheet for joining a private room via its 6-char join code.
 * On success calls onJoin(room).
 *
 * Props:
 *   onJoin  — (room: Room) => void
 *   onClose — () => void
 */

import { useState, useRef, useEffect } from 'react';
import { getRoomByCode } from '../../lib/roomsApi';
import BottomSheet from '../UI/BottomSheet';

export function JoinRoomModal({ onJoin, onClose }) {
  const [code,    setCode]    = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  async function handleJoin() {
    const cleaned = code.trim().toUpperCase();
    if (cleaned.length !== 6) {
      setError('Codes are exactly 6 characters');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const room = await getRoomByCode(cleaned);
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
      }
      onJoin(room);
    } catch {
      setError('Room not found. Double-check the code.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <BottomSheet isOpen={true} onClose={onClose} title="Join Room">
      <div className="flex flex-col gap-6 pt-2">
        <p className="text-[var(--text-sm)] text-[var(--text-secondary)]">
          Enter the 6-character code provided by your friend to jump into their session.
        </p>

        <div className="flex flex-col gap-4">
          <input
            ref={inputRef}
            type="text"
            maxLength={6}
            placeholder="ABC123"
            value={code}
            onChange={(e) => {
              setError(null);
              setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
            }}
            className="w-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl px-4 py-5
              text-center text-3xl font-mono font-bold tracking-[0.25em] uppercase
              text-[var(--accent)] outline-none focus:border-[var(--accent)] transition-colors 
              placeholder:opacity-20 placeholder:tracking-normal placeholder:text-lg"
          />

          <div className="flex justify-center gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i < code.length ? 'bg-[var(--accent)] scale-110' : 'bg-[var(--border-strong)]'
                }`}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-400 text-center animate-in fade-in slide-in-from-top-1">{error}</p>
        )}

        <button
          onClick={handleJoin}
          disabled={loading || code.length !== 6}
          className="btn-primary w-full py-4 mt-2"
        >
          {loading ? 'Finding Room...' : 'Join Session'}
        </button>
      </div>
    </BottomSheet>
  );
}
