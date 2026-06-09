import { requireSupabase } from './supabase';

export const POLL_INTERVAL_MS = 10_000;
export const ONLINE_THRESHOLD_S = 30;
export const PUBLIC_ROOM_ID = 'a0000000-0000-0000-0000-000000000001';

export async function getRooms() {
  const db = requireSupabase();
  const { data, error } = await db
    .from('rooms_with_counts')
    .select('*')
    .eq('is_public', true)
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getRoom(roomId) {
  const db = requireSupabase();
  const { data, error } = await db
    .from('rooms_with_counts')
    .select('*')
    .eq('id', roomId)
    .single();

  if (error) throw error;
  return data;
}

export async function getRoomByCode(code) {
  const db = requireSupabase();
  const { data, error } = await db
    .from('rooms_with_counts')
    .select('*')
    .eq('join_code', code.trim().toUpperCase())
    .eq('is_active', true)
    .single();

  if (error) throw error;
  return data;
}

export async function createRoom(
  { name, description = '', isPublic = false, maxMembers = 8 },
  createdBy
) {
  const db = requireSupabase();
  const joinCode = isPublic ? null : generateJoinCode();

  const { data, error } = await db
    .from('rooms')
    .insert({
      name,
      description,
      is_public: isPublic,
      join_code: joinCode,
      max_members: maxMembers,
      created_by: String(createdBy),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function joinRoom(roomId, user) {
  const db = requireSupabase();
  const displayName = [user.first_name, user.last_name].filter(Boolean).join(' ');

  const { error } = await db.from('room_presence').upsert(
    {
      room_id: roomId,
      user_id: String(user.id),
      username: user.username ?? null,
      display_name: displayName || user.username || 'Study friend',
      photo_url: user.photo_url ?? null,
      last_heartbeat: new Date().toISOString(),
    },
    { onConflict: 'room_id,user_id' }
  );

  if (error) throw error;
}

export async function sendHeartbeat(roomId, userId) {
  try {
    const db = requireSupabase();
    const { error } = await db
      .from('room_presence')
      .update({ last_heartbeat: new Date().toISOString() })
      .eq('room_id', roomId)
      .eq('user_id', String(userId));

    if (error) {
      console.warn('[heartbeat] failed:', error.message);
    }
  } catch (err) {
    console.warn('[heartbeat] failed:', err.message);
  }
}

export async function leaveRoom(roomId, userId) {
  try {
    const db = requireSupabase();
    const { error } = await db
      .from('room_presence')
      .delete()
      .eq('room_id', roomId)
      .eq('user_id', String(userId));

    if (error) {
      console.warn('[leaveRoom] failed:', error.message);
    }
  } catch (err) {
    console.warn('[leaveRoom] failed:', err.message);
  }
}

export async function getRoomMembers(roomId) {
  const db = requireSupabase();
  const cutoff = new Date(Date.now() - ONLINE_THRESHOLD_S * 1000).toISOString();

  const { data, error } = await db
    .from('room_presence')
    .select('*')
    .eq('room_id', roomId)
    .gte('last_heartbeat', cutoff)
    .order('joined_at', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

function generateJoinCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(
    { length: 6 },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('');
}
