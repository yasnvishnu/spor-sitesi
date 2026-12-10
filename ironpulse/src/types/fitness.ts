import { z } from "zod";

export const MUSCLE_GROUPS = [
  "Göğüs",
  "Sırt",
  "Omuz",
  "Biceps",
  "Triceps",
  "Bacak",
  "Karın",
  "Diğer",
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const EQUIPMENT_TYPES = [
  "Barbell",
  "Dumbbell",
  "Machine",
  "Cable",
  "Bodyweight",
] as const;

export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const EXERCISE_CATEGORIES = ["Compound", "Isolation"] as const;
export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

export const SPLIT_TYPES = [
  "Push/Pull/Legs",
  "Upper/Lower",
  "Bro Split",
  "Full Body",
  "Custom",
] as const;

export type SplitType = (typeof SPLIT_TYPES)[number];

export const SET_TYPES = ["warmup", "working", "dropset", "failure"] as const;
export type SetType = (typeof SET_TYPES)[number];

export const GOAL_TYPES = [
  "weight",
  "pr",
  "workout_frequency",
  "weekly_sets",
  "exercise_weight",
] as const;

export type GoalType = (typeof GOAL_TYPES)[number];

export const WEEKDAYS_TR = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
] as const;

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "athlete";

export type PrimaryFitnessGoal =
  | "hypertrophy"
  | "fat_loss"
  | "strength"
  | "conditioning";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  isGuest?: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  heightCm: number | null;
  birthYear: number | null;
  gender: "male" | "female" | "other" | null;
  activityLevel: ActivityLevel;
  primaryGoal: PrimaryFitnessGoal;
  startWeightKg: number | null;
  targetWeightKg: number | null;
  weeklyWorkoutTarget: number;
  dailyWaterTargetMl: number;
  dailyStepTarget: number;
  dailyCalorieTarget: number | null;
  activeProgramId: string | null;
  theme: "dark" | "light";
  updatedAt: string;
}

export interface Exercise {
  id: string;
  userId: string | null;
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  category: ExerciseCategory;
  equipment: EquipmentType;
  description: string;
  instructions: string[];
  isCustom: boolean;
}

export interface WeightLog {
  id: string;
  loggedDate: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct: number | null;
  note: string | null;
  createdAt: string;
}

export interface BodyMeasurement {
  id: string;
  loggedDate: string; // YYYY-MM-DD
  waistCm: number | null;
  chestCm: number | null;
  armCm: number | null;
  thighCm: number | null;
  hipCm: number | null;
  note: string | null;
  createdAt: string;
}

export interface ProgramExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sortOrder: number;
  targetSets: number;
  targetReps: string;
  restSeconds: number;
  targetWeightKg: number | null;
  notes: string | null;
}

export interface ProgramDay {
  id: string;
  dayOrder: number;
  weekday: number | null; // 0 = Pazartesi .. 6 = Pazar
  name: string;
  focus: string;
  isRestDay: boolean;
  exercises: ProgramExercise[];
}

export interface WorkoutProgram {
  id: string;
  name: string;
  description: string;
  splitType: SplitType;
  daysPerWeek: number;
  isActive: boolean;
  days: ProgramDay[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  setType: SetType;
  weightKg: number;
  reps: number;
  rpe: number | null;
  completed: boolean;
  isPr: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  primaryMuscle: MuscleGroup;
  sortOrder: number;
  restSeconds: number;
  notes: string | null;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  title: string;
  programId: string | null;
  programDayId: string | null;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  totalSets: number;
  totalReps: number;
  totalVolumeKg: number;
  notes: string | null;
  exercises: WorkoutExercise[];
}

export interface ActiveWorkoutDraft {
  title: string;
  programId: string | null;
  programDayId: string | null;
  startedAt: string;
  pausedDurationMs: number;
  lastResumedAt: string | null;
  isPaused: boolean;
  notes: string;
  exercises: WorkoutExercise[];
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  estimated1Rm: number;
  achievedAt: string; // YYYY-MM-DD
  workoutId: string | null;
  source: "workout" | "manual";
  notes: string | null;
}

export interface Goal {
  id: string;
  title: string;
  goalType: GoalType;
  exerciseId: string | null;
  exerciseName: string | null;
  startValue: number;
  targetValue: number;
  unit: string;
  deadline: string | null;
  status: "active" | "completed" | "archived";
  completedAt: string | null;
  createdAt: string;
}

export interface DailyActivityLog {
  id: string;
  loggedDate: string; // YYYY-MM-DD
  steps: number;
  activeMinutes: number;
  caloriesBurned: number;
  caloriesIntake: number | null;
  waterMl: number;
  notes: string | null;
  updatedAt: string;
}

export interface WorkoutNote {
  id: string;
  noteDate: string;
  title: string;
  content: string;
  tag: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserVaultData {
  profile: UserProfile;
  customExercises: Exercise[];
  weightLogs: WeightLog[];
  measurements: BodyMeasurement[];
  programs: WorkoutProgram[];
  workouts: Workout[];
  personalRecords: PersonalRecord[];
  goals: Goal[];
  dailyActivities: DailyActivityLog[];
  workoutNotes: WorkoutNote[];
}

// --- ZOD SCHEMAS ---

export const weightLogSchema = z.object({
  loggedDate: z.string().min(10, "Tarih seçin"),
  weightKg: z.coerce
    .number()
    .min(20, "Kilo en az 20 kg olmalı")
    .max(400, "Kilo en fazla 400 kg olabilir"),
  bodyFatPct: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(2).max(70).nullable()
  ),
  note: z.string().max(240).optional().nullable(),
});

export const measurementSchema = z.object({
  loggedDate: z.string().min(10, "Tarih seçin"),
  waistCm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(30).max(220).nullable()
  ),
  chestCm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(40).max(220).nullable()
  ),
  armCm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(15).max(80).nullable()
  ),
  thighCm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(25).max(120).nullable()
  ),
  hipCm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(40).max(220).nullable()
  ),
  note: z.string().max(240).optional().nullable(),
});

export const customExerciseSchema = z.object({
  name: z.string().min(2, "Hareket adı en az 2 karakter olmalı").max(80),
  primaryMuscle: z.enum(MUSCLE_GROUPS),
  secondaryMuscles: z.array(z.enum(MUSCLE_GROUPS)).default([]),
  category: z.enum(EXERCISE_CATEGORIES),
  equipment: z.enum(EQUIPMENT_TYPES),
  description: z.string().min(4, "Kısa bir açıklama girin").max(400),
  instructionsText: z.string().max(1000).default(""),
});

export const manualPrSchema = z.object({
  exerciseId: z.string().min(1, "Hareket seçin"),
  weightKg: z.coerce.number().min(0.5, "Geçerli ağırlık girin").max(600),
  reps: z.coerce.number().int().min(1, "En az 1 tekrar").max(100),
  achievedAt: z.string().min(10, "Tarih seçin"),
  notes: z.string().max(240).optional().nullable(),
});

export const goalSchema = z.object({
  title: z.string().min(2, "Hedef başlığı girin").max(100),
  goalType: z.enum(GOAL_TYPES),
  exerciseId: z.string().optional().nullable(),
  startValue: z.coerce.number().min(0).default(0),
  targetValue: z.coerce.number().positive("Hedef değer 0'dan büyük olmalı"),
  deadline: z.string().optional().nullable(),
});

export const profileSchema = z.object({
  fullName: z.string().min(1, "Ad soyad girin").max(80),
  heightCm: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(100).max(250).nullable()
  ),
  birthYear: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(1930).max(2016).nullable()
  ),
  gender: z.enum(["male", "female", "other"]).nullable(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "athlete"]),
  primaryGoal: z.enum(["hypertrophy", "fat_loss", "strength", "conditioning"]),
  startWeightKg: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(20).max(400).nullable()
  ),
  targetWeightKg: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().min(20).max(400).nullable()
  ),
  weeklyWorkoutTarget: z.coerce.number().int().min(1).max(14),
  dailyWaterTargetMl: z.coerce.number().int().min(500).max(10000),
  dailyStepTarget: z.coerce.number().int().min(1000).max(50000),
  dailyCalorieTarget: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(800).max(10000).nullable()
  ),
});
