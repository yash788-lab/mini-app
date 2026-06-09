# Study Rooms — Integration Guide for Codex

## What this adds
A Roblox-lobby-style co-study rooms feature using **polling only** (no WebSockets).  
Telegram Mini App ready: reads `initData.user` for avatars and identity.

---

## File tree (copy everything into your project)

```
.env.example                               ← add to .env, fill in Supabase creds
supabase/schema.sql                        ← run once in Supabase SQL editor

src/
├── lib/
│   ├── telegram.js       ← Telegram.WebApp wrapper + dev fallbacks
│   ├── supabase.js       ← Supabase client (reads VITE_SUPABASE_*)
│   └── roomsApi.js       ← ALL DB calls live here (getRooms, joinRoom, etc.)
├── hooks/
│   ├── useTelegram.js    ← returns current Telegram user
│   ├── useRooms.js       ← lobby: polls public rooms every 10s
│   └── useRoom.js        ← in-room: join + heartbeat + leave lifecycle
└── components/
    └── rooms/
        ├── index.js          ← barrel export
        ├── RoomsPage.jsx     ← TOP-LEVEL entry point (use this in your nav)
        ├── RoomLobby.jsx     ← 2-col grid of room cards
        ├── RoomCard.jsx      ← single card with occupancy badge
        ├── RoomView.jsx      ← inside a room (sidebar + main area)
        ├── MemberList.jsx    ← left sidebar: who is online
        ├── MemberAvatar.jsx  ← photo_url → DiceBear fallback
        ├── CreateRoomModal.jsx
        └── JoinRoomModal.jsx
```

---

## Step 1 — Install the new dependency

```bash
npm install @supabase/supabase-js
```

---

## Step 2 — Database setup

1. Open your Supabase project → **SQL Editor**
2. Paste and run `supabase/schema.sql`
3. This creates: `rooms`, `room_presence`, `rooms_with_counts` view, RLS policies, and seeds the permanent **Study Hall** public room.

---

## Step 3 — Environment variables

Copy `.env.example` → `.env` and fill in:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

## Step 4 — Wire RoomsPage into your tab/nav

Find wherever you render your existing tabs (Pomodoro, Stopwatch, etc.) and add:

```jsx
import { RoomsPage } from './components/rooms';

// Inside your layout, wherever the rooms tab renders:
{activeTab === 'rooms' && <RoomsPage />}
```

That's it. `RoomsPage` owns the lobby ↔ room navigation internally (pure useState, no router needed).

---

## Step 5 — Connect the Pomodoro timer inside a room

In `RoomView.jsx`, find the comment block:

```jsx
{/* ── MAIN CONTENT AREA ──────────────────────────────────────
    Codex: replace <StudyZonePlaceholder> with your Pomodoro
    timer, music player, or task list component.
    ─────────────────────────────────────────────────────── */}
<main className="flex-1 overflow-y-auto">
  <StudyZonePlaceholder pollIntervalMs={POLL_INTERVAL_MS} />
</main>
```

Replace `<StudyZonePlaceholder>` with your existing timer component.

---

## Key design decisions (for Codex context)

| Decision | Why |
|---|---|
| Polling every 10s, not WebSockets | 10s lag is invisible in a study room; polling = no infra complexity |
| Heartbeat column in PostgreSQL | `last_heartbeat > NOW() - 30s` = online. No separate presence table needed |
| `rooms_with_counts` view | Member count is a single SQL query, not client-side aggregation |
| `visibilitychange` leave | Cleans up presence when user backgrounds the Telegram app |
| DiceBear `pixel-art` fallback | Free, deterministic, no API key, themed for study/game aesthetic |
| `onConflict: 'room_id,user_id'` in joinRoom | Safe to call joinRoom multiple times (re-join after background) |
| Public room seeded in schema | `PUBLIC_ROOM_ID` is a constant — always available without a query |
| All DB calls in `roomsApi.js` | Single file to swap if you move from Supabase to another backend |

---

## Telegram Mini App wiring

The app already calls `tg.ready()` and `tg.expand()` via `useTelegram()`.  
To add your bot's deep link into a specific room:

```
https://t.me/YOUR_BOT?startapp=room_ROOM_UUID
```

Then in `RoomsPage.jsx`, read `tg.initDataUnsafe.start_param` and auto-enter the room:

```jsx
useEffect(() => {
  const param = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
  if (param?.startsWith('room_')) {
    const roomId = param.replace('room_', '');
    setActiveRoom({ id: roomId }); // RoomView will fetch the rest
  }
}, []);
```

---

## What's intentionally NOT in this PR (avatar design pass)

- Avatar customisation UI (coming later)
- Server-side Telegram initData HMAC verification (add before launch)
- Push notifications when friends join your room
- Room chat / reactions
