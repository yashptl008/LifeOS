// Default Life Areas for new users
export const DEFAULT_LIFE_AREAS = [
  { name: "Personal Growth", icon: "trending-up", order: 0 },
  { name: "Career & Business", icon: "briefcase", order: 1 },
  { name: "Spirituality", icon: "heart", order: 2 },
  { name: "Health & Fitness", icon: "dumbbell", order: 3 },
  { name: "Relationships", icon: "users", order: 4 },
  { name: "Lifestyle & Environment", icon: "home", order: 5 },
] as const;

// Default Identity Card for onboarding
export const DEFAULT_IDENTITY_CARD = {
  statement: "I am someone who shows up every day",
  futureSelf: "In the future, I see myself as a disciplined, healthy, and purposeful individual who consistently takes action toward my goals — no matter how small.",
  qualities: ["Disciplined", "Consistent", "Growth-Minded"],
  leavingBehind: "Procrastination, self-doubt, and the habit of waiting for the perfect moment.",
  icon: "star",
  order: 0,
} as const;

// XP Engine constants
export const XP_BASE = 100;
export const XP_MULTIPLIER = 1.5;

// Free tier limits
export const FREE_TIER_LIMITS = {
  goals: 3,
  habits: 5,
  skills: 3,
} as const;

// Pro plan pricing (in paise for Razorpay)
export const PRICING = {
  monthly: { amount: 24900, label: "₹249/month", period: "monthly" },
  yearly: { amount: 199900, label: "₹1,999/year", period: "yearly" },
} as const;
