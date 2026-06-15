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
    <div className="flex flex-col gap-6">
      {/* Actions Row */}
      <div className="flex gap-2 shrink-0">
        <button
          onClick={() => setShowCreate(true)}
          className="btn-primary flex-1 py-3.5 gap-2"
        >
          <Plus size={18} strokeWidth={2} />
          <span>New Room</span>
        </button>
        
        <button
          onClick={() => setShowJoin(true)}
          className="btn-secondary px-6 shrink-0"
        >
          <Hash size={18} />
        </button>
      </div>

      {/* Grid Header */}
      <div className="flex flex-col gap-1">
        <span className="text-[var(--text-md)] font-bold text-[var(--text-secondary)] uppercase tracking-caps">Active Sessions</span>
        <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-medium">Focus with others around the world</span>
      </div>

      {/* Room grid */}
      <div className="flex-1">
        {loading && rooms.length === 0 && (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-square rounded-2xl skeleton" />
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center justify-center gap-4 py-16 opacity-60">
            <WifiOff size={32} strokeWidth={1.2} />
            <div className="text-center">
              <p className="text-[var(--text-base)]">Couldn't reach the lobby</p>
              <button 
                onClick={refetch}
                className="text-[var(--accent)] text-xs mt-2 underline"
              >
                Retry connection
              </button>
            </div>
          </div>
        )}

        {!error && !loading && rooms.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-20 bg-[var(--bg-surface)] border border-[var(--border)] rounded-[24px]">
            <p className="text-[var(--text-sm)] text-[var(--text-secondary)]">The lobby is quiet right now</p>
            <button onClick={() => setShowCreate(true)} className="text-[var(--accent)] text-xs font-bold uppercase tracking-widest">
              Start first session
            </button>
          </div>
        )}

        {rooms.length > 0 && (
          <div className="grid grid-cols-2 gap-3 pb-8">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} onJoin={onEnterRoom} />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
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
