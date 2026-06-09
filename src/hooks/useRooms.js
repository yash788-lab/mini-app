/**
 * src/hooks/useRooms.js
 * ---------------------
 * Fetches the list of public rooms and re-fetches every POLL_INTERVAL_MS.
 * Used by RoomLobby to keep the grid fresh without WebSockets.
 *
 * Usage:
 *   const { rooms, loading, error, refetch } = useRooms();
 */

import { useState, useEffect, useCallback } from 'react';
import { getRooms, POLL_INTERVAL_MS } from '../lib/roomsApi';

export function useRooms() {
  const [rooms,   setRooms]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchRooms = useCallback(async () => {
    try {
      const data = await getRooms();
      setRooms(data);
      setError(null);
    } catch (err) {
      setError(err.message ?? 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
    const id = setInterval(fetchRooms, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchRooms]);

  return { rooms, loading, error, refetch: fetchRooms };
}
