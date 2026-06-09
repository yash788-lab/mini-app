export const tg =
  typeof window !== 'undefined' ? (window.Telegram?.WebApp ?? null) : null;

export const initDataRaw = tg?.initData ?? '';
export const initDataUnsafe = tg?.initDataUnsafe ?? {};
export const colorScheme = tg?.colorScheme ?? 'dark';
export const themeParams = tg?.themeParams ?? {};

export function getTelegramUser() {
  const user = initDataUnsafe?.user;
  if (user) return user;

  let devId = 'dev-local';

  try {
    const storageKey = 'pomofi-dev-user-id';
    devId = window.localStorage.getItem(storageKey);
    if (!devId) {
      devId = 'dev-' + Math.random().toString(36).slice(2, 9);
      window.localStorage.setItem(storageKey, devId);
    }
  } catch {
    devId = 'dev-local';
  }

  return {
    id: devId,
    first_name: 'Dev',
    last_name: 'User',
    username: 'devuser',
    photo_url: null,
  };
}

export function readyTelegram() {
  tg?.ready();
}

export function expandTelegram() {
  tg?.expand();
}

export function showAlert(message, callback) {
  if (tg?.showAlert) {
    tg.showAlert(message, callback);
  } else {
    window.alert(message);
    callback?.();
  }
}

export function showConfirm(message, callback) {
  if (tg?.showConfirm) {
    tg.showConfirm(message, callback);
  } else {
    callback(window.confirm(message));
  }
}
