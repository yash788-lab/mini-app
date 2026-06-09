/**
 * src/components/rooms/MemberList.jsx
 * -------------------------------------
 * Vertical list of who is currently online in the room.
 * Sits in the left sidebar of RoomView.
 *
 * Props:
 *   members    — Presence[] from useRoom()
 *   maxMembers — number
 *   currentUserId — string  (highlights the "you" row)
 */

import { MemberAvatar } from './MemberAvatar';

export function MemberList({ members, maxMembers, currentUserId }) {
  return (
    <aside className="flex flex-col gap-0.5 p-3 w-44 min-w-[140px]">
      {/* Header */}
      <p className="text-[10px] font-semibold uppercase tracking-widest opacity-40 mb-2 px-1">
        Online - {members.length}/{maxMembers}
      </p>

      {members.length === 0 && (
        <p className="text-xs opacity-30 italic px-1">Just you so far...</p>
      )}

      {members.map((m) => {
        const isMe = String(m.user_id) === String(currentUserId);
        return (
          <div
            key={m.user_id}
            className={`flex items-center gap-2 px-1 py-1.5 rounded-lg transition-colors
              ${isMe ? 'bg-white/5' : 'hover:bg-white/5'}`}
          >
            <MemberAvatar user={m} size="xs" />
            <span className="text-xs truncate leading-none">
              {m.display_name ?? m.username ?? 'Anon'}
              {isMe && (
                <span className="ml-1 opacity-40 text-[9px]">(you)</span>
              )}
            </span>
          </div>
        );
      })}
    </aside>
  );
}
