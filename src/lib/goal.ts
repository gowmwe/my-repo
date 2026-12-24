export type ActivityLevel = 'low' | 'normal' | 'high';

export interface BodyProfile {
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
}

export const defaultProfile: BodyProfile = {
  age: 30,
  heightCm: 160,
  weightKg: 60,
  activityLevel: 'normal',
};

export const activityLabels: Record<ActivityLevel, string> = {
  low: 'あまり動かない',
  normal: 'ふつう',
  high: 'よく動く',
};

export function calcGoalSteps(p: BodyProfile): number {
  const base = { low: 5000, normal: 7000, high: 9000 }[p.activityLevel];

  let factor = 1;
  if (p.age < 20) factor = 1.1;
  else if (p.age >= 65) factor = 0.85;

  const heightM = p.heightCm / 100;
  const bmi = heightM > 0 ? p.weightKg / (heightM * heightM) : 22;
  if (bmi < 18.5) factor *= 0.95;
  else if (bmi >= 25) factor *= 1.05;

  const goal = Math.round((base * factor) / 500) * 500;
  return Math.min(20000, Math.max(3000, goal));
}
