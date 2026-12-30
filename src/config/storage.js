import { AUTH_SESSION_KEY, DEFAULT_PASSCODE, STORAGE_KEY, cloneDefaults } from './defaultData.js';

function deepMerge(defaults, override) {
  if (!override || typeof override !== 'object') return defaults;
  if (Array.isArray(defaults)) {
    return Array.isArray(override) ? override : defaults;
  }
  const out = { ...defaults };
  for (const key of Object.keys(override)) {
    if (key in defaults) {
      out[key] =
        typeof defaults[key] === 'object' && defaults[key] !== null && !Array.isArray(defaults[key])
          ? deepMerge(defaults[key], override[key])
          : override[key];
    }
  }
  return out;
}

export function loadPortfolioData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    return deepMerge(cloneDefaults(), parsed);
  } catch {
    return cloneDefaults();
  }
}

export function savePortfolioData(data) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

export function resetPortfolioData() {
  window.localStorage.removeItem(STORAGE_KEY);
  return cloneDefaults();
}

export function exportPortfolioJson(data) {
  return JSON.stringify(data, null, 2);
}

/** Deterministic hash using Web Crypto SHA-256 when available, with safe sync fallback */
export async function hashPasscode(passcode) {
  const salted = `vinay3d::${passcode}`;
  try {
    if (window.crypto?.subtle) {
      const buf = new TextEncoder().encode(salted);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below
  }
  let hash = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv_${(hash >>> 0).toString(16)}`;
}

export async function verifyPasscode(inputPasscode, data) {
  const targetHash = data?.security?.passcodeHash;
  if (!targetHash) {
    return inputPasscode === DEFAULT_PASSCODE;
  }
  const inputHash = await hashPasscode(inputPasscode);
  return inputHash === targetHash;
}

export function isAdminUnlocked() {
  try {
    return window.sessionStorage.getItem(AUTH_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminUnlocked(unlocked) {
  try {
    if (unlocked) window.sessionStorage.setItem(AUTH_SESSION_KEY, '1');
    else window.sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch {
    // Ignore storage restriction
  }
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
