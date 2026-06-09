/**
 * src/components/rooms/RoomsPage.jsx
 * ------------------------------------
 * Top-level entry for the Study Rooms feature.
 * Owns the lobby ↔ room navigation state.
 * No router dependency — pure useState.
 *
 * Usage (drop into your existing tab / nav system):
 *
 *   import { RoomsPage } from './components/rooms';
 *
 *   // Inside your layout:
 *   {activeTab === 'rooms' && <RoomsPage />}
 */

import { useEffect, useState } from 'react';
import { useTelegram } from '../../hooks/useTelegram';
import { initDataUnsafe } from '../../lib/telegram';
import { RoomLobby } from './RoomLobby';
import { RoomView } from './RoomView';

export function RoomsPage() {
  const { user } = useTelegram();
  const [activeRoom, setActiveRoom] = useState(null);

  useEffect(() => {
    const param = initDataUnsafe?.start_param;
    if (param?.startsWith('room_')) {
      setActiveRoom({ id: param.replace('room_', '') });
    }
  }, []);

  // Enter a room (from lobby card click or join-by-code)
  function enterRoom(room) {
    setActiveRoom(room);
  }

  // Leave the current room → back to lobby
  function leaveRoom() {
    setActiveRoom(null);
  }

  if (activeRoom) {
    return (
      <RoomView
        roomId={activeRoom.id}
        user={user}
        onLeave={leaveRoom}
      />
    );
  }

  return (
    <RoomLobby
      user={user}
      onEnterRoom={enterRoom}
    />
  );
}
