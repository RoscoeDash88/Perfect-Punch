export interface SubscriptionFeatures {
  maxWorkoutsPerWeek: number;
  maxRoundsPerSession: number;
  maxRoundLength: number;
  minRoundLength: number;
  allCombinations: boolean;
  multipleVoices: boolean;
  customSounds: boolean;
}

export const FREE_FEATURES: SubscriptionFeatures = {
  maxWorkoutsPerWeek: 3,
  maxRoundsPerSession: 3,
  maxRoundLength: 3,
  minRoundLength: 3,
  allCombinations: false,
  multipleVoices: false,
  customSounds: false,
};

export const PRO_FEATURES: SubscriptionFeatures = {
  maxWorkoutsPerWeek: Infinity,
  maxRoundsPerSession: 12,
  maxRoundLength: 5,
  minRoundLength: 1,
  allCombinations: true,
  multipleVoices: true,
  customSounds: true,
};

export function isProTier(tier: string | null | undefined): boolean {
  return tier === "pro_monthly" || tier === "pro_annual";
}

export function isProUser(user: { subscriptionTier?: string | null; betaUnlocked?: boolean } | null | undefined): boolean {
  if (!user) return false;
  return !!user.betaUnlocked || isProTier(user.subscriptionTier);
}

export function getSubscriptionFeatures(tier: string, betaUnlocked = false): SubscriptionFeatures {
  return betaUnlocked || isProTier(tier) ? PRO_FEATURES : FREE_FEATURES;
}

export const PRO_MONTHLY_PRICE = 3.99;
export const PRO_ANNUAL_PRICE = 36;
export const PRO_ANNUAL_MONTHLY_EQUIVALENT = (PRO_ANNUAL_PRICE / 12).toFixed(2);
export const PRO_ANNUAL_SAVINGS = Math.round((1 - PRO_ANNUAL_PRICE / (PRO_MONTHLY_PRICE * 12)) * 100);
export const PRO_PRICE = PRO_MONTHLY_PRICE;
