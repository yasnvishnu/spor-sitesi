import type {
  ActivityLevel,
  Goal,
  PersonalRecord,
  WeightLog,
  Workout,
  WorkoutExercise,
} from "@/types/fitness";

export function todayISO(): string {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

/**
 * Returns 0 = Pazartesi .. 6 = Pazar for the given date (defaults to today).
 */
export function getWeekdayIndex(date = new Date()): number {
  return (date.getDay() + 6) % 7;
}

export function startOfWeekISO(date = new Date()): string {
  const d = new Date(date);
  const diff = getWeekdayIndex(d);
  d.setDate(d.getDate() - diff);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function formatDateTR(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }
): string {
  if (!dateStr) return "—";
  const normalized = dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr;
  return new Date(normalized).toLocaleDateString("tr-TR", options);
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}sa ${mins.toString().padStart(2, "0")}dk`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function formatTimerMMSS(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Epley 1RM formula: w * (1 + r / 30). Returns weight itself if reps <= 1.
 */
export function calculateEpley1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function calculateBrzycki1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  if (reps >= 37) return calculateEpley1RM(weightKg, reps);
  return Math.round(((weightKg * 36) / (37 - reps)) * 10) / 10;
}

export function calculateBMI(weightKg: number, heightCm: number) {
  if (weightKg <= 0 || heightCm <= 0) return null;
  const h = heightCm / 100;
  const value = Math.round((weightKg / (h * h)) * 10) / 10;
  let category = "Normal";
  let tone: "emerald" | "sky" | "amber" | "destructive" = "emerald";
  if (value < 18.5) {
    category = "Zayıf";
    tone = "sky";
  } else if (value < 25) {
    category = "Normal";
    tone = "emerald";
  } else if (value < 30) {
    category = "Fazla Kilolu";
    tone = "amber";
  } else {
    category = "Obez";
    tone = "destructive";
  }
  return { value, category, tone };
}

export const ACTIVITY_MULTIPLIERS: Record<
  ActivityLevel,
  { factor: number; label: string; description: string }
> = {
  sedentary: {
    factor: 1.2,
    label: "Hareketsiz",
    description: "Masa başı iş, çok az veya hiç egzersiz yok",
  },
  light: {
    factor: 1.375,
    label: "Hafif Aktif",
    description: "Haftada 1–3 gün hafif antrenman",
  },
  moderate: {
    factor: 1.55,
    label: "Orta Aktif",
    description: "Haftada 3–5 gün düzenli antrenman",
  },
  active: {
    factor: 1.725,
    label: "Çok Aktif",
    description: "Haftada 6–7 gün yoğun antrenman",
  },
  athlete: {
    factor: 1.9,
    label: "Sporcu / Çift İdman",
    description: "Günde iki kez veya fiziksel ağır iş",
  },
};

export function calculateBMR(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: "male" | "female" | "other";
}): number {
  const { weightKg, heightCm, age, gender } = params;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") return Math.round(base + 5);
  if (gender === "female") return Math.round(base - 161);
  return Math.round(base - 78);
}

export function calculateTDEE(
  bmr: number,
  activityLevel: ActivityLevel
): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel].factor);
}

export interface PlateBreakdownItem {
  weight: number;
  countPerSide: number;
  colorClass: string;
}

export function calculatePlates(
  targetWeightKg: number,
  barWeightKg = 20,
  availablePlates = [25, 20, 15, 10, 5, 2.5, 1.25]
): {
  plates: PlateBreakdownItem[];
  achievableWeightKg: number;
  perSideKg: number;
  remainderKg: number;
} {
  const plateColors: Record<number, string> = {
    25: "bg-rose-500 text-white border-rose-400",
    20: "bg-sky-500 text-white border-sky-400",
    15: "bg-amber-400 text-zinc-950 border-amber-300",
    10: "bg-emerald-500 text-white border-emerald-400",
    5: "bg-zinc-200 text-zinc-950 border-white",
    2.5: "bg-zinc-600 text-white border-zinc-400",
    1.25: "bg-zinc-700 text-zinc-200 border-zinc-500",
  };

  if (targetWeightKg <= barWeightKg) {
    return {
      plates: [],
      achievableWeightKg: barWeightKg,
      perSideKg: 0,
      remainderKg: 0,
    };
  }

  let remainingPerSide = (targetWeightKg - barWeightKg) / 2;
  const sorted = [...availablePlates].sort((a, b) => b - a);
  const plates: PlateBreakdownItem[] = [];
  let loadedPerSide = 0;

  for (const plate of sorted) {
    const count = Math.floor((remainingPerSide + 1e-6) / plate);
    if (count > 0) {
      plates.push({
        weight: plate,
        countPerSide: count,
        colorClass: plateColors[plate] || "bg-lime-400 text-zinc-950",
      });
      loadedPerSide += count * plate;
      remainingPerSide = Math.round((remainingPerSide - count * plate) * 100) / 100;
    }
  }

  return {
    plates,
    achievableWeightKg: Math.round((barWeightKg + loadedPerSide * 2) * 100) / 100,
    perSideKg: Math.round(loadedPerSide * 100) / 100,
    remainderKg: Math.round(remainingPerSide * 2 * 100) / 100,
  };
}

export function summarizeWorkout(exercises: WorkoutExercise[]) {
  let totalSets = 0;
  let totalReps = 0;
  let totalVolumeKg = 0;

  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (!set.completed) continue;
      totalSets += 1;
      totalReps += set.reps;
      if (set.weightKg > 0 && set.reps > 0) {
        totalVolumeKg += set.weightKg * set.reps;
      }
    }
  }

  return {
    totalSets,
    totalReps,
    totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
  };
}

export function getBestPRMap(prs: PersonalRecord[]) {
  const best: Record<
    string,
    {
      exerciseId: string;
      exerciseName: string;
      best1Rm: PersonalRecord;
      maxWeight: PersonalRecord;
      maxReps: PersonalRecord;
      history: PersonalRecord[];
    }
  > = {};

  for (const pr of prs) {
    if (!best[pr.exerciseId]) {
      best[pr.exerciseId] = {
        exerciseId: pr.exerciseId,
        exerciseName: pr.exerciseName,
        best1Rm: pr,
        maxWeight: pr,
        maxReps: pr,
        history: [pr],
      };
      continue;
    }

    const entry = best[pr.exerciseId];
    entry.history.push(pr);
    if (
      pr.estimated1Rm > entry.best1Rm.estimated1Rm ||
      (pr.estimated1Rm === entry.best1Rm.estimated1Rm &&
        pr.achievedAt > entry.best1Rm.achievedAt)
    ) {
      entry.best1Rm = pr;
    }
    if (
      pr.weightKg > entry.maxWeight.weightKg ||
      (pr.weightKg === entry.maxWeight.weightKg &&
        pr.reps > entry.maxWeight.reps)
    ) {
      entry.maxWeight = pr;
    }
    if (
      pr.reps > entry.maxReps.reps ||
      (pr.reps === entry.maxReps.reps &&
        pr.weightKg > entry.maxReps.weightKg)
    ) {
      entry.maxReps = pr;
    }
  }

  for (const key of Object.keys(best)) {
    best[key].history.sort((a, b) => a.achievedAt.localeCompare(b.achievedAt));
  }

  return best;
}

export interface GoalProgressResult {
  currentValue: number;
  progressPct: number;
  isAchieved: boolean;
  label: string;
}

export function computeGoalProgress(
  goal: Goal,
  ctx: {
    latestWeightKg: number | null;
    prs: PersonalRecord[];
    workouts: Workout[];
  }
): GoalProgressResult {
  const weekStart = startOfWeekISO();
  const thisWeekWorkouts = ctx.workouts.filter(
    (w) => w.startedAt.slice(0, 10) >= weekStart
  );

  if (goal.goalType === "weight") {
    if (ctx.latestWeightKg === null) {
      return {
        currentValue: goal.startValue,
        progressPct: 0,
        isAchieved: false,
        label: "Kilo kaydı bekleniyor",
      };
    }
    const current = ctx.latestWeightKg;
    const isLoss = goal.targetValue < goal.startValue;
    const totalSpan = Math.abs(goal.targetValue - goal.startValue);
    let pct = 0;
    let achieved = false;

    if (totalSpan < 0.05) {
      achieved = Math.abs(current - goal.targetValue) <= 0.2;
      pct = achieved ? 100 : 0;
    } else if (isLoss) {
      const done = goal.startValue - current;
      pct = Math.max(0, Math.min(100, Math.round((done / totalSpan) * 100)));
      achieved = current <= goal.targetValue;
    } else {
      const done = current - goal.startValue;
      pct = Math.max(0, Math.min(100, Math.round((done / totalSpan) * 100)));
      achieved = current >= goal.targetValue;
    }

    const diff = Math.round(Math.abs(current - goal.targetValue) * 10) / 10;
    return {
      currentValue: current,
      progressPct: achieved ? 100 : pct,
      isAchieved: achieved,
      label: achieved
        ? `Hedefe ulaşıldı (${current} kg)`
        : `${current} kg • Hedefe ${diff} kg`,
    };
  }

  if (goal.goalType === "pr" || goal.goalType === "exercise_weight") {
    const matching = ctx.prs.filter(
      (p) =>
        (goal.exerciseId && p.exerciseId === goal.exerciseId) ||
        (goal.exerciseName &&
          p.exerciseName.toLowerCase() === goal.exerciseName.toLowerCase())
    );
    const current =
      matching.length > 0
        ? Math.max(
            ...matching.map((p) =>
              goal.goalType === "pr" ? p.estimated1Rm : p.weightKg
            )
          )
        : 0;
    const base = goal.startValue < goal.targetValue ? goal.startValue : 0;
    const span = Math.max(0.1, goal.targetValue - base);
    const pct = Math.max(
      0,
      Math.min(100, Math.round(((current - base) / span) * 100))
    );
    const achieved = current >= goal.targetValue;
    return {
      currentValue: current,
      progressPct: achieved ? 100 : pct,
      isAchieved: achieved,
      label: `${current} ${goal.unit} / ${goal.targetValue} ${goal.unit}`,
    };
  }

  if (goal.goalType === "workout_frequency") {
    const current = thisWeekWorkouts.length;
    const pct = Math.max(
      0,
      Math.min(100, Math.round((current / Math.max(1, goal.targetValue)) * 100))
    );
    return {
      currentValue: current,
      progressPct: pct,
      isAchieved: current >= goal.targetValue,
      label: `Bu hafta ${current} / ${goal.targetValue} antrenman`,
    };
  }

  // weekly_sets
  const current = thisWeekWorkouts.reduce((acc, w) => acc + w.totalSets, 0);
  const pct = Math.max(
    0,
    Math.min(100, Math.round((current / Math.max(1, goal.targetValue)) * 100))
  );
  return {
    currentValue: current,
    progressPct: pct,
    isAchieved: current >= goal.targetValue,
    label: `Bu hafta ${current} / ${goal.targetValue} set`,
  };
}

export function computeWeightAnalytics(logs: WeightLog[]) {
  const sorted = [...logs].sort((a, b) =>
    a.loggedDate.localeCompare(b.loggedDate)
  );
  if (sorted.length === 0) {
    return {
      latest: null as WeightLog | null,
      first: null as WeightLog | null,
      weeklyChange: null as number | null,
      totalChange: null as number | null,
      weeklyAverage: null as number | null,
      prevWeeklyAverage: null as number | null,
      monthlyAverage: null as number | null,
      minWeight: null as number | null,
      maxWeight: null as number | null,
    };
  }

  const latest = sorted[sorted.length - 1];
  const first = sorted[0];
  const sevenDaysAgo = daysAgoISO(7);
  const fourteenDaysAgo = daysAgoISO(14);
  const thirtyDaysAgo = daysAgoISO(30);

  const last7 = sorted.filter((l) => l.loggedDate >= sevenDaysAgo);
  const prev7 = sorted.filter(
    (l) => l.loggedDate >= fourteenDaysAgo && l.loggedDate < sevenDaysAgo
  );
  const last30 = sorted.filter((l) => l.loggedDate >= thirtyDaysAgo);

  const avg = (arr: WeightLog[]) =>
    arr.length
      ? Math.round(
          (arr.reduce((sum, x) => sum + x.weightKg, 0) / arr.length) * 10
        ) / 10
      : null;

  const weeklyAverage = avg(last7);
  const prevWeeklyAverage = avg(prev7);
  const monthlyAverage = avg(last30);

  // Weekly change: compare latest vs log closest to 7 days ago, or weekly average diff
  let weeklyChange: number | null = null;
  if (weeklyAverage !== null && prevWeeklyAverage !== null) {
    weeklyChange = Math.round((weeklyAverage - prevWeeklyAverage) * 10) / 10;
  } else if (sorted.length >= 2) {
    const olderCandidates = sorted.filter(
      (l) => l.loggedDate <= sevenDaysAgo
    );
    const ref =
      olderCandidates.length > 0
        ? olderCandidates[olderCandidates.length - 1]
        : sorted[sorted.length - 2];
    weeklyChange = Math.round((latest.weightKg - ref.weightKg) * 10) / 10;
  }

  const totalChange =
    sorted.length >= 2
      ? Math.round((latest.weightKg - first.weightKg) * 10) / 10
      : 0;

  return {
    latest,
    first,
    weeklyChange,
    totalChange,
    weeklyAverage,
    prevWeeklyAverage,
    monthlyAverage,
    minWeight: Math.min(...sorted.map((x) => x.weightKg)),
    maxWeight: Math.max(...sorted.map((x) => x.weightKg)),
  };
}
