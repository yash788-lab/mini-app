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
import { Lock, Globe } from 'lucide-react';
import { createRoom } from '../../lib/roomsApi';
import BottomSheet from '../UI/BottomSheet';

export function CreateRoomModal({ user, onCreated, onClose }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [maxMem, setMaxMem] = useState(8);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
      }
      onCreated(room);
    } catch (err) {
      setError(err.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <BottomSheet isOpen={true} onClose={onClose} title="Create Room">
      <div className="flex flex-col gap-6 pt-2">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold">Name</span>
            <input
              type="text"
              placeholder="Deep Focus Session"
              className="w-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl px-4 py-3 text-[15px] focus:outline-none focus:border-[var(--accent)] transition-colors"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              autoFocus
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold">Topic</span>
            <input
              type="text"
              placeholder="Lofi beats &  prep 🎧"
              className="w-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl px-4 py-3 text-[15px] focus:outline-none focus:border-[var(--accent)] transition-colors"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              maxLength={80}
            />
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold">Visibility</span>
          <div className="flex bg-[var(--bg-surface)] p-1 rounded-full border border-[var(--border)]">
            <button
              onClick={() => setIsPublic(false)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-xs font-semibold transition-all ${!isPublic ? 'bg-[var(--accent)] text-[var(--bg-base)] shadow-sm' : 'text-[var(--text-secondary)]'
                }`}
            >
              <Lock size={12} strokeWidth={2} /> Private
            </button>
            <button
              onClick={() => setIsPublic(true)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-xs font-semibold transition-all ${isPublic ? 'bg-[var(--accent)] text-[var(--bg-base)] shadow-sm' : 'text-[var(--text-secondary)]'
                }`}
            >
              <Globe size={12} strokeWidth={2} /> Public
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl">
          <span className="text-[var(--text-sm)] font-medium text-[var(--text-secondary)]">Max Members</span>
          <select
            value={maxMem}
            onChange={(e) => setMaxMem(Number(e.target.value))}
            className="bg-transparent text-[var(--text-md)] font-semibold text-[var(--accent)] focus:outline-none"
          >
            {[2, 4, 8, 16].map((n) => (
              <option key={n} value={n}>{n} people</option>
            ))}
          </select>
        </div>

        {error && (
          <p className="text-xs text-red-400 text-center animate-in fade-in slide-in-from-top-1">{error}</p>
        )}

        <button
          onClick={handleCreate}
          disabled={loading || !name.trim()}
          className="btn-primary w-full py-4 mt-2"
        >
          {loading ? 'Designing...' : 'Launch Room'}
        </button>
      </div>
    </BottomSheet>
  );
}
