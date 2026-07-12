// Shared TypeScript types for the LifeOS application

export interface UserSession {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
}

export interface XPAwardResult {
  leveledUp: boolean;
  newLevel: number;
  xpGained: number;
  targetName: string;
}

export type GoalType = "LONG_TERM" | "SHORT_TERM";
export type GoalDifficulty = "EASY" | "MEDIUM" | "HARD";
export type GoalStatus = "ACTIVE" | "COMPLETED" | "ARCHIVED";

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  type: GoalType;
  difficulty: GoalDifficulty;
  startDate: Date;
  dueDate: Date | null;
  progress: number;
  status: GoalStatus;
  lifeAreaId: string | null;
  createdAt: Date;
  updatedAt: Date;
  lifeArea?: { id: string; name: string; icon: string } | null;
}

export type HabitFrequency = "daily" | "weekly";

export interface Habit {
  id: string;
  userId: string;
  name: string;
  icon: string;
  xpReward: number;
  frequency: string;
  active: boolean;
  order: number;
  skillId: string | null;
  lifeAreaId: string | null;
  currentStreak: number;
  longestStreak: number;
  lastCompletedAt: Date | null;
  createdAt: Date;
}

export interface Skill {
  id: string;
  userId: string;
  name: string;
  icon: string;
  level: number;
  xp: number;
  xpToNext: number;
  order: number;
  createdAt: Date;
}

export interface LifeArea {
  id: string;
  userId: string;
  name: string;
  icon: string;
  level: number;
  xp: number;
  xpToNext: number;
  order: number;
  createdAt: Date;
}


export interface HabitWithLogs extends Habit {
  logs: { date: Date; completed: boolean }[];
  skill?: { id: string; name: string } | null;
  lifeArea?: { id: string; name: string } | null;
}

export interface SkillWithProgress extends Skill {}

export interface LifeAreaWithProgress extends LifeArea {}

export interface GoalWithArea extends Goal {}

export interface IdentityCardData {
  id: string;
  statement: string;
  futureSelf: string | null;
  qualities: string[];
  leavingBehind: string | null;
  icon: string;
  order: number;
}

export interface WeeklyReviewData {
  id: string;
  weekStart: Date;
  wins: string | null;
  challenges: string | null;
  nextWeekFocus: string | null;
  moodRating: number | null;
  createdAt: Date;
}

export interface SubscriptionData {
  plan: "free" | "pro_monthly" | "pro_yearly";
  status: string;
  currentPeriodEnd: Date | null;
  razorpaySubscriptionId: string | null;
}

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type WeeklyReview = WeeklyReviewData;
export type IdentityCard = IdentityCardData;

