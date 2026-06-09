import { Copy, LogOut, Wifi, WifiOff } from 'lucide-react';
import { useRoom } from '../../hooks/useRoom';
import { showAlert } from '../../lib/telegram';
import PomodoroTimer from '../PomodoroTimer/PomodoroTimer';
import Timer from '../Timer/Timer';
import { MemberList } from './MemberList';

export function RoomView({ roomId, user, onLeave }) {
  const { room, members, loading, error } = useRoom(roomId, user);

  function copyJoinCode() {
    if (!room?.join_code) return;

    navigator.clipboard
      .writeText(room.join_code)
      .then(() => showAlert('Join code copied.'))
      .catch(() => showAlert(room.join_code));
  }

  if (loading) return <RoomConnecting />;
  if (error) return <RoomError message={error} onLeave={onLeave} />;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold leading-tight">{room?.name}</h2>
          {room?.description && (
            <p className="mt-0.5 truncate text-[11px] opacity-40">{room.description}</p>
          )}
        </div>

        <div className="flex flex-shrink-0 items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] text-green-400 opacity-70">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
            live
          </span>

          {room?.join_code && (
            <button
              onClick={copyJoinCode}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs font-bold transition-all hover:bg-white/10 active:scale-95"
              title="Copy join code"
            >
              {room.join_code}
              <Copy size={9} />
            </button>
          )}

          <button
            onClick={onLeave}
            className="rounded-lg p-2 text-red-400/70 transition-colors hover:bg-red-500/15 hover:text-red-400"
            title="Leave room"
          >
            <LogOut size={15} />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="flex-shrink-0 overflow-y-auto border-r border-white/8">
          <MemberList
            members={members}
            maxMembers={room?.max_members ?? 8}
            currentUserId={String(user?.id)}
          />
        </div>

        <main className="flex-1 overflow-y-auto p-4">
          <div className="grid gap-4 xl:grid-cols-2">
            <PomodoroTimer />
            <Timer />
          </div>
        </main>
      </div>
    </div>
  );
}

function RoomConnecting() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 opacity-50">
      <Wifi size={22} strokeWidth={1.5} className="animate-pulse" />
      <p className="text-xs">Connecting to room...</p>
    </div>
  );
}

function RoomError({ message, onLeave }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <WifiOff size={26} className="text-red-400" />
      <p className="text-sm font-semibold">Couldn't join room</p>
      <p className="max-w-xs text-xs opacity-50">{message}</p>
      <button
        onClick={onLeave}
        className="mt-1 rounded-xl bg-white/8 px-5 py-2.5 text-sm transition-colors hover:bg-white/12"
      >
        Back to lobby
      </button>
    </div>
  );
}
