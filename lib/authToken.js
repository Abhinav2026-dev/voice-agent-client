// The only place that touches browser storage for the admin token. sessionStorage clears when the
// tab closes; to keep the login across tabs/restarts, swap `storage()` to return window.localStorage.
const KEY = 'voice-agent-admin-token';

const storage = () => (typeof window === 'undefined' ? null : window.sessionStorage);

export const getToken = () => {
  try {
    return storage()?.getItem(KEY) || null;
  } catch (_err) {
    return null;
  }
};

export const setToken = (token) => {
  try {
    storage()?.setItem(KEY, token);
  } catch (_err) {
    // Storage blocked (private mode etc.): the login simply won't persist.
  }
};

export const clearToken = () => {
  try {
    storage()?.removeItem(KEY);
  } catch (_err) {
    // nothing to clear
  }
};
