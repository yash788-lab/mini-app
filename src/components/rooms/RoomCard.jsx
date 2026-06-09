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

import { Users } from 'lucide-react';

/** Badge colour shifts from green → yellow → red as the room fills up */
function occupancyColour(online, max) {
  const ratio = max > 0 ? online / max : 0;
  if (ratio >= 1)   return 'text-red-400';
  if (ratio >= 0.75) return 'text-yellow-400';
  return 'text-green-400';
}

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
    <article
      role="button"
      tabIndex={isFull ? -1 : 0}
      aria-label={`${name} – ${online_count} of ${max_members} online`}
      onClick={() => !isFull && onJoin(room)}
      onKeyDown={(e) => e.key === 'Enter' && !isFull && onJoin(room)}
      className={[
        'group relative flex flex-col gap-2.5 p-4 rounded-2xl border',
        'transition-all duration-200 select-none',
        'bg-white/5 border-white/10',
        isFull
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer hover:bg-white/10 hover:border-white/20 hover:-translate-y-0.5 active:translate-y-0',
      ].join(' ')}
    >
      {/* Visibility pip */}
      <span
        className={`absolute top-3 right-3 w-1.5 h-1.5 rounded-full ${
          is_public ? 'bg-green-400' : 'bg-purple-400'
        }`}
        title={is_public ? 'Public' : 'Private'}
      />

      {/* Room name */}
      <h3 className="font-semibold text-sm leading-snug pr-4 line-clamp-1">
        {name}
      </h3>

      {/* Description */}
      {description ? (
        <p className="text-xs opacity-50 leading-snug line-clamp-2 flex-1">
          {description}
        </p>
      ) : (
        <div className="flex-1" />
      )}

      {/* Footer: visibility label + occupancy */}
      <div className="flex items-center justify-between mt-auto">
        <span className="text-[10px] uppercase tracking-wider opacity-30 font-medium">
          {is_public ? 'Public' : 'Private'}
        </span>

        <span
          className={`flex items-center gap-1 text-xs font-mono font-bold ${occupancyColour(online_count, max_members)}`}
        >
          <Users size={11} />
          {online_count}/{max_members}
        </span>
      </div>

      {/* "Join →" appears on hover when not full */}
      {!isFull && (
        <span className="absolute inset-x-0 bottom-0 text-center text-[10px] text-green-400 font-medium pb-1.5 opacity-0 group-hover:opacity-60 transition-opacity">
          join
        </span>
      )}

      {isFull && (
        <span className="absolute inset-x-0 bottom-0 text-center text-[10px] text-red-400 font-medium pb-1.5">
          Full
        </span>
      )}
    </article>
  );
}
