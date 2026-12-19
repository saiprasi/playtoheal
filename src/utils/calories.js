/**
 * 2024 Adult Compendium calorie estimation helpers for PlayToHeal.
 * Formula: estKcalPerHour = Math.round(met * 3.5 * weightKg / 200 * 60)
 */

export const DEFAULT_WEIGHT_KG = 70;

export function normalizeWeightKg(weightKg) {
  const num = Number(weightKg);
  if (!Number.isFinite(num) || num < 25 || num > 250) {
    return DEFAULT_WEIGHT_KG;
  }
  return num;
}

export function calculateEstKcalPerHour(met, weightKg) {
  if (typeof met !== 'number' || !Number.isFinite(met) || met <= 0) {
    return null;
  }
  const safeWeight = normalizeWeightKg(weightKg);
  return Math.round(((met * 3.5 * safeWeight) / 200) * 60);
}

export function formatHallCalories(hall, weightKg) {
  const whole = calculateEstKcalPerHour(hall.metWhole, weightKg);
  const upper =
    hall.metUpper !== null && hall.metUpper !== undefined
      ? calculateEstKcalPerHour(hall.metUpper, weightKg)
      : null;

  if (whole !== null && upper !== null) {
    return `Whole ~${whole} · Upper ~${upper} est. kcal/hr`;
  }
  if (whole !== null) {
    return `Whole ~${whole} est. kcal/hr`;
  }
  return '— est. kcal/hr';
}

export function isSeniorBaseline(age) {
  const num = Number(age);
  return Number.isFinite(num) && num >= 60;
}

export function getSeniorBaselineNote(age) {
  if (!isSeniorBaseline(age)) {
    return '';
  }
  return '60+ baseline: Older Adult Compendium guidance applied (e.g., Pickleball ~5.3 MET).';
}

export function cmToFeetInches(cm) {
  const num = Number(cm);
  if (!Number.isFinite(num) || num <= 0) {
    return { feet: 5, inches: 7 };
  }
  const totalInches = Math.round(num / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

export function feetInchesToCm(feet, inches) {
  const f = Number(feet) || 0;
  const i = Number(inches) || 0;
  return Math.round((f * 12 + i) * 2.54);
}
