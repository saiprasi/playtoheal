import { DEFAULT_WEIGHT_KG } from '../utils/calories.js';

export const STORAGE_KEY = 'playtoheal_multiplex_profile_v1';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateSixCharCode() {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    code += CODE_ALPHABET[idx];
  }
  return code;
}

export function formatCodeDisplay(code) {
  const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, 3)}-${clean.slice(3)}`;
}

function createDefaultProfile() {
  return {
    name: '',
    age: null,
    weightKg: null,
    heightCm: null,
    dpdpCloudConsent: false,
    questSignInCode: generateSixCharCode(),
    subscriptionPlan: 'Free Demo (1 Hall)',
    updatedAt: null,
  };
}

let currentProfile = loadInitialProfile();
const listeners = new Set();

function loadInitialProfile() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultProfile();
    }
    const parsed = JSON.parse(raw);
    const defaults = createDefaultProfile();
    return {
      ...defaults,
      ...parsed,
      dpdpCloudConsent: Boolean(parsed.dpdpCloudConsent),
      questSignInCode:
        typeof parsed.questSignInCode === 'string' && /^[A-Z0-9]{6}$/.test(parsed.questSignInCode)
          ? parsed.questSignInCode
          : defaults.questSignInCode,
    };
  } catch {
    return createDefaultProfile();
  }
}

function persist(profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota / private mode failures cleanly
  }
}

function notify() {
  const snapshot = getProfile();
  listeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch {
      // Keep other subscribers running
    }
  });
}

export function getProfile() {
  return {
    ...currentProfile,
    effectiveWeightKg:
      currentProfile.weightKg !== null && Number.isFinite(Number(currentProfile.weightKg))
        ? Number(currentProfile.weightKg)
        : DEFAULT_WEIGHT_KG,
  };
}

export function hasSavedProfile() {
  return Boolean(
    currentProfile.name ||
      currentProfile.age !== null ||
      currentProfile.weightKg !== null ||
      currentProfile.heightCm !== null
  );
}

export function saveProfile(updates) {
  currentProfile = {
    ...currentProfile,
    ...updates,
    dpdpCloudConsent: Boolean(
      updates.dpdpCloudConsent !== undefined
        ? updates.dpdpCloudConsent
        : currentProfile.dpdpCloudConsent
    ),
    updatedAt: new Date().toISOString(),
  };
  persist(currentProfile);
  notify();
  return getProfile();
}

export function regenerateSignInCode() {
  currentProfile = {
    ...currentProfile,
    questSignInCode: generateSixCharCode(),
    updatedAt: new Date().toISOString(),
  };
  persist(currentProfile);
  notify();
  return getProfile();
}

export function resetProfile() {
  currentProfile = createDefaultProfile();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failure
  }
  notify();
  return getProfile();
}

export function subscribeProfile(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
