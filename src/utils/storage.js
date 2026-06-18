const KEYS = {
  API_KEY: 'ep_claude_api_key',
  OAUTH_CLIENT_ID: 'ep_oauth_client_id',
  CACHED_EMAILS: 'ep_cached_emails',
  SETTINGS: 'ep_settings',
  COMPLETED_TODOS: 'ep_completed_todos',
};

export const getApiKey = () =>
  localStorage.getItem(KEYS.API_KEY) || process.env.REACT_APP_CLAUDE_API_KEY || '';
export const setApiKey = (key) => localStorage.setItem(KEYS.API_KEY, key);
export const clearApiKey = () => localStorage.removeItem(KEYS.API_KEY);

export const getOAuthClientId = () =>
  localStorage.getItem(KEYS.OAUTH_CLIENT_ID) || process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
export const setOAuthClientId = (id) => localStorage.setItem(KEYS.OAUTH_CLIENT_ID, id);

export const getCachedEmails = () => {
  try {
    const raw = localStorage.getItem(KEYS.CACHED_EMAILS);
    if (!raw) return null;
    const { emails, timestamp } = JSON.parse(raw);
    const ageMinutes = (Date.now() - timestamp) / 60000;
    if (ageMinutes > 30) return null;
    return emails;
  } catch {
    return null;
  }
};
export const setCachedEmails = (emails) =>
  localStorage.setItem(KEYS.CACHED_EMAILS, JSON.stringify({ emails, timestamp: Date.now() }));
export const clearCachedEmails = () => localStorage.removeItem(KEYS.CACHED_EMAILS);

export const getSettings = () => {
  try {
    return JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{}');
  } catch {
    return {};
  }
};
export const saveSettings = (obj) =>
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify({ ...getSettings(), ...obj }));

export const getCompletedTodos = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEYS.COMPLETED_TODOS) || '[]'));
  } catch {
    return new Set();
  }
};
export const saveCompletedTodos = (set) =>
  localStorage.setItem(KEYS.COMPLETED_TODOS, JSON.stringify([...set]));

export const clearAll = () => {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
};
