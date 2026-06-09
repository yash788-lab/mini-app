/**
 * src/components/rooms/CreateRoomModal.jsx
 * -----------------------------------------
 * Modal sheet for creating a new study room.
 * On success calls onCreated(room) with the new room object.
 *
 * Props:
 *   user      — Telegram user object
 *   onCreated — (room: Room) => void
 *   onClose   — () => void
 */

import { useState } from 'react';
import { X, Lock, Globe } from 'lucide-react';
import { createRoom } from '../../lib/roomsApi';

export function CreateRoomModal({ user, onCreated, onClose }) {
  const [name,     setName]     = useState('');
  const [desc,     setDesc]     = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [maxMem,   setMaxMem]   = useState(8);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  async function handleCreate() {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setLoading(true);
    setError(null);

    try {
      const room = await createRoom(
        { name: trimmedName, description: desc.trim(), isPublic, maxMembers: maxMem },
        user.id
      );
      onCreated(room);
    } catch (err) {
      setError(err.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Sheet */}
      <div className="w-full max-w-sm rounded-2xl bg-neutral-900 border border-white/10 p-5 flex flex-col gap-4 shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Create a room</h2>
          <button
            onClick={onClose}
            className="opacity-40 hover:opacity-80 transition-opacity p-1 -m-1"
          >
            <X size={18} />
          </button>
        </div>

        {/* Name */}
        <label className="flex flex-col gap-1.5">
          <span className="text-xs opacity-50 font-medium">Room name *</span>
          <input
            type="text"
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none
              focus:border-white/25 transition-colors placeholder:opacity-30"
            placeholder="Finals Grind 🔥"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoFocus
          />
        </label>

        {/* Description */}
        <label className="flex flex-col gap-1.5">
          <span className="text-xs opacity-50 font-medium">Description <span className="opacity-50">(optional)</span></span>
          <input
            type="text"
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none
              focus:border-white/25 transition-colors placeholder:opacity-30"
            placeholder="lo-fi beats only 🎧"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            maxLength={80}
          />
        </label>

        {/* Visibility toggle */}
        <div>
          <span className="text-xs opacity-50 font-medium block mb-2">Visibility</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setIsPublic(false)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm border transition-all
                ${!isPublic
                  ? 'border-white/30 bg-white/10 font-semibold'
                  : 'border-white/8 opacity-50 hover:opacity-75'}`}
            >
              <Lock size={13} /> Private
            </button>
            <button
              onClick={() => setIsPublic(true)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm border transition-all
                ${isPublic
                  ? 'border-white/30 bg-white/10 font-semibold'
                  : 'border-white/8 opacity-50 hover:opacity-75'}`}
            >
              <Globe size={13} /> Public
            </button>
          </div>
          {!isPublic && (
            <p className="text-[11px] opacity-40 mt-1.5 text-center">
              A join code will be generated for you to share.
            </p>
          )}
        </div>

        {/* Max members */}
        <label className="flex items-center justify-between">
          <span className="text-xs opacity-50 font-medium">Max members</span>
          <select
            value={maxMem}
            onChange={(e) => setMaxMem(Number(e.target.value))}
            className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-sm outline-none cursor-pointer"
          >
            {[2, 4, 6, 8, 10, 16].map((n) => (
              <option key={n} value={n}>{n} people</option>
            ))}
          </select>
        </label>

        {error && (
          <p className="text-xs text-red-400 text-center">{error}</p>
        )}

        {/* Submit */}
        <button
          onClick={handleCreate}
          disabled={loading || !name.trim()}
          className="w-full py-3 rounded-xl bg-green-500/20 border border-green-500/25 text-green-300
            font-semibold text-sm hover:bg-green-500/30 transition-colors
            disabled:opacity-40 disabled:pointer-events-none"
        >
          {loading ? 'Creating...' : 'Create room'}
        </button>
      </div>
    </div>
  );
}
