/**
 * src/components/rooms/RoomLobby.jsx
 * ------------------------------------
 * The lobby screen: a grid of room cards that polls every 10 seconds.
 * Entry point into any room (public or private via join code).
 *
 * Codex integration note:
 *   onEnterRoom(room) fires when the user taps a card or joins by code.
 *   RoomsPage catches this and swaps to <RoomView>.
 *
 * Props:
 *   user         — Telegram user object from useTelegram()
 *   onEnterRoom  — (room: Room) => void
 */

import { useState } from 'react';
import { Plus, Hash, RefreshCw, WifiOff } from 'lucide-react';
import { useRooms } from '../../hooks/useRooms';
import { RoomCard } from './RoomCard';
import { CreateRoomModal } from './CreateRoomModal';
import { JoinRoomModal } from './JoinRoomModal';

export function RoomLobby({ user, onEnterRoom }) {
  const { rooms, loading, error, refetch } = useRooms();
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin,   setShowJoin]   = useState(false);

  function handleCreated(room) {
    setShowCreate(false);
    onEnterRoom(room);
  }

  function handleJoinByCode(room) {
    setShowJoin(false);
    onEnterRoom(room);
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Topbar ─────────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-white/8 flex-shrink-0">
        <div>
          <h1 className="font-bold text-base tracking-tight">Study Rooms</h1>
          <p className="text-[11px] opacity-35 mt-0.5">Pick a room - focus together</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Join by code */}
          <button
            onClick={() => setShowJoin(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium
              hover:bg-white/10 active:scale-95 transition-all"
          >
            <Hash size={11} strokeWidth={2.5} />
            Code
          </button>

          {/* Create room */}
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-500/15 border border-green-500/25 text-green-300 text-xs font-medium
              hover:bg-green-500/25 active:scale-95 transition-all"
          >
            <Plus size={11} strokeWidth={2.5} />
            New
          </button>
        </div>
      </header>

      {/* ── Room grid ──────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-4">

        {/* Skeleton while first load */}
        {loading && rooms.length === 0 && <LobbySkeletons />}

        {/* Error state */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-16 opacity-60">
            <WifiOff size={22} />
            <p className="text-sm">Couldn't load rooms</p>
            <button
              onClick={refetch}
              className="flex items-center gap-1 text-xs underline opacity-70 hover:opacity-100"
            >
              <RefreshCw size={11} />
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!error && !loading && rooms.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-16 opacity-40">
            <p className="text-sm">No rooms open right now</p>
            <p className="text-xs opacity-70">Create one to get the vibe going</p>
          </div>
        )}

        {/* The grid — 2 columns on mobile, same as Roblox lobby */}
        {rooms.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} onJoin={onEnterRoom} />
              ))}
            </div>

            <p className="text-[10px] opacity-20 text-center mt-5 font-mono">
              auto-refreshes every 10s
            </p>
          </>
        )}
      </div>

      {/* ── Modals ─────────────────────────────────────────────────────── */}
      {showCreate && (
        <CreateRoomModal
          user={user}
          onCreated={handleCreated}
          onClose={() => setShowCreate(false)}
        />
      )}
      {showJoin && (
        <JoinRoomModal
          onJoin={handleJoinByCode}
          onClose={() => setShowJoin(false)}
        />
      )}
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────────────────

function LobbySkeletons() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-28 rounded-2xl bg-white/5 border border-white/5 animate-pulse"
          style={{ animationDelay: `${i * 80}ms` }}
        />
      ))}
    </div>
  );
}
