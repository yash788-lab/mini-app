/**
 * src/hooks/useTelegram.js
 * ------------------------
 * Provides the current Telegram user and signals that the Mini App is ready.
 * Falls back to a dev-guest object when run outside Telegram.
 *
 * Usage:
 *   const { user } = useTelegram();
 *   // user.id, user.first_name, user.username, user.photo_url
 */

import { useState, useEffect } from 'react';
import { getTelegramUser, readyTelegram, expandTelegram } from '../lib/telegram';

export function useTelegram() {
  const [user, setUser] = useState(() => getTelegramUser());

  useEffect(() => {
    // Signal to Telegram that the Mini App has loaded
    readyTelegram();
    // Request maximum height (important for Telegram's viewport)
    expandTelegram();
    // Re-read in case initData became available after first render
    setUser(getTelegramUser());
  }, []);

  return { user };
}
