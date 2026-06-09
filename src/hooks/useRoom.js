/**
 * src/hooks/useRoom.js
 * --------------------
 * Manages everything while a user is inside a study room:
 *
 *   1. Join (upsert presence row) on mount.
 *   2. Poll members + send heartbeat every POLL_INTERVAL_MS.
 *   3. Leave (delete presence row) on unmount.
 *   4. Leave when the page is hidden (tab switch, app close).
 *
 * No WebSockets. A 10-second lag is imperceptible in a study room.
 *
 * Usage:
 *   const { room, members, loading, error } = useRoom(roomId, user);
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  getRoom,
  getRoomMembers,
  joinRoom,
  leaveRoom,
  POLL_INTERVAL_MS,
} from '../lib/roomsApi';

/**
 * @param {string} roomId  UUID of the room to join
 * @param {object} user    Telegram user object from useTelegram()
 */
export function useRoom(roomId, user) {
  const [room,    setRoom]    = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  // Refs keep the cleanup closure in sync without triggering re-renders
  const roomIdRef = useRef(roomId);
  const userIdRef = useRef(String(user?.id));

  useEffect(() => { roomIdRef.current = roomId;          }, [roomId]);
  useEffect(() => { userIdRef.current = String(user?.id); }, [user]);

  // ── Fetch room meta + live member list ──────────────────────────────────
  const fetchState = useCallback(async () => {
    try {
      const [roomData, membersData] = await Promise.all([
        getRoom(roomId),
        getRoomMembers(roomId),
      ]);
      setRoom(roomData);
      setMembers(membersData);
      setError(null);
    } catch (err) {
      setError(err.message ?? 'Failed to load room');
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  // ── Join → poll → leave lifecycle ───────────────────────────────────────
  useEffect(() => {
    if (!user) return;

    let active = true;

    // Step 1: join the room immediately, then fetch initial state
    joinRoom(roomId, user)
      .then(() => { if (active) fetchState(); })
      .catch((err) => { if (active) setError(err.message); });

    // Step 2: poll + heartbeat every POLL_INTERVAL_MS
    const intervalId = setInterval(async () => {
      if (!active) return;
      // joinRoom is an upsert, so it also recovers from deleted stale presence.
      await Promise.all([
        joinRoom(roomIdRef.current, user),
        fetchState(),
      ]);
    }, POLL_INTERVAL_MS);

    // Step 3: leave on tab hide (app backgrounded / closed)
    function handleVisibility() {
      if (document.visibilityState === 'hidden') {
        leaveRoom(roomIdRef.current, userIdRef.current);
      } else if (document.visibilityState === 'visible') {
        joinRoom(roomIdRef.current, user).then(fetchState).catch((err) => {
          if (active) setError(err.message);
        });
      }
    }
    document.addEventListener('visibilitychange', handleVisibility);

    // Step 4: leave on unmount
    return () => {
      active = false;
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      leaveRoom(roomIdRef.current, userIdRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, user?.id]); // intentionally not fetchState — avoids re-subscribing on every render

  return { room, members, loading, error };
}
