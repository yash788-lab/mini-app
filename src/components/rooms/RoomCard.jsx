/**
 * src/components/rooms/RoomCard.jsx
 * -----------------------------------
 * One card in the lobby grid. Shows the room's name, description,
 * occupancy (online / max), visibility badge, and a hover affordance.
 *
 * Props:
 *   room   — Room object from roomsApi
 *   onJoin — (room) => void
 */

import { Users, Lock } from 'lucide-react';

export function RoomCard({ room, onJoin }) {
  const {
    name,
    description,
    online_count = 0,
    max_members  = 8,
    is_public,
  } = room;

  const isFull = online_count >= max_members;

  return (
    <button
      onClick={() => !isFull && onJoin(room)}
      className={`relative flex flex-col text-left gap-3 p-4 rounded-lg border transition-all duration-300 w-full active:scale-[0.97] ${
        isFull ? 'opacity-50 grayscale cursor-not-allowed' : 'cursor-pointer hover:border-[var(--border-strong)]'
      } bg-[var(--bg-surface)] border-[var(--border)]`}
      style={{ borderRadius: '16px' }}
    >
      <div className="flex items-center justify-between w-full">
        {!is_public && <Lock size={14} className="text-[var(--text-muted)]" />}
        <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight ${
          isFull ? 'bg-red-500/10 text-red-400/80' : 'bg-[var(--accent-muted)] text-[var(--accent)]'
        }`}>
          {online_count}/{max_members}
        </div>
      </div>

      <div className="flex flex-col gap-1 min-w-0">
        <h3 className="text-[var(--text-md)] font-medium text-[var(--text-primary)] truncate leading-none">
          {name}
        </h3>
        {description && (
          <p className="text-[var(--text-xs)] text-[var(--text-muted)] truncate">
            {description}
          </p>
        )}
      </div>

      <div className="mt-2 flex items-center gap-1.5">
        <div className="flex -space-x-2">
          {Array.from({ length: Math.min(online_count, 3) }).map((_, i) => (
            <div key={i} className="w-5 h-5 rounded-full bg-[var(--bg-elevated)] border border-[var(--bg-surface)]" />
          ))}
          {online_count > 3 && (
            <div className="w-5 h-5 rounded-full bg-[var(--bg-elevated)] border border-[var(--bg-surface)] flex items-center justify-center text-[8px] text-[var(--text-muted)]">
              +{online_count - 3}
            </div>
          )}
        </div>
        <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-bold">
          {online_count === 0 ? 'Quiet' : 'Live'}
        </span>
      </div>
    </button>
  );
}
