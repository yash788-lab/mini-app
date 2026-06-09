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
import { X } from 'lucide-react';
import { getRoomByCode } from '../../lib/roomsApi';

export function JoinRoomModal({ onJoin, onClose }) {
  const [code,    setCode]    = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const inputRef = useRef(null);

  // Auto-focus the input when the modal opens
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
      onJoin(room);
    } catch {
      setError('Room not found. Double-check the code.');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleJoin();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-xs rounded-2xl bg-neutral-900 border border-white/10 p-5 flex flex-col gap-4 shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Join with code</h2>
          <button
            onClick={onClose}
            className="opacity-40 hover:opacity-80 transition-opacity p-1 -m-1"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-xs opacity-50">
          Ask your friend for their room's 6-character code.
        </p>

        {/* Code input — large monospace for legibility */}
        <input
          ref={inputRef}
          type="text"
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={6}
          placeholder="ABC123"
          value={code}
          onChange={(e) => {
            setError(null);
            setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
          }}
          onKeyDown={handleKeyDown}
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5
            text-center text-2xl font-mono font-bold tracking-[0.35em] uppercase
            outline-none focus:border-white/30 transition-colors placeholder:opacity-20
            placeholder:tracking-normal placeholder:text-lg"
        />

        {/* Character pip indicators */}
        <div className="flex justify-center gap-1.5 -mt-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i < code.length ? 'bg-green-400' : 'bg-white/15'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs text-red-400 text-center -mt-1">{error}</p>
        )}

        <button
          onClick={handleJoin}
          disabled={loading || code.length !== 6}
          className="w-full py-3 rounded-xl bg-green-500/20 border border-green-500/25 text-green-300
            font-semibold text-sm hover:bg-green-500/30 transition-colors
            disabled:opacity-40 disabled:pointer-events-none"
        >
          {loading ? 'Looking up...' : 'Join room'}
        </button>
      </div>
    </div>
  );
}
