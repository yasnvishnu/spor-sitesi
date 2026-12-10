import type { SplitType, UserVaultData, WorkoutProgram } from "@/types/fitness";
import { uid } from "@/lib/utils";
import { daysAgoISO, todayISO } from "@/lib/fitness-math";

export interface ProgramTemplate {
  id: string;
  name: string;
  splitType: SplitType;
  daysPerWeek: number;
  level: string;
  description: string;
  days: {
    name: string;
    focus: string;
    weekday: number | null;
    isRestDay?: boolean;
    exercises: {
      exerciseId: string;
      exerciseName: string;
      targetSets: number;
      targetReps: string;
      restSeconds: number;
      targetWeightKg?: number | null;
      notes?: string;
    }[];
  }[];
}

export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: "ppl-6",
    name: "Push / Pull / Legs (6 Gün)",
    splitType: "Push/Pull/Legs",
    daysPerWeek: 6,
    level: "Orta – İleri",
    description:
      "Her kas grubunu haftada 2 kez yüksek hacim ve optimum toparlanmayla çalıştıran klasik hipertrofi programı.",
    days: [
      {
        name: "Push A — İtiş (Göğüs & Omuz)",
        focus: "Göğüs, Omuz, Triceps",
        weekday: 0,
        exercises: [
          { exerciseId: "bench-press", exerciseName: "Barbell Bench Press", targetSets: 4, targetReps: "6-8", restSeconds: 150, notes: "Son sette 1-2 tekrar rezerv (RIR)" },
          { exerciseId: "incline-dumbbell-press", exerciseName: "Incline Dumbbell Press", targetSets: 3, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "seated-dumbbell-shoulder-press", exerciseName: "Seated Dumbbell Shoulder Press", targetSets: 3, targetReps: "8-12", restSeconds: 120 },
          { exerciseId: "lateral-raise", exerciseName: "Dumbbell Lateral Raise", targetSets: 4, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "triceps-pushdown", exerciseName: "Cable Triceps Rope Pushdown", targetSets: 3, targetReps: "10-14", restSeconds: 75 },
        ],
      },
      {
        name: "Pull A — Çekiş (Sırt & Biceps)",
        focus: "Sırt, Arka Omuz, Biceps",
        weekday: 1,
        exercises: [
          { exerciseId: "pull-up", exerciseName: "Pull-Up (Barfiks)", targetSets: 4, targetReps: "6-10", restSeconds: 120 },
          { exerciseId: "barbell-row", exerciseName: "Barbell Bent-Over Row", targetSets: 4, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "seated-cable-row", exerciseName: "Seated Cable Row", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "face-pull", exerciseName: "Cable Face Pull", targetSets: 3, targetReps: "15-20", restSeconds: 60 },
          { exerciseId: "barbell-curl", exerciseName: "Barbell Biceps Curl", targetSets: 3, targetReps: "8-12", restSeconds: 75 },
        ],
      },
      {
        name: "Legs A — Bacak & Core",
        focus: "Quadriceps, Hamstring, Baldır",
        weekday: 2,
        exercises: [
          { exerciseId: "barbell-squat", exerciseName: "Barbell Back Squat", targetSets: 4, targetReps: "5-8", restSeconds: 180 },
          { exerciseId: "romanian-deadlift", exerciseName: "Romanian Deadlift (RDL)", targetSets: 3, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "leg-press", exerciseName: "45° Leg Press", targetSets: 3, targetReps: "10-12", restSeconds: 120 },
          { exerciseId: "lying-leg-curl", exerciseName: "Leg Curl Machine", targetSets: 3, targetReps: "10-14", restSeconds: 75 },
          { exerciseId: "standing-calf-raise", exerciseName: "Calf Raise Machine", targetSets: 4, targetReps: "12-16", restSeconds: 60 },
        ],
      },
      {
        name: "Push B — İtiş (Omuz & Üst Göğüs)",
        focus: "Omuz, Göğüs, Triceps",
        weekday: 3,
        exercises: [
          { exerciseId: "overhead-press", exerciseName: "Barbell Overhead Press", targetSets: 4, targetReps: "6-8", restSeconds: 150 },
          { exerciseId: "incline-dumbbell-press", exerciseName: "Incline Dumbbell Press", targetSets: 4, targetReps: "8-12", restSeconds: 120 },
          { exerciseId: "cable-fly", exerciseName: "Cable Chest Fly", targetSets: 3, targetReps: "12-15", restSeconds: 75 },
          { exerciseId: "cable-lateral-raise", exerciseName: "Cable Lateral Raise", targetSets: 4, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "overhead-cable-extension", exerciseName: "Overhead Cable Triceps Extension", targetSets: 3, targetReps: "10-14", restSeconds: 75 },
        ],
      },
      {
        name: "Pull B — Çekiş (Kalınlık & Kol)",
        focus: "Sırt, Biceps, Trapez",
        weekday: 4,
        exercises: [
          { exerciseId: "lat-pulldown", exerciseName: "Lat Pulldown", targetSets: 4, targetReps: "8-12", restSeconds: 90 },
          { exerciseId: "single-arm-dumbbell-row", exerciseName: "Single-Arm Dumbbell Row", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "t-bar-row-machine", exerciseName: "Chest-Supported Row Machine", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "incline-dumbbell-curl", exerciseName: "Incline Dumbbell Curl", targetSets: 3, targetReps: "10-12", restSeconds: 75 },
          { exerciseId: "hammer-curl", exerciseName: "Dumbbell Hammer Curl", targetSets: 3, targetReps: "10-12", restSeconds: 60 },
        ],
      },
      {
        name: "Legs B — Arka Bacak & Güç",
        focus: "Hamstring, Kalça, Quad, Karın",
        weekday: 5,
        exercises: [
          { exerciseId: "deadlift", exerciseName: "Conventional Deadlift", targetSets: 3, targetReps: "5", restSeconds: 180 },
          { exerciseId: "bulgarian-split-squat", exerciseName: "Bulgarian Split Squat", targetSets: 3, targetReps: "8-10", restSeconds: 90 },
          { exerciseId: "leg-extension", exerciseName: "Leg Extension Machine", targetSets: 3, targetReps: "12-15", restSeconds: 75 },
          { exerciseId: "cable-crunch", exerciseName: "Kneeling Cable Crunch", targetSets: 3, targetReps: "12-15", restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: "upper-lower-4",
    name: "Upper / Lower (4 Gün)",
    splitType: "Upper/Lower",
    daysPerWeek: 4,
    level: "Tüm Seviyeler",
    description:
      "Haftada 4 günle hem kuvvet hem hipertrofi için dengeli Üst / Alt Vücut programı.",
    days: [
      {
        name: "Upper A — Üst Vücut Kuvvet",
        focus: "Göğüs, Sırt, Omuz, Kol",
        weekday: 0,
        exercises: [
          { exerciseId: "bench-press", exerciseName: "Barbell Bench Press", targetSets: 4, targetReps: "5-8", restSeconds: 150 },
          { exerciseId: "barbell-row", exerciseName: "Barbell Bent-Over Row", targetSets: 4, targetReps: "6-8", restSeconds: 120 },
          { exerciseId: "overhead-press", exerciseName: "Barbell Overhead Press", targetSets: 3, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "lat-pulldown", exerciseName: "Lat Pulldown", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "barbell-curl", exerciseName: "Barbell Biceps Curl", targetSets: 3, targetReps: "10-12", restSeconds: 75 },
          { exerciseId: "triceps-pushdown", exerciseName: "Cable Triceps Rope Pushdown", targetSets: 3, targetReps: "10-12", restSeconds: 75 },
        ],
      },
      {
        name: "Lower A — Alt Vücut Kuvvet",
        focus: "Quadriceps, Hamstring, Karın",
        weekday: 1,
        exercises: [
          { exerciseId: "barbell-squat", exerciseName: "Barbell Back Squat", targetSets: 4, targetReps: "5-8", restSeconds: 180 },
          { exerciseId: "romanian-deadlift", exerciseName: "Romanian Deadlift (RDL)", targetSets: 3, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "leg-press", exerciseName: "45° Leg Press", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "standing-calf-raise", exerciseName: "Calf Raise Machine", targetSets: 4, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "hanging-leg-raise", exerciseName: "Hanging Leg Raise", targetSets: 3, targetReps: "10-15", restSeconds: 60 },
        ],
      },
      {
        name: "Upper B — Üst Vücut Hipertrofi",
        focus: "Üst Göğüs, Sırt, Yan Omuz",
        weekday: 3,
        exercises: [
          { exerciseId: "incline-dumbbell-press", exerciseName: "Incline Dumbbell Press", targetSets: 4, targetReps: "8-12", restSeconds: 120 },
          { exerciseId: "seated-cable-row", exerciseName: "Seated Cable Row", targetSets: 4, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "lateral-raise", exerciseName: "Dumbbell Lateral Raise", targetSets: 4, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "face-pull", exerciseName: "Cable Face Pull", targetSets: 3, targetReps: "15", restSeconds: 60 },
          { exerciseId: "hammer-curl", exerciseName: "Dumbbell Hammer Curl", targetSets: 3, targetReps: "10-12", restSeconds: 60 },
          { exerciseId: "overhead-cable-extension", exerciseName: "Overhead Cable Triceps Extension", targetSets: 3, targetReps: "12-14", restSeconds: 75 },
        ],
      },
      {
        name: "Lower B — Alt Vücut Hipertrofi",
        focus: "Deadlift, Split Squat, İzolasyon",
        weekday: 4,
        exercises: [
          { exerciseId: "deadlift", exerciseName: "Conventional Deadlift", targetSets: 3, targetReps: "5", restSeconds: 180 },
          { exerciseId: "bulgarian-split-squat", exerciseName: "Bulgarian Split Squat", targetSets: 3, targetReps: "8-10", restSeconds: 90 },
          { exerciseId: "leg-extension", exerciseName: "Leg Extension Machine", targetSets: 3, targetReps: "12-15", restSeconds: 75 },
          { exerciseId: "lying-leg-curl", exerciseName: "Leg Curl Machine", targetSets: 3, targetReps: "12-15", restSeconds: 75 },
          { exerciseId: "cable-crunch", exerciseName: "Kneeling Cable Crunch", targetSets: 3, targetReps: "15", restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: "bro-split-5",
    name: "Bro Split (5 Gün Kas Grubu Odaklı)",
    splitType: "Bro Split",
    daysPerWeek: 5,
    level: "Orta – İleri",
    description:
      "Her antrenmanda tek veya eşleşik bir kas grubuna yüksek odak ve pompa (pump) sağlayan 5 günlük klasik split.",
    days: [
      {
        name: "Göğüs Günü",
        focus: "Göğüs",
        weekday: 0,
        exercises: [
          { exerciseId: "bench-press", exerciseName: "Barbell Bench Press", targetSets: 4, targetReps: "6-8", restSeconds: 150 },
          { exerciseId: "incline-dumbbell-press", exerciseName: "Incline Dumbbell Press", targetSets: 4, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "chest-press-machine", exerciseName: "Chest Press Machine", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "cable-fly", exerciseName: "Cable Chest Fly", targetSets: 3, targetReps: "12-15", restSeconds: 75 },
        ],
      },
      {
        name: "Sırt Günü",
        focus: "Sırt & Arka Omuz",
        weekday: 1,
        exercises: [
          { exerciseId: "deadlift", exerciseName: "Conventional Deadlift", targetSets: 3, targetReps: "5", restSeconds: 180 },
          { exerciseId: "lat-pulldown", exerciseName: "Lat Pulldown", targetSets: 4, targetReps: "8-12", restSeconds: 90 },
          { exerciseId: "barbell-row", exerciseName: "Barbell Bent-Over Row", targetSets: 4, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "seated-cable-row", exerciseName: "Seated Cable Row", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
        ],
      },
      {
        name: "Omuz Günü",
        focus: "Ön, Yan & Arka Omuz",
        weekday: 2,
        exercises: [
          { exerciseId: "overhead-press", exerciseName: "Barbell Overhead Press", targetSets: 4, targetReps: "6-8", restSeconds: 150 },
          { exerciseId: "lateral-raise", exerciseName: "Dumbbell Lateral Raise", targetSets: 4, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "reverse-pec-deck", exerciseName: "Reverse Pec Deck Machine", targetSets: 4, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "barbell-shrug", exerciseName: "Barbell / Dumbbell Shrug", targetSets: 3, targetReps: "12-15", restSeconds: 75 },
        ],
      },
      {
        name: "Bacak Günü",
        focus: "Bacak & Baldır",
        weekday: 3,
        exercises: [
          { exerciseId: "barbell-squat", exerciseName: "Barbell Back Squat", targetSets: 4, targetReps: "6-8", restSeconds: 180 },
          { exerciseId: "leg-press", exerciseName: "45° Leg Press", targetSets: 4, targetReps: "10-12", restSeconds: 120 },
          { exerciseId: "romanian-deadlift", exerciseName: "Romanian Deadlift (RDL)", targetSets: 3, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "leg-extension", exerciseName: "Leg Extension Machine", targetSets: 3, targetReps: "12-15", restSeconds: 75 },
          { exerciseId: "standing-calf-raise", exerciseName: "Calf Raise Machine", targetSets: 4, targetReps: "15", restSeconds: 60 },
        ],
      },
      {
        name: "Kol & Karın Günü",
        focus: "Biceps, Triceps, Karın",
        weekday: 4,
        exercises: [
          { exerciseId: "barbell-curl", exerciseName: "Barbell Biceps Curl", targetSets: 4, targetReps: "8-12", restSeconds: 75 },
          { exerciseId: "skull-crusher", exerciseName: "EZ-Bar / Barbell Skull Crusher", targetSets: 4, targetReps: "8-12", restSeconds: 75 },
          { exerciseId: "hammer-curl", exerciseName: "Dumbbell Hammer Curl", targetSets: 3, targetReps: "10-12", restSeconds: 60 },
          { exerciseId: "triceps-pushdown", exerciseName: "Cable Triceps Rope Pushdown", targetSets: 3, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "cable-crunch", exerciseName: "Kneeling Cable Crunch", targetSets: 3, targetReps: "15", restSeconds: 60 },
        ],
      },
    ],
  },
  {
    id: "full-body-3",
    name: "Full Body (3 Gün)",
    splitType: "Full Body",
    daysPerWeek: 3,
    level: "Başlangıç – Orta",
    description:
      "Haftada 3 gün tüm ana kas gruplarını temel bileşik hareketlerle uyaran verimli program.",
    days: [
      {
        name: "Full Body A",
        focus: "Squat, Bench, Row",
        weekday: 0,
        exercises: [
          { exerciseId: "barbell-squat", exerciseName: "Barbell Back Squat", targetSets: 3, targetReps: "6-8", restSeconds: 150 },
          { exerciseId: "bench-press", exerciseName: "Barbell Bench Press", targetSets: 3, targetReps: "6-8", restSeconds: 150 },
          { exerciseId: "barbell-row", exerciseName: "Barbell Bent-Over Row", targetSets: 3, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "lateral-raise", exerciseName: "Dumbbell Lateral Raise", targetSets: 3, targetReps: "12-15", restSeconds: 60 },
          { exerciseId: "plank", exerciseName: "Forearm Plank", targetSets: 3, targetReps: "45sn", restSeconds: 60 },
        ],
      },
      {
        name: "Full Body B",
        focus: "Deadlift, OHP, Pulldown",
        weekday: 2,
        exercises: [
          { exerciseId: "deadlift", exerciseName: "Conventional Deadlift", targetSets: 3, targetReps: "5", restSeconds: 180 },
          { exerciseId: "overhead-press", exerciseName: "Barbell Overhead Press", targetSets: 3, targetReps: "6-8", restSeconds: 120 },
          { exerciseId: "lat-pulldown", exerciseName: "Lat Pulldown", targetSets: 3, targetReps: "8-12", restSeconds: 90 },
          { exerciseId: "leg-press", exerciseName: "45° Leg Press", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "barbell-curl", exerciseName: "Barbell Biceps Curl", targetSets: 2, targetReps: "10-12", restSeconds: 60 },
        ],
      },
      {
        name: "Full Body C",
        focus: "Incline, RDL, Split Squat",
        weekday: 4,
        exercises: [
          { exerciseId: "incline-dumbbell-press", exerciseName: "Incline Dumbbell Press", targetSets: 3, targetReps: "8-12", restSeconds: 120 },
          { exerciseId: "romanian-deadlift", exerciseName: "Romanian Deadlift (RDL)", targetSets: 3, targetReps: "8-10", restSeconds: 120 },
          { exerciseId: "seated-cable-row", exerciseName: "Seated Cable Row", targetSets: 3, targetReps: "10-12", restSeconds: 90 },
          { exerciseId: "bulgarian-split-squat", exerciseName: "Bulgarian Split Squat", targetSets: 3, targetReps: "8-10", restSeconds: 90 },
          { exerciseId: "triceps-pushdown", exerciseName: "Cable Triceps Rope Pushdown", targetSets: 2, targetReps: "12-15", restSeconds: 60 },
        ],
      },
    ],
  },
];

export function instantiateTemplate(
  template: ProgramTemplate,
  isActive = true
): WorkoutProgram {
  const now = new Date().toISOString();
  return {
    id: uid(),
    name: template.name,
    description: template.description,
    splitType: template.splitType,
    daysPerWeek: template.daysPerWeek,
    isActive,
    createdAt: now,
    updatedAt: now,
    days: template.days.map((d, idx) => ({
      id: uid(),
      dayOrder: idx,
      weekday: d.weekday,
      name: d.name,
      focus: d.focus,
      isRestDay: Boolean(d.isRestDay),
      exercises: d.exercises.map((ex, eIdx) => ({
        id: uid(),
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        sortOrder: eIdx,
        targetSets: ex.targetSets,
        targetReps: ex.targetReps,
        restSeconds: ex.restSeconds,
        targetWeightKg: ex.targetWeightKg ?? null,
        notes: ex.notes ?? null,
      })),
    })),
  };
}

/**
 * Only invoked when the user explicitly clicks "Örnek Başlangıç Verisi Oluştur".
 * Never loaded automatically so real accounts always start genuinely clean.
 */
export function buildExplicitSampleData(existingProfile: UserVaultData["profile"]): Partial<UserVaultData> {
  const program = instantiateTemplate(PROGRAM_TEMPLATES[1], true); // Upper/Lower 4-day
  const w1Id = uid();
  const w2Id = uid();

  return {
    profile: {
      ...existingProfile,
      heightCm: existingProfile.heightCm ?? 179,
      birthYear: existingProfile.birthYear ?? 1997,
      gender: existingProfile.gender ?? "male",
      startWeightKg: existingProfile.startWeightKg ?? 84.5,
      targetWeightKg: existingProfile.targetWeightKg ?? 79.0,
      weeklyWorkoutTarget: 4,
      dailyWaterTargetMl: 3000,
      dailyStepTarget: 9000,
      dailyCalorieTarget: 2450,
      activeProgramId: program.id,
      updatedAt: new Date().toISOString(),
    },
    programs: [program],
    weightLogs: [
      { id: uid(), loggedDate: daysAgoISO(21), weightKg: 84.5, bodyFatPct: 17.8, note: "Başlangıç ölçümü", createdAt: new Date().toISOString() },
      { id: uid(), loggedDate: daysAgoISO(14), weightKg: 83.8, bodyFatPct: 17.4, note: null, createdAt: new Date().toISOString() },
      { id: uid(), loggedDate: daysAgoISO(7), weightKg: 83.1, bodyFatPct: 17.0, note: "Haftalık ortalama düşüyor", createdAt: new Date().toISOString() },
      { id: uid(), loggedDate: daysAgoISO(2), weightKg: 82.6, bodyFatPct: 16.7, note: null, createdAt: new Date().toISOString() },
      { id: uid(), loggedDate: todayISO(), weightKg: 82.4, bodyFatPct: 16.5, note: "Sabah aç karnına", createdAt: new Date().toISOString() },
    ],
    measurements: [
      { id: uid(), loggedDate: daysAgoISO(21), waistCm: 88.5, chestCm: 105.0, armCm: 38.2, thighCm: 59.0, hipCm: 99.0, note: "Başlangıç", createdAt: new Date().toISOString() },
      { id: uid(), loggedDate: todayISO(), waistCm: 86.0, chestCm: 105.5, armCm: 38.6, thighCm: 59.5, hipCm: 98.0, note: "3 haftalık değişim", createdAt: new Date().toISOString() },
    ],
    workouts: [
      {
        id: w1Id,
        title: "Upper A — Üst Vücut Kuvvet",
        programId: program.id,
        programDayId: program.days[0]?.id ?? null,
        startedAt: `${daysAgoISO(3)}T18:00:00.000Z`,
        endedAt: `${daysAgoISO(3)}T19:02:00.000Z`,
        durationSeconds: 3720,
        totalSets: 9,
        totalReps: 70,
        totalVolumeKg: 4940,
        notes: "Bench press son sette form çok stabildi.",
        exercises: [
          {
            id: uid(),
            exerciseId: "bench-press",
            exerciseName: "Barbell Bench Press",
            primaryMuscle: "Göğüs",
            sortOrder: 0,
            restSeconds: 150,
            notes: null,
            sets: [
              { id: uid(), setNumber: 1, setType: "working", weightKg: 80, reps: 8, rpe: 7.5, completed: true, isPr: false },
              { id: uid(), setNumber: 2, setType: "working", weightKg: 85, reps: 6, rpe: 8.5, completed: true, isPr: false },
              { id: uid(), setNumber: 3, setType: "working", weightKg: 87.5, reps: 5, rpe: 9, completed: true, isPr: true },
            ],
          },
          {
            id: uid(),
            exerciseId: "barbell-row",
            exerciseName: "Barbell Bent-Over Row",
            primaryMuscle: "Sırt",
            sortOrder: 1,
            restSeconds: 120,
            notes: null,
            sets: [
              { id: uid(), setNumber: 1, setType: "working", weightKg: 75, reps: 8, rpe: 8, completed: true, isPr: false },
              { id: uid(), setNumber: 2, setType: "working", weightKg: 75, reps: 8, rpe: 8, completed: true, isPr: false },
              { id: uid(), setNumber: 3, setType: "working", weightKg: 75, reps: 8, rpe: 8.5, completed: true, isPr: false },
            ],
          },
          {
            id: uid(),
            exerciseId: "overhead-press",
            exerciseName: "Barbell Overhead Press",
            primaryMuscle: "Omuz",
            sortOrder: 2,
            restSeconds: 120,
            notes: null,
            sets: [
              { id: uid(), setNumber: 1, setType: "working", weightKg: 50, reps: 9, rpe: 8, completed: true, isPr: false },
              { id: uid(), setNumber: 2, setType: "working", weightKg: 52.5, reps: 8, rpe: 8.5, completed: true, isPr: true },
              { id: uid(), setNumber: 3, setType: "working", weightKg: 52.5, reps: 7, rpe: 9, completed: true, isPr: false },
            ],
          },
        ],
      },
      {
        id: w2Id,
        title: "Lower A — Alt Vücut Kuvvet",
        programId: program.id,
        programDayId: program.days[1]?.id ?? null,
        startedAt: `${daysAgoISO(1)}T17:30:00.000Z`,
        endedAt: `${daysAgoISO(1)}T18:35:00.000Z`,
        durationSeconds: 3900,
        totalSets: 6,
        totalReps: 42,
        totalVolumeKg: 4925,
        notes: "Squat derinliği ve tempo iyiydi.",
        exercises: [
          {
            id: uid(),
            exerciseId: "barbell-squat",
            exerciseName: "Barbell Back Squat",
            primaryMuscle: "Bacak",
            sortOrder: 0,
            restSeconds: 180,
            notes: null,
            sets: [
              { id: uid(), setNumber: 1, setType: "working", weightKg: 110, reps: 6, rpe: 8, completed: true, isPr: false },
              { id: uid(), setNumber: 2, setType: "working", weightKg: 115, reps: 6, rpe: 8.5, completed: true, isPr: false },
              { id: uid(), setNumber: 3, setType: "working", weightKg: 120, reps: 5, rpe: 9, completed: true, isPr: true },
            ],
          },
          {
            id: uid(),
            exerciseId: "romanian-deadlift",
            exerciseName: "Romanian Deadlift (RDL)",
            primaryMuscle: "Bacak",
            sortOrder: 1,
            restSeconds: 120,
            notes: null,
            sets: [
              { id: uid(), setNumber: 1, setType: "working", weightKg: 100, reps: 8, rpe: 8, completed: true, isPr: false },
              { id: uid(), setNumber: 2, setType: "working", weightKg: 100, reps: 9, rpe: 8.5, completed: true, isPr: false },
              { id: uid(), setNumber: 3, setType: "working", weightKg: 105, reps: 8, rpe: 9, completed: true, isPr: true },
            ],
          },
        ],
      },
    ],
    personalRecords: [
      { id: uid(), exerciseId: "bench-press", exerciseName: "Barbell Bench Press", weightKg: 82.5, reps: 5, estimated1Rm: 96.3, achievedAt: daysAgoISO(14), workoutId: null, source: "manual", notes: "Önceki blok sonu" },
      { id: uid(), exerciseId: "bench-press", exerciseName: "Barbell Bench Press", weightKg: 87.5, reps: 5, estimated1Rm: 102.1, achievedAt: daysAgoISO(3), workoutId: w1Id, source: "workout", notes: null },
      { id: uid(), exerciseId: "barbell-squat", exerciseName: "Barbell Back Squat", weightKg: 120, reps: 5, estimated1Rm: 140, achievedAt: daysAgoISO(1), workoutId: w2Id, source: "workout", notes: null },
      { id: uid(), exerciseId: "deadlift", exerciseName: "Conventional Deadlift", weightKg: 150, reps: 3, estimated1Rm: 165, achievedAt: daysAgoISO(10), workoutId: null, source: "manual", notes: null },
      { id: uid(), exerciseId: "overhead-press", exerciseName: "Barbell Overhead Press", weightKg: 52.5, reps: 8, estimated1Rm: 66.5, achievedAt: daysAgoISO(3), workoutId: w1Id, source: "workout", notes: null },
    ],
    goals: [
      {
        id: uid(),
        title: "Hedef Kilo: 79 kg",
        goalType: "weight",
        exerciseId: null,
        exerciseName: null,
        startValue: 84.5,
        targetValue: 79.0,
        unit: "kg",
        deadline: null,
        status: "active",
        completedAt: null,
        createdAt: new Date().toISOString(),
      },
      {
        id: uid(),
        title: "Bench Press 110 kg 1RM",
        goalType: "pr",
        exerciseId: "bench-press",
        exerciseName: "Barbell Bench Press",
        startValue: 96,
        targetValue: 110,
        unit: "kg",
        deadline: null,
        status: "active",
        completedAt: null,
        createdAt: new Date().toISOString(),
      },
      {
        id: uid(),
        title: "Haftalık 4 Antrenman",
        goalType: "workout_frequency",
        exerciseId: null,
        exerciseName: null,
        startValue: 0,
        targetValue: 4,
        unit: "antrenman/hafta",
        deadline: null,
        status: "active",
        completedAt: null,
        createdAt: new Date().toISOString(),
      },
    ],
    dailyActivities: [
      {
        id: uid(),
        loggedDate: todayISO(),
        steps: 8450,
        activeMinutes: 55,
        caloriesBurned: 460,
        caloriesIntake: 2250,
        waterMl: 2250,
        notes: "Sabah yürüyüşü + akşam antrenman hazırlığı",
        updatedAt: new Date().toISOString(),
      },
    ],
    workoutNotes: [
      {
        id: uid(),
        noteDate: todayISO(),
        title: "Squat Pozisyon Notu",
        content: "Topuk altı mobilite ısınması sonrası squat derinliği çok daha akıcı hale geldi.",
        tag: "Teknik",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
  };
}
