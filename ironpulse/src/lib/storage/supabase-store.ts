import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AuthUser,
  BodyMeasurement,
  DailyActivityLog,
  Exercise,
  Goal,
  MuscleGroup,
  PersonalRecord,
  UserProfile,
  UserVaultData,
  WeightLog,
  Workout,
  WorkoutNote,
  WorkoutProgram,
} from "@/types/fitness";
import { createDefaultProfile } from "./local-store";

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function fetchSupabaseVault(
  supabase: SupabaseClient,
  user: AuthUser
): Promise<UserVaultData> {
  const [
    profileRes,
    exercisesRes,
    weightRes,
    measRes,
    programsRes,
    workoutsRes,
    prsRes,
    goalsRes,
    activityRes,
    notesRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("exercises").select("*").eq("user_id", user.id),
    supabase
      .from("weight_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_date", { ascending: false }),
    supabase
      .from("body_measurements")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_date", { ascending: false }),
    supabase
      .from("workout_programs")
      .select("*, program_days(*, program_exercises(*))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("workouts")
      .select("*, workout_exercises(*, workout_sets(*))")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false }),
    supabase
      .from("personal_records")
      .select("*")
      .eq("user_id", user.id)
      .order("achieved_at", { ascending: false }),
    supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("daily_activity_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_date", { ascending: false }),
    supabase
      .from("workout_notes")
      .select("*")
      .eq("user_id", user.id)
      .order("note_date", { ascending: false }),
  ]);

  const baseProfile = createDefaultProfile(user);
  const pRow = profileRes.data;
  const profile: UserProfile = pRow
    ? {
        id: pRow.id,
        email: pRow.email || user.email,
        fullName: pRow.full_name || user.fullName,
        heightCm: pRow.height_cm !== null ? Number(pRow.height_cm) : null,
        birthYear: pRow.birth_year ?? null,
        gender: pRow.gender ?? null,
        activityLevel: pRow.activity_level ?? "moderate",
        primaryGoal: pRow.primary_goal ?? "hypertrophy",
        startWeightKg:
          pRow.start_weight_kg !== null ? Number(pRow.start_weight_kg) : null,
        targetWeightKg:
          pRow.target_weight_kg !== null ? Number(pRow.target_weight_kg) : null,
        weeklyWorkoutTarget: pRow.weekly_workout_target ?? 4,
        dailyWaterTargetMl: pRow.daily_water_target_ml ?? 3000,
        dailyStepTarget: pRow.daily_step_target ?? 8000,
        dailyCalorieTarget: pRow.daily_calorie_target ?? null,
        activeProgramId: pRow.active_program_id ?? null,
        theme: pRow.theme ?? "dark",
        updatedAt: pRow.updated_at ?? new Date().toISOString(),
      }
    : baseProfile;

  if (!pRow) {
    await upsertSupabaseProfile(supabase, profile);
  }

  const customExercises: Exercise[] = (exercisesRes.data ?? []).map((e: any) => ({
    id: e.id,
    userId: e.user_id,
    name: e.name,
    primaryMuscle: e.primary_muscle,
    secondaryMuscles: e.secondary_muscles ?? [],
    category: e.category,
    equipment: e.equipment,
    description: e.description ?? "",
    instructions: e.instructions ?? [],
    isCustom: true,
  }));

  const weightLogs: WeightLog[] = (weightRes.data ?? []).map((w: any) => ({
    id: w.id,
    loggedDate: w.logged_date,
    weightKg: Number(w.weight_kg),
    bodyFatPct: w.body_fat_pct !== null ? Number(w.body_fat_pct) : null,
    note: w.note ?? null,
    createdAt: w.created_at,
  }));

  const measurements: BodyMeasurement[] = (measRes.data ?? []).map((m: any) => ({
    id: m.id,
    loggedDate: m.logged_date,
    waistCm: m.waist_cm !== null ? Number(m.waist_cm) : null,
    chestCm: m.chest_cm !== null ? Number(m.chest_cm) : null,
    armCm: m.arm_cm !== null ? Number(m.arm_cm) : null,
    thighCm: m.thigh_cm !== null ? Number(m.thigh_cm) : null,
    hipCm: m.hip_cm !== null ? Number(m.hip_cm) : null,
    note: m.note ?? null,
    createdAt: m.created_at,
  }));

  const programs: WorkoutProgram[] = (programsRes.data ?? []).map((p: any) => ({
    id: p.id,
    name: p.name,
    description: p.description ?? "",
    splitType: p.split_type ?? "Custom",
    daysPerWeek: p.days_per_week ?? 3,
    isActive: Boolean(p.is_active),
    createdAt: p.created_at,
    updatedAt: p.updated_at,
    days: (p.program_days ?? [])
      .sort((a: any, b: any) => a.day_order - b.day_order)
      .map((d: any) => ({
        id: d.id,
        dayOrder: d.day_order,
        weekday: d.weekday ?? null,
        name: d.name,
        focus: d.focus ?? "",
        isRestDay: Boolean(d.is_rest_day),
        exercises: (d.program_exercises ?? [])
          .sort((a: any, b: any) => a.sort_order - b.sort_order)
          .map((ex: any) => ({
            id: ex.id,
            exerciseId: ex.exercise_id,
            exerciseName: ex.exercise_name,
            sortOrder: ex.sort_order,
            targetSets: ex.target_sets,
            targetReps: ex.target_reps,
            restSeconds: ex.rest_seconds,
            targetWeightKg:
              ex.target_weight_kg !== null ? Number(ex.target_weight_kg) : null,
            notes: ex.notes ?? null,
          })),
      })),
  }));

  const workouts: Workout[] = (workoutsRes.data ?? []).map((w: any) => ({
    id: w.id,
    title: w.title,
    programId: w.program_id ?? null,
    programDayId: w.program_day_id ?? null,
    startedAt: w.started_at,
    endedAt: w.ended_at,
    durationSeconds: w.duration_seconds,
    totalSets: w.total_sets,
    totalReps: w.total_reps,
    totalVolumeKg: Number(w.total_volume_kg),
    notes: w.notes ?? null,
    exercises: (w.workout_exercises ?? [])
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((ex: any) => ({
        id: ex.id,
        exerciseId: ex.exercise_id,
        exerciseName: ex.exercise_name,
        primaryMuscle: ex.primary_muscle as MuscleGroup,
        sortOrder: ex.sort_order,
        restSeconds: ex.rest_seconds ?? 90,
        notes: ex.notes ?? null,
        sets: (ex.workout_sets ?? [])
          .sort((a: any, b: any) => a.set_number - b.set_number)
          .map((s: any) => ({
            id: s.id,
            setNumber: s.set_number,
            setType: s.set_type,
            weightKg: Number(s.weight_kg),
            reps: s.reps,
            rpe: s.rpe !== null ? Number(s.rpe) : null,
            completed: Boolean(s.completed),
            isPr: Boolean(s.is_pr),
          })),
      })),
  }));

  const personalRecords: PersonalRecord[] = (prsRes.data ?? []).map((r: any) => ({
    id: r.id,
    exerciseId: r.exercise_id,
    exerciseName: r.exercise_name,
    weightKg: Number(r.weight_kg),
    reps: r.reps,
    estimated1Rm: Number(r.estimated_1rm),
    achievedAt: r.achieved_at,
    workoutId: r.workout_id ?? null,
    source: r.source,
    notes: r.notes ?? null,
  }));

  const goals: Goal[] = (goalsRes.data ?? []).map((g: any) => ({
    id: g.id,
    title: g.title,
    goalType: g.goal_type,
    exerciseId: g.exercise_id ?? null,
    exerciseName: g.exercise_name ?? null,
    startValue: Number(g.start_value),
    targetValue: Number(g.target_value),
    unit: g.unit,
    deadline: g.deadline ?? null,
    status: g.status,
    completedAt: g.completed_at ?? null,
    createdAt: g.created_at,
  }));

  const dailyActivities: DailyActivityLog[] = (activityRes.data ?? []).map(
    (a: any) => ({
      id: a.id,
      loggedDate: a.logged_date,
      steps: a.steps,
      activeMinutes: a.active_minutes,
      caloriesBurned: a.calories_burned,
      caloriesIntake: a.calories_intake ?? null,
      waterMl: a.water_ml,
      notes: a.notes ?? null,
      updatedAt: a.updated_at,
    })
  );

  const workoutNotes: WorkoutNote[] = (notesRes.data ?? []).map((n: any) => ({
    id: n.id,
    noteDate: n.note_date,
    title: n.title,
    content: n.content,
    tag: n.tag ?? "Genel",
    createdAt: n.created_at,
    updatedAt: n.updated_at,
  }));

  return {
    profile,
    customExercises,
    weightLogs,
    measurements,
    programs,
    workouts,
    personalRecords,
    goals,
    dailyActivities,
    workoutNotes,
  };
}

export async function upsertSupabaseProfile(
  supabase: SupabaseClient,
  profile: UserProfile
) {
  await supabase.from("profiles").upsert({
    id: profile.id,
    email: profile.email,
    full_name: profile.fullName,
    height_cm: profile.heightCm,
    birth_year: profile.birthYear,
    gender: profile.gender,
    activity_level: profile.activityLevel,
    primary_goal: profile.primaryGoal,
    start_weight_kg: profile.startWeightKg,
    target_weight_kg: profile.targetWeightKg,
    weekly_workout_target: profile.weeklyWorkoutTarget,
    daily_water_target_ml: profile.dailyWaterTargetMl,
    daily_step_target: profile.dailyStepTarget,
    daily_calorie_target: profile.dailyCalorieTarget,
    active_program_id: profile.activeProgramId,
    theme: profile.theme,
    updated_at: new Date().toISOString(),
  });
}

export async function upsertSupabaseWeightLog(
  supabase: SupabaseClient,
  userId: string,
  log: WeightLog
) {
  await supabase.from("weight_logs").upsert(
    {
      id: log.id,
      user_id: userId,
      logged_date: log.loggedDate,
      weight_kg: log.weightKg,
      body_fat_pct: log.bodyFatPct,
      note: log.note,
    },
    { onConflict: "user_id,logged_date" }
  );
}

export async function deleteSupabaseWeightLog(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase.from("weight_logs").delete().eq("id", id).eq("user_id", userId);
}

export async function upsertSupabaseMeasurement(
  supabase: SupabaseClient,
  userId: string,
  m: BodyMeasurement
) {
  await supabase.from("body_measurements").upsert({
    id: m.id,
    user_id: userId,
    logged_date: m.loggedDate,
    waist_cm: m.waistCm,
    chest_cm: m.chestCm,
    arm_cm: m.armCm,
    thigh_cm: m.thighCm,
    hip_cm: m.hipCm,
    note: m.note,
  });
}

export async function deleteSupabaseMeasurement(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase
    .from("body_measurements")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
}

export async function upsertSupabaseCustomExercise(
  supabase: SupabaseClient,
  userId: string,
  ex: Exercise
) {
  await supabase.from("exercises").upsert({
    id: ex.id,
    user_id: userId,
    name: ex.name,
    primary_muscle: ex.primaryMuscle,
    secondary_muscles: ex.secondaryMuscles,
    category: ex.category,
    equipment: ex.equipment,
    description: ex.description,
    instructions: ex.instructions,
    is_custom: true,
  });
}

export async function deleteSupabaseCustomExercise(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase.from("exercises").delete().eq("id", id).eq("user_id", userId);
}

export async function saveSupabaseProgram(
  supabase: SupabaseClient,
  userId: string,
  program: WorkoutProgram
) {
  if (program.isActive) {
    await supabase
      .from("workout_programs")
      .update({ is_active: false })
      .eq("user_id", userId);
  }
  await supabase.from("workout_programs").upsert({
    id: program.id,
    user_id: userId,
    name: program.name,
    description: program.description,
    split_type: program.splitType,
    days_per_week: program.daysPerWeek,
    is_active: program.isActive,
    updated_at: new Date().toISOString(),
  });

  // Replace days and nested exercises cleanly
  await supabase
    .from("program_days")
    .delete()
    .eq("program_id", program.id)
    .eq("user_id", userId);

  if (program.days.length > 0) {
    await supabase.from("program_days").insert(
      program.days.map((d) => ({
        id: d.id,
        program_id: program.id,
        user_id: userId,
        day_order: d.dayOrder,
        weekday: d.weekday,
        name: d.name,
        focus: d.focus,
        is_rest_day: d.isRestDay,
      }))
    );

    const exRows = program.days.flatMap((d) =>
      d.exercises.map((ex, idx) => ({
        id: ex.id,
        program_day_id: d.id,
        user_id: userId,
        exercise_id: ex.exerciseId,
        exercise_name: ex.exerciseName,
        sort_order: idx,
        target_sets: ex.targetSets,
        target_reps: ex.targetReps,
        rest_seconds: ex.restSeconds,
        target_weight_kg: ex.targetWeightKg,
        notes: ex.notes,
      }))
    );

    if (exRows.length > 0) {
      await supabase.from("program_exercises").insert(exRows);
    }
  }
}

export async function deleteSupabaseProgram(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase
    .from("workout_programs")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
}

export async function setSupabaseActiveProgram(
  supabase: SupabaseClient,
  userId: string,
  programId: string | null
) {
  await supabase
    .from("workout_programs")
    .update({ is_active: false })
    .eq("user_id", userId);
  if (programId) {
    await supabase
      .from("workout_programs")
      .update({ is_active: true })
      .eq("id", programId)
      .eq("user_id", userId);
  }
  await supabase
    .from("profiles")
    .update({ active_program_id: programId })
    .eq("id", userId);
}

export async function saveSupabaseWorkout(
  supabase: SupabaseClient,
  userId: string,
  workout: Workout
) {
  await supabase.from("workouts").upsert({
    id: workout.id,
    user_id: userId,
    title: workout.title,
    program_id: workout.programId,
    program_day_id: workout.programDayId,
    started_at: workout.startedAt,
    ended_at: workout.endedAt,
    duration_seconds: workout.durationSeconds,
    total_sets: workout.totalSets,
    total_reps: workout.totalReps,
    total_volume_kg: workout.totalVolumeKg,
    notes: workout.notes,
  });

  await supabase
    .from("workout_exercises")
    .delete()
    .eq("workout_id", workout.id)
    .eq("user_id", userId);

  if (workout.exercises.length > 0) {
    await supabase.from("workout_exercises").insert(
      workout.exercises.map((ex, idx) => ({
        id: ex.id,
        workout_id: workout.id,
        user_id: userId,
        exercise_id: ex.exerciseId,
        exercise_name: ex.exerciseName,
        primary_muscle: ex.primaryMuscle,
        sort_order: idx,
        rest_seconds: ex.restSeconds,
        notes: ex.notes,
      }))
    );

    const setRows = workout.exercises.flatMap((ex) =>
      ex.sets.map((s) => ({
        id: s.id,
        workout_exercise_id: ex.id,
        user_id: userId,
        set_number: s.setNumber,
        set_type: s.setType,
        weight_kg: s.weightKg,
        reps: s.reps,
        rpe: s.rpe,
        completed: s.completed,
        is_pr: s.isPr,
      }))
    );

    if (setRows.length > 0) {
      await supabase.from("workout_sets").insert(setRows);
    }
  }
}

export async function deleteSupabaseWorkout(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase.from("workouts").delete().eq("id", id).eq("user_id", userId);
}

export async function insertSupabasePRs(
  supabase: SupabaseClient,
  userId: string,
  prs: PersonalRecord[]
) {
  if (prs.length === 0) return;
  await supabase.from("personal_records").insert(
    prs.map((p) => ({
      id: p.id,
      user_id: userId,
      exercise_id: p.exerciseId,
      exercise_name: p.exerciseName,
      weight_kg: p.weightKg,
      reps: p.reps,
      estimated_1rm: p.estimated1Rm,
      achieved_at: p.achievedAt,
      workout_id: p.workoutId,
      source: p.source,
      notes: p.notes,
    }))
  );
}

export async function deleteSupabasePR(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase
    .from("personal_records")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
}

export async function upsertSupabaseGoal(
  supabase: SupabaseClient,
  userId: string,
  goal: Goal
) {
  await supabase.from("goals").upsert({
    id: goal.id,
    user_id: userId,
    title: goal.title,
    goal_type: goal.goalType,
    exercise_id: goal.exerciseId,
    exercise_name: goal.exerciseName,
    start_value: goal.startValue,
    target_value: goal.targetValue,
    unit: goal.unit,
    deadline: goal.deadline,
    status: goal.status,
    completed_at: goal.completedAt,
  });
}

export async function deleteSupabaseGoal(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase.from("goals").delete().eq("id", id).eq("user_id", userId);
}

export async function upsertSupabaseDailyActivity(
  supabase: SupabaseClient,
  userId: string,
  log: DailyActivityLog
) {
  await supabase.from("daily_activity_logs").upsert(
    {
      id: log.id,
      user_id: userId,
      logged_date: log.loggedDate,
      steps: log.steps,
      active_minutes: log.activeMinutes,
      calories_burned: log.caloriesBurned,
      calories_intake: log.caloriesIntake,
      water_ml: log.waterMl,
      notes: log.notes,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,logged_date" }
  );
}

export async function upsertSupabaseNote(
  supabase: SupabaseClient,
  userId: string,
  note: WorkoutNote
) {
  await supabase.from("workout_notes").upsert({
    id: note.id,
    user_id: userId,
    note_date: note.noteDate,
    title: note.title,
    content: note.content,
    tag: note.tag,
    updated_at: new Date().toISOString(),
  });
}

export async function deleteSupabaseNote(
  supabase: SupabaseClient,
  userId: string,
  id: string
) {
  await supabase
    .from("workout_notes")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
}
