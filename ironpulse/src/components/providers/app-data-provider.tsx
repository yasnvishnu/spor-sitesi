"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { BUILTIN_EXERCISES } from "@/lib/data/exercises";
import { buildExplicitSampleData } from "@/lib/data/program-templates";
import {
  calculateEpley1RM,
  computeGoalProgress,
  todayISO,
} from "@/lib/fitness-math";
import {
  createEmptyVault,
  getLocalSession,
  loadActiveWorkoutDraft,
  loadLocalVault,
  saveActiveWorkoutDraft,
  saveLocalVault,
  setLocalSession,
  signInGuestLocal,
  signInLocal,
  signUpLocal,
} from "@/lib/storage/local-store";
import {
  deleteSupabaseCustomExercise,
  deleteSupabaseGoal,
  deleteSupabaseMeasurement,
  deleteSupabaseNote,
  deleteSupabasePR,
  deleteSupabaseProgram,
  deleteSupabaseWeightLog,
  deleteSupabaseWorkout,
  fetchSupabaseVault,
  insertSupabasePRs,
  saveSupabaseProgram,
  saveSupabaseWorkout,
  setSupabaseActiveProgram,
  upsertSupabaseCustomExercise,
  upsertSupabaseDailyActivity,
  upsertSupabaseGoal,
  upsertSupabaseMeasurement,
  upsertSupabaseNote,
  upsertSupabaseProfile,
  upsertSupabaseWeightLog,
} from "@/lib/storage/supabase-store";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { downloadTextFile, uid } from "@/lib/utils";
import type {
  ActiveWorkoutDraft,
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
  WorkoutExercise,
  WorkoutNote,
  WorkoutProgram,
} from "@/types/fitness";

interface RestTimerState {
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
  label: string;
}

interface AppDataContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  dataLoading: boolean;
  backendMode: "supabase" | "local";
  vault: UserVaultData;
  allExercises: Exercise[];
  activeProgram: WorkoutProgram | null;
  activeDraft: ActiveWorkoutDraft | null;
  elapsedSeconds: number;
  restTimer: RestTimerState | null;

  // Auth
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error?: string }>;
  signInGuest: () => void;
  signOut: () => Promise<void>;

  // Profile & Theme
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  toggleTheme: () => Promise<void>;

  // Weight & Measurements
  upsertWeightLog: (input: {
    loggedDate: string;
    weightKg: number;
    bodyFatPct: number | null;
    note?: string | null;
  }) => Promise<void>;
  deleteWeightLog: (id: string) => Promise<void>;
  upsertMeasurement: (input: {
    id?: string;
    loggedDate: string;
    waistCm: number | null;
    chestCm: number | null;
    armCm: number | null;
    thighCm: number | null;
    hipCm: number | null;
    note?: string | null;
  }) => Promise<void>;
  deleteMeasurement: (id: string) => Promise<void>;

  // Exercises
  saveCustomExercise: (
    input: Omit<Exercise, "id" | "userId" | "isCustom"> & { id?: string }
  ) => Promise<Exercise>;
  deleteCustomExercise: (id: string) => Promise<void>;

  // Programs
  saveProgram: (program: WorkoutProgram) => Promise<void>;
  duplicateProgram: (programId: string) => Promise<void>;
  deleteProgram: (programId: string) => Promise<void>;
  setActiveProgram: (programId: string | null) => Promise<void>;

  // Active & Completed Workouts
  startBlankWorkout: (title?: string) => void;
  startWorkoutFromProgramDay: (programId: string, dayId: string) => void;
  repeatWorkout: (workout: Workout) => void;
  updateActiveDraft: (
    updater: (prev: ActiveWorkoutDraft) => ActiveWorkoutDraft
  ) => void;
  togglePauseWorkout: () => void;
  discardActiveWorkout: () => void;
  finishActiveWorkout: () => Promise<{
    workout: Workout;
    newPRs: PersonalRecord[];
  } | null>;
  updateCompletedWorkout: (workout: Workout) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  getPreviousExercisePerformance: (
    exerciseId: string
  ) => { date: string; sets: { weightKg: number; reps: number }[] } | null;

  // Rest timer
  startRestTimer: (seconds: number, label?: string) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  toggleRestTimer: () => void;
  stopRestTimer: () => void;

  // PRs
  addManualPR: (input: {
    exerciseId: string;
    weightKg: number;
    reps: number;
    achievedAt: string;
    notes?: string | null;
  }) => Promise<{ pr: PersonalRecord; isNewBest: boolean }>;
  deletePR: (id: string) => Promise<void>;

  // Goals
  saveGoal: (goal: Omit<Goal, "id" | "createdAt"> & { id?: string }) => Promise<void>;
  updateGoalStatus: (
    id: string,
    status: "active" | "completed" | "archived"
  ) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  // Daily Activity & Notes
  upsertDailyActivity: (
    loggedDate: string,
    patch: Partial<Omit<DailyActivityLog, "id" | "loggedDate" | "updatedAt">>
  ) => Promise<void>;
  quickAddWater: (ml: number) => Promise<void>;
  saveWorkoutNote: (
    input: Omit<WorkoutNote, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => Promise<void>;
  deleteWorkoutNote: (id: string) => Promise<void>;

  // Backup & Data Portability
  exportJsonBackup: () => void;
  exportCsvReport: () => void;
  importJsonBackup: (jsonText: string) => Promise<{ error?: string }>;
  loadSampleData: () => Promise<void>;
  resetAllData: () => Promise<void>;
}

const emptyFallbackUser: AuthUser = {
  id: "pending",
  email: "",
  fullName: "Sporcu",
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

function playTimerChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

function parseFirstRepTarget(repsStr: string): number {
  const match = repsStr.match(/\d+/);
  return match ? Math.max(1, parseInt(match[0], 10)) : 10;
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const supabaseEnabled = useMemo(() => isSupabaseConfigured(), []);
  const supabase = useMemo(
    () => (supabaseEnabled ? createSupabaseBrowserClient() : null),
    [supabaseEnabled]
  );

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [vault, setVault] = useState<UserVaultData>(() =>
    createEmptyVault(emptyFallbackUser)
  );
  const [activeDraft, setActiveDraft] = useState<ActiveWorkoutDraft | null>(
    null
  );
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [restTimer, setRestTimer] = useState<RestTimerState | null>(null);

  const vaultRef = useRef(vault);
  const userRef = useRef(user);

  useEffect(() => {
    vaultRef.current = vault;
    userRef.current = user;
  }, [vault, user]);

  // Apply theme class to html element
  useEffect(() => {
    if (typeof document === "undefined") return;
    const html = document.documentElement;
    if (vault.profile.theme === "light") {
      html.classList.remove("dark");
      html.classList.add("light");
    } else {
      html.classList.remove("light");
      html.classList.add("dark");
    }
  }, [vault.profile.theme]);

  const hydrateUserVault = useCallback(
    async (authUser: AuthUser | null) => {
      if (!authUser) {
        setVault(createEmptyVault(emptyFallbackUser));
        setActiveDraft(null);
        setDataLoading(false);
        return;
      }

      setDataLoading(true);
      try {
        if (supabaseEnabled && supabase) {
          const loaded = await fetchSupabaseVault(supabase, authUser);
          setVault(loaded);
        } else {
          const loaded = loadLocalVault(authUser.id, authUser);
          setVault(loaded);
        }
        setActiveDraft(loadActiveWorkoutDraft(authUser.id));
      } finally {
        setDataLoading(false);
      }
    },
    [supabaseEnabled, supabase]
  );

  // Initial auth check
  useEffect(() => {
    let active = true;

    async function init() {
      if (supabaseEnabled && supabase) {
        const {
          data: { user: sbUser },
        } = await supabase.auth.getUser();
        if (!active) return;

        if (sbUser) {
          const mapped: AuthUser = {
            id: sbUser.id,
            email: sbUser.email ?? "",
            fullName:
              (sbUser.user_metadata?.full_name as string) ||
              sbUser.email?.split("@")[0] ||
              "Sporcu",
          };
          setUser(mapped);
          await hydrateUserVault(mapped);
        } else {
          setUser(null);
        }
        setAuthLoading(false);

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (!active) return;
          if (session?.user) {
            const mapped: AuthUser = {
              id: session.user.id,
              email: session.user.email ?? "",
              fullName:
                (session.user.user_metadata?.full_name as string) ||
                session.user.email?.split("@")[0] ||
                "Sporcu",
            };
            setUser(mapped);
            await hydrateUserVault(mapped);
          } else {
            setUser(null);
            await hydrateUserVault(null);
          }
        });

        return () => subscription.unsubscribe();
      } else {
        const localUser = getLocalSession();
        if (!active) return;
        setUser(localUser);
        if (localUser) {
          await hydrateUserVault(localUser);
        }
        setAuthLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [supabaseEnabled, supabase, hydrateUserVault]);

  // Persist local vault helper
  const commitVault = useCallback(
    (updater: (prev: UserVaultData) => UserVaultData) => {
      setVault((prev) => {
        const next = updater(prev);
        const currentUser = userRef.current;
        if (!supabaseEnabled && currentUser) {
          saveLocalVault(currentUser.id, next);
        }
        return next;
      });
    },
    [supabaseEnabled]
  );

  // Persist active workout draft
  useEffect(() => {
    if (user) {
      saveActiveWorkoutDraft(user.id, activeDraft);
    }
  }, [activeDraft, user]);

  // Elapsed workout timer
  useEffect(() => {
    if (!activeDraft || activeDraft.isPaused) return;
    const timer = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [activeDraft]);

  const elapsedSeconds = useMemo(() => {
    if (!activeDraft) return 0;
    const startMs = new Date(activeDraft.startedAt).getTime();
    if (activeDraft.isPaused && activeDraft.lastResumedAt) {
      const activeUntilPause =
        new Date(activeDraft.lastResumedAt).getTime() - startMs;
      return Math.max(
        0,
        Math.floor((activeUntilPause - activeDraft.pausedDurationMs) / 1000)
      );
    }
    return Math.max(
      0,
      Math.floor((nowTick - startMs - activeDraft.pausedDurationMs) / 1000)
    );
  }, [activeDraft, nowTick]);

  // Rest timer countdown
  useEffect(() => {
    if (!restTimer || !restTimer.running) return;
    const id = setInterval(() => {
      setRestTimer((prev) => {
        if (!prev || !prev.running) return prev;
        if (prev.remainingSeconds <= 1) {
          playTimerChime();
          toast.success("Dinlenme süresi bitti! Sıradaki sete hazır ol.", {
            description: prev.label,
          });
          return { ...prev, remainingSeconds: 0, running: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [restTimer]);

  // Derived lists
  const allExercises = useMemo(
    () => [...BUILTIN_EXERCISES, ...vault.customExercises],
    [vault.customExercises]
  );

  const activeProgram = useMemo(() => {
    if (!vault.programs.length) return null;
    return (
      vault.programs.find((p) => p.isActive) ||
      vault.programs.find((p) => p.id === vault.profile.activeProgramId) ||
      null
    );
  }, [vault.programs, vault.profile.activeProgramId]);

  // --- AUTH ACTIONS ---
  const signIn = useCallback(
    async (email: string, password: string) => {
      if (supabaseEnabled && supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) return { error: error.message };
        return {};
      }
      const res = await signInLocal({ email, password });
      if (res.error || !res.user) return { error: res.error };
      setUser(res.user);
      await hydrateUserVault(res.user);
      return {};
    },
    [supabaseEnabled, supabase, hydrateUserVault]
  );

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (supabaseEnabled && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (error) return { error: error.message };
        if (data.user && !data.session) {
          return {
            error:
              "Kayıt oluşturuldu! Devam etmek için e-postanıza gelen doğrulama bağlantısını onaylayın.",
          };
        }
        return {};
      }
      const res = await signUpLocal({ email, password, fullName });
      if (res.error || !res.user) return { error: res.error };
      setUser(res.user);
      await hydrateUserVault(res.user);
      return {};
    },
    [supabaseEnabled, supabase, hydrateUserVault]
  );

  const signInGuest = useCallback(() => {
    const guest = signInGuestLocal();
    setUser(guest);
    void hydrateUserVault(guest);
  }, [hydrateUserVault]);

  const signOut = useCallback(async () => {
    if (supabaseEnabled && supabase) {
      await supabase.auth.signOut();
    } else {
      setLocalSession(null);
    }
    setUser(null);
    setActiveDraft(null);
    setRestTimer(null);
    setVault(createEmptyVault(emptyFallbackUser));
  }, [supabaseEnabled, supabase]);

  // --- PROFILE & THEME ---
  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      const nextProfile: UserProfile = {
        ...vaultRef.current.profile,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      commitVault((prev) => ({ ...prev, profile: nextProfile }));
      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseProfile(supabase, nextProfile);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const toggleTheme = useCallback(async () => {
    const nextTheme = vaultRef.current.profile.theme === "dark" ? "light" : "dark";
    await updateProfile({ theme: nextTheme });
  }, [updateProfile]);

  // --- WEIGHT & MEASUREMENTS ---
  const upsertWeightLog = useCallback(
    async (input: {
      loggedDate: string;
      weightKg: number;
      bodyFatPct: number | null;
      note?: string | null;
    }) => {
      const existing = vaultRef.current.weightLogs.find(
        (w) => w.loggedDate === input.loggedDate
      );
      const record: WeightLog = {
        id: existing?.id ?? uid(),
        loggedDate: input.loggedDate,
        weightKg: Math.round(input.weightKg * 10) / 10,
        bodyFatPct: input.bodyFatPct,
        note: input.note ?? null,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };

      commitVault((prev) => {
        const filtered = prev.weightLogs.filter(
          (w) => w.loggedDate !== input.loggedDate
        );
        const nextLogs = [record, ...filtered].sort((a, b) =>
          b.loggedDate.localeCompare(a.loggedDate)
        );
        const startWeight =
          prev.profile.startWeightKg ??
          nextLogs[nextLogs.length - 1]?.weightKg ??
          record.weightKg;
        return {
          ...prev,
          weightLogs: nextLogs,
          profile: {
            ...prev.profile,
            startWeightKg: startWeight,
          },
        };
      });

      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseWeightLog(supabase, userRef.current.id, record);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const deleteWeightLog = useCallback(
    async (id: string) => {
      commitVault((prev) => ({
        ...prev,
        weightLogs: prev.weightLogs.filter((w) => w.id !== id),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabaseWeightLog(supabase, userRef.current.id, id);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const upsertMeasurement = useCallback(
    async (input: {
      id?: string;
      loggedDate: string;
      waistCm: number | null;
      chestCm: number | null;
      armCm: number | null;
      thighCm: number | null;
      hipCm: number | null;
      note?: string | null;
    }) => {
      const existing = input.id
        ? vaultRef.current.measurements.find((m) => m.id === input.id)
        : undefined;
      const entry: BodyMeasurement = {
        id: existing?.id ?? uid(),
        loggedDate: input.loggedDate,
        waistCm: input.waistCm,
        chestCm: input.chestCm,
        armCm: input.armCm,
        thighCm: input.thighCm,
        hipCm: input.hipCm,
        note: input.note ?? null,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };

      commitVault((prev) => ({
        ...prev,
        measurements: [
          entry,
          ...prev.measurements.filter((m) => m.id !== entry.id),
        ].sort((a, b) => b.loggedDate.localeCompare(a.loggedDate)),
      }));

      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseMeasurement(supabase, userRef.current.id, entry);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const deleteMeasurement = useCallback(
    async (id: string) => {
      commitVault((prev) => ({
        ...prev,
        measurements: prev.measurements.filter((m) => m.id !== id),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabaseMeasurement(supabase, userRef.current.id, id);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  // --- CUSTOM EXERCISES ---
  const saveCustomExercise = useCallback(
    async (
      input: Omit<Exercise, "id" | "userId" | "isCustom"> & { id?: string }
    ) => {
      const exercise: Exercise = {
        ...input,
        id: input.id ?? uid(),
        userId: userRef.current?.id ?? "local",
        isCustom: true,
      };
      commitVault((prev) => ({
        ...prev,
        customExercises: [
          exercise,
          ...prev.customExercises.filter((e) => e.id !== exercise.id),
        ],
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseCustomExercise(
          supabase,
          userRef.current.id,
          exercise
        );
      }
      return exercise;
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const deleteCustomExercise = useCallback(
    async (id: string) => {
      commitVault((prev) => ({
        ...prev,
        customExercises: prev.customExercises.filter((e) => e.id !== id),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabaseCustomExercise(supabase, userRef.current.id, id);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  // --- PROGRAMS ---
  const saveProgram = useCallback(
    async (program: WorkoutProgram) => {
      const normalized: WorkoutProgram = {
        ...program,
        updatedAt: new Date().toISOString(),
      };
      commitVault((prev) => {
        const others = prev.programs
          .filter((p) => p.id !== normalized.id)
          .map((p) => (normalized.isActive ? { ...p, isActive: false } : p));
        return {
          ...prev,
          programs: [normalized, ...others],
          profile: normalized.isActive
            ? { ...prev.profile, activeProgramId: normalized.id }
            : prev.profile,
        };
      });
      if (supabaseEnabled && supabase && userRef.current) {
        await saveSupabaseProgram(supabase, userRef.current.id, normalized);
        if (normalized.isActive) {
          await setSupabaseActiveProgram(
            supabase,
            userRef.current.id,
            normalized.id
          );
        }
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const duplicateProgram = useCallback(
    async (programId: string) => {
      const src = vaultRef.current.programs.find((p) => p.id === programId);
      if (!src) return;
      const now = new Date().toISOString();
      const copy: WorkoutProgram = {
        ...src,
        id: uid(),
        name: `${src.name} (Kopya)`,
        isActive: false,
        createdAt: now,
        updatedAt: now,
        days: src.days.map((d) => ({
          ...d,
          id: uid(),
          exercises: d.exercises.map((ex) => ({ ...ex, id: uid() })),
        })),
      };
      await saveProgram(copy);
    },
    [saveProgram]
  );

  const deleteProgram = useCallback(
    async (programId: string) => {
      commitVault((prev) => ({
        ...prev,
        programs: prev.programs.filter((p) => p.id !== programId),
        profile:
          prev.profile.activeProgramId === programId
            ? { ...prev.profile, activeProgramId: null }
            : prev.profile,
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabaseProgram(supabase, userRef.current.id, programId);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const setActiveProgram = useCallback(
    async (programId: string | null) => {
      commitVault((prev) => ({
        ...prev,
        programs: prev.programs.map((p) => ({
          ...p,
          isActive: p.id === programId,
        })),
        profile: { ...prev.profile, activeProgramId: programId },
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await setSupabaseActiveProgram(supabase, userRef.current.id, programId);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  // --- WORKOUT TRACKING ---
  const getPreviousExercisePerformance = useCallback(
    (exerciseId: string) => {
      const sorted = [...vaultRef.current.workouts].sort((a, b) =>
        b.startedAt.localeCompare(a.startedAt)
      );
      for (const w of sorted) {
        const match = w.exercises.find((e) => e.exerciseId === exerciseId);
        if (match && match.sets.some((s) => s.completed)) {
          return {
            date: w.startedAt.slice(0, 10),
            sets: match.sets
              .filter((s) => s.completed)
              .map((s) => ({ weightKg: s.weightKg, reps: s.reps })),
          };
        }
      }
      return null;
    },
    []
  );

  const startBlankWorkout = useCallback((title = "Serbest Antrenman") => {
    const now = new Date().toISOString();
    setActiveDraft({
      title,
      programId: null,
      programDayId: null,
      startedAt: now,
      pausedDurationMs: 0,
      lastResumedAt: null,
      isPaused: false,
      notes: "",
      exercises: [],
    });
  }, []);

  const startWorkoutFromProgramDay = useCallback(
    (programId: string, dayId: string) => {
      const program = vaultRef.current.programs.find((p) => p.id === programId);
      const day = program?.days.find((d) => d.id === dayId);
      if (!program || !day) return;

      const exercises: WorkoutExercise[] = day.exercises.map((pe, idx) => {
        const lib = [...BUILTIN_EXERCISES, ...vaultRef.current.customExercises].find(
          (e) => e.id === pe.exerciseId
        );
        const prevPerf = getPreviousExercisePerformance(pe.exerciseId);
        const defaultReps = parseFirstRepTarget(pe.targetReps);

        return {
          id: uid(),
          exerciseId: pe.exerciseId,
          exerciseName: pe.exerciseName,
          primaryMuscle: (lib?.primaryMuscle ?? "Diğer") as MuscleGroup,
          sortOrder: idx,
          restSeconds: pe.restSeconds || 90,
          notes: pe.notes ?? null,
          sets: Array.from({ length: Math.max(1, pe.targetSets) }, (_, sIdx) => ({
            id: uid(),
            setNumber: sIdx + 1,
            setType: "working",
            weightKg:
              prevPerf?.sets[sIdx]?.weightKg ??
              pe.targetWeightKg ??
              0,
            reps: prevPerf?.sets[sIdx]?.reps ?? defaultReps,
            rpe: null,
            completed: false,
            isPr: false,
          })),
        };
      });

      setActiveDraft({
        title: day.name,
        programId: program.id,
        programDayId: day.id,
        startedAt: new Date().toISOString(),
        pausedDurationMs: 0,
        lastResumedAt: null,
        isPaused: false,
        notes: "",
        exercises,
      });
    },
    [getPreviousExercisePerformance]
  );

  const repeatWorkout = useCallback((workout: Workout) => {
    setActiveDraft({
      title: workout.title,
      programId: workout.programId,
      programDayId: workout.programDayId,
      startedAt: new Date().toISOString(),
      pausedDurationMs: 0,
      lastResumedAt: null,
      isPaused: false,
      notes: "",
      exercises: workout.exercises.map((ex, idx) => ({
        ...ex,
        id: uid(),
        sortOrder: idx,
        sets: ex.sets.map((s, sIdx) => ({
          ...s,
          id: uid(),
          setNumber: sIdx + 1,
          completed: false,
          isPr: false,
        })),
      })),
    });
  }, []);

  const updateActiveDraft = useCallback(
    (updater: (prev: ActiveWorkoutDraft) => ActiveWorkoutDraft) => {
      setActiveDraft((prev) => (prev ? updater(prev) : prev));
    },
    []
  );

  const togglePauseWorkout = useCallback(() => {
    setActiveDraft((prev) => {
      if (!prev) return prev;
      if (!prev.isPaused) {
        return {
          ...prev,
          isPaused: true,
          lastResumedAt: new Date().toISOString(),
        };
      }
      const pauseDelta = prev.lastResumedAt
        ? Date.now() - new Date(prev.lastResumedAt).getTime()
        : 0;
      return {
        ...prev,
        isPaused: false,
        pausedDurationMs: prev.pausedDurationMs + pauseDelta,
        lastResumedAt: null,
      };
    });
  }, []);

  const discardActiveWorkout = useCallback(() => {
    setActiveDraft(null);
    setRestTimer(null);
  }, []);

  const finishActiveWorkout = useCallback(async () => {
    const draft = activeDraft;
    if (!draft) return null;

    const workoutId = uid();
    const endedAt = new Date().toISOString();
    const achievedDate = endedAt.slice(0, 10);

    // Compute best existing PR per exercise
    const existingBestByEx: Record<
      string,
      { best1Rm: number; maxWeight: number }
    > = {};
    for (const pr of vaultRef.current.personalRecords) {
      const cur = existingBestByEx[pr.exerciseId] ?? {
        best1Rm: 0,
        maxWeight: 0,
      };
      existingBestByEx[pr.exerciseId] = {
        best1Rm: Math.max(cur.best1Rm, pr.estimated1Rm),
        maxWeight: Math.max(cur.maxWeight, pr.weightKg),
      };
    }

    const newPRs: PersonalRecord[] = [];
    const exercisesWithPRFlags: WorkoutExercise[] = draft.exercises.map(
      (ex, idx) => {
        let bestCandidateSetId: string | null = null;
        let bestCandidate1Rm = 0;
        let bestCandidateWeight = 0;
        let bestCandidateReps = 0;

        const prev = existingBestByEx[ex.exerciseId] ?? {
          best1Rm: 0,
          maxWeight: 0,
        };

        for (const s of ex.sets) {
          if (!s.completed || s.weightKg <= 0 || s.reps <= 0) continue;
          const e1rm = calculateEpley1RM(s.weightKg, s.reps);
          const beats1Rm = e1rm > Math.max(prev.best1Rm, bestCandidate1Rm);
          const beatsWeight =
            s.weightKg > Math.max(prev.maxWeight, bestCandidateWeight);
          if (beats1Rm || beatsWeight) {
            if (
              e1rm >= bestCandidate1Rm ||
              s.weightKg > bestCandidateWeight
            ) {
              bestCandidateSetId = s.id;
              bestCandidate1Rm = e1rm;
              bestCandidateWeight = s.weightKg;
              bestCandidateReps = s.reps;
            }
          }
        }

        if (bestCandidateSetId) {
          newPRs.push({
            id: uid(),
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            weightKg: bestCandidateWeight,
            reps: bestCandidateReps,
            estimated1Rm: bestCandidate1Rm,
            achievedAt: achievedDate,
            workoutId,
            source: "workout",
            notes: null,
          });
        }

        return {
          ...ex,
          sortOrder: idx,
          sets: ex.sets.map((s) => ({
            ...s,
            isPr: s.id === bestCandidateSetId,
          })),
        };
      }
    );

    let totalSets = 0;
    let totalReps = 0;
    let totalVolumeKg = 0;
    for (const ex of exercisesWithPRFlags) {
      for (const s of ex.sets) {
        if (!s.completed) continue;
        totalSets += 1;
        totalReps += s.reps;
        totalVolumeKg += s.weightKg * s.reps;
      }
    }

    const workout: Workout = {
      id: workoutId,
      title: draft.title.trim() || "Antrenman",
      programId: draft.programId,
      programDayId: draft.programDayId,
      startedAt: draft.startedAt,
      endedAt,
      durationSeconds: Math.max(1, elapsedSeconds),
      totalSets,
      totalReps,
      totalVolumeKg: Math.round(totalVolumeKg * 10) / 10,
      notes: draft.notes.trim() ? draft.notes.trim() : null,
      exercises: exercisesWithPRFlags,
    };

    commitVault((prev) => {
      const nextWorkouts = [workout, ...prev.workouts];
      const nextPRs = [...newPRs, ...prev.personalRecords];
      const latestWeight =
        prev.weightLogs[0]?.weightKg ?? prev.profile.startWeightKg ?? null;

      // Auto-mark goals completed if met
      const updatedGoals = prev.goals.map((g) => {
        if (g.status !== "active") return g;
        const evalRes = computeGoalProgress(g, {
          latestWeightKg: latestWeight,
          prs: nextPRs,
          workouts: nextWorkouts,
        });
        if (evalRes.isAchieved) {
          return {
            ...g,
            status: "completed" as const,
            completedAt: achievedDate,
          };
        }
        return g;
      });

      return {
        ...prev,
        workouts: nextWorkouts,
        personalRecords: nextPRs,
        goals: updatedGoals,
      };
    });

    if (supabaseEnabled && supabase && userRef.current) {
      await saveSupabaseWorkout(supabase, userRef.current.id, workout);
      if (newPRs.length > 0) {
        await insertSupabasePRs(supabase, userRef.current.id, newPRs);
      }
    }

    setActiveDraft(null);
    setRestTimer(null);

    if (newPRs.length > 0) {
      toast.success(`Tebrikler! ${newPRs.length} yeni PR kırdın!`, {
        description: newPRs
          .map((p) => `${p.exerciseName}: ${p.weightKg} kg × ${p.reps}`)
          .join(" • "),
      });
    } else {
      toast.success("Antrenman kaydedildi!");
    }

    return { workout, newPRs };
  }, [activeDraft, elapsedSeconds, commitVault, supabaseEnabled, supabase]);

  const updateCompletedWorkout = useCallback(
    async (workout: Workout) => {
      commitVault((prev) => ({
        ...prev,
        workouts: prev.workouts.map((w) => (w.id === workout.id ? workout : w)),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await saveSupabaseWorkout(supabase, userRef.current.id, workout);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const deleteWorkout = useCallback(
    async (id: string) => {
      commitVault((prev) => ({
        ...prev,
        workouts: prev.workouts.filter((w) => w.id !== id),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabaseWorkout(supabase, userRef.current.id, id);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  // --- REST TIMER ---
  const startRestTimer = useCallback(
    (seconds: number, label = "Set Arası Dinlenme") => {
      const safe = Math.max(5, Math.round(seconds));
      setRestTimer({
        totalSeconds: safe,
        remainingSeconds: safe,
        running: true,
        label,
      });
    },
    []
  );

  const adjustRestTimer = useCallback((deltaSeconds: number) => {
    setRestTimer((prev) => {
      if (!prev) return prev;
      const nextRem = Math.max(0, prev.remainingSeconds + deltaSeconds);
      return {
        ...prev,
        totalSeconds: Math.max(prev.totalSeconds, nextRem),
        remainingSeconds: nextRem,
      };
    });
  }, []);

  const toggleRestTimer = useCallback(() => {
    setRestTimer((prev) =>
      prev ? { ...prev, running: !prev.running } : prev
    );
  }, []);

  const stopRestTimer = useCallback(() => {
    setRestTimer(null);
  }, []);

  // --- PERSONAL RECORDS ---
  const addManualPR = useCallback(
    async (input: {
      exerciseId: string;
      weightKg: number;
      reps: number;
      achievedAt: string;
      notes?: string | null;
    }) => {
      const ex = [
        ...BUILTIN_EXERCISES,
        ...vaultRef.current.customExercises,
      ].find((e) => e.id === input.exerciseId);
      const exerciseName = ex?.name ?? input.exerciseId;
      const estimated1Rm = calculateEpley1RM(input.weightKg, input.reps);

      const prevBest = vaultRef.current.personalRecords
        .filter((p) => p.exerciseId === input.exerciseId)
        .reduce((max, p) => Math.max(max, p.estimated1Rm), 0);

      const pr: PersonalRecord = {
        id: uid(),
        exerciseId: input.exerciseId,
        exerciseName,
        weightKg: input.weightKg,
        reps: input.reps,
        estimated1Rm,
        achievedAt: input.achievedAt,
        workoutId: null,
        source: "manual",
        notes: input.notes ?? null,
      };

      const isNewBest = estimated1Rm > prevBest;
      commitVault((prev) => ({
        ...prev,
        personalRecords: [pr, ...prev.personalRecords],
      }));

      if (supabaseEnabled && supabase && userRef.current) {
        await insertSupabasePRs(supabase, userRef.current.id, [pr]);
      }

      if (isNewBest) {
        toast.success(`Yeni ${exerciseName} PR!`, {
          description: `${input.weightKg} kg × ${input.reps} tekrar (Tahmini 1RM: ${estimated1Rm} kg)`,
        });
      }

      return { pr, isNewBest };
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const deletePR = useCallback(
    async (id: string) => {
      commitVault((prev) => ({
        ...prev,
        personalRecords: prev.personalRecords.filter((p) => p.id !== id),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabasePR(supabase, userRef.current.id, id);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  // --- GOALS ---
  const saveGoal = useCallback(
    async (input: Omit<Goal, "id" | "createdAt"> & { id?: string }) => {
      const existing = input.id
        ? vaultRef.current.goals.find((g) => g.id === input.id)
        : undefined;
      const goal: Goal = {
        ...input,
        id: existing?.id ?? uid(),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      commitVault((prev) => ({
        ...prev,
        goals: [goal, ...prev.goals.filter((g) => g.id !== goal.id)],
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseGoal(supabase, userRef.current.id, goal);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const updateGoalStatus = useCallback(
    async (id: string, status: "active" | "completed" | "archived") => {
      const target = vaultRef.current.goals.find((g) => g.id === id);
      if (!target) return;
      const updated: Goal = {
        ...target,
        status,
        completedAt: status === "completed" ? todayISO() : null,
      };
      commitVault((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => (g.id === id ? updated : g)),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseGoal(supabase, userRef.current.id, updated);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      commitVault((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabaseGoal(supabase, userRef.current.id, id);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  // --- DAILY ACTIVITY & NOTES ---
  const upsertDailyActivity = useCallback(
    async (
      loggedDate: string,
      patch: Partial<Omit<DailyActivityLog, "id" | "loggedDate" | "updatedAt">>
    ) => {
      const existing = vaultRef.current.dailyActivities.find(
        (a) => a.loggedDate === loggedDate
      );
      const entry: DailyActivityLog = {
        id: existing?.id ?? uid(),
        loggedDate,
        steps: patch.steps ?? existing?.steps ?? 0,
        activeMinutes: patch.activeMinutes ?? existing?.activeMinutes ?? 0,
        caloriesBurned: patch.caloriesBurned ?? existing?.caloriesBurned ?? 0,
        caloriesIntake:
          patch.caloriesIntake !== undefined
            ? patch.caloriesIntake
            : (existing?.caloriesIntake ?? null),
        waterMl: patch.waterMl ?? existing?.waterMl ?? 0,
        notes:
          patch.notes !== undefined ? patch.notes : (existing?.notes ?? null),
        updatedAt: new Date().toISOString(),
      };

      commitVault((prev) => ({
        ...prev,
        dailyActivities: [
          entry,
          ...prev.dailyActivities.filter((a) => a.loggedDate !== loggedDate),
        ].sort((a, b) => b.loggedDate.localeCompare(a.loggedDate)),
      }));

      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseDailyActivity(
          supabase,
          userRef.current.id,
          entry
        );
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const quickAddWater = useCallback(
    async (ml: number) => {
      const today = todayISO();
      const existing = vaultRef.current.dailyActivities.find(
        (a) => a.loggedDate === today
      );
      const nextWater = Math.max(0, (existing?.waterMl ?? 0) + ml);
      await upsertDailyActivity(today, { waterMl: nextWater });
    },
    [upsertDailyActivity]
  );

  const saveWorkoutNote = useCallback(
    async (
      input: Omit<WorkoutNote, "id" | "createdAt" | "updatedAt"> & {
        id?: string;
      }
    ) => {
      const now = new Date().toISOString();
      const existing = input.id
        ? vaultRef.current.workoutNotes.find((n) => n.id === input.id)
        : undefined;
      const note: WorkoutNote = {
        ...input,
        id: existing?.id ?? uid(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      commitVault((prev) => ({
        ...prev,
        workoutNotes: [
          note,
          ...prev.workoutNotes.filter((n) => n.id !== note.id),
        ].sort((a, b) => b.noteDate.localeCompare(a.noteDate)),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await upsertSupabaseNote(supabase, userRef.current.id, note);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  const deleteWorkoutNote = useCallback(
    async (id: string) => {
      commitVault((prev) => ({
        ...prev,
        workoutNotes: prev.workoutNotes.filter((n) => n.id !== id),
      }));
      if (supabaseEnabled && supabase && userRef.current) {
        await deleteSupabaseNote(supabase, userRef.current.id, id);
      }
    },
    [commitVault, supabaseEnabled, supabase]
  );

  // --- EXPORT / IMPORT / RESET ---
  const exportJsonBackup = useCallback(() => {
    const payload = {
      app: "IronPulse",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: vaultRef.current,
    };
    downloadTextFile(
      `ironpulse-yedek-${todayISO()}.json`,
      JSON.stringify(payload, null, 2)
    );
    toast.success("JSON yedeği indirildi.");
  }, []);

  const exportCsvReport = useCallback(() => {
    const rows = [
      ["Tip", "Tarih", "Başlık/Hareket", "Değer", "Detay"],
      ...vaultRef.current.weightLogs.map((w) => [
        "Kilo",
        w.loggedDate,
        "Vücut Ağırlığı",
        `${w.weightKg} kg`,
        w.note ?? "",
      ]),
      ...vaultRef.current.personalRecords.map((p) => [
        "PR",
        p.achievedAt,
        p.exerciseName,
        `${p.weightKg} kg x ${p.reps}`,
        `1RM: ${p.estimated1Rm} kg`,
      ]),
      ...vaultRef.current.workouts.map((w) => [
        "Antrenman",
        w.startedAt.slice(0, 10),
        w.title,
        `${w.totalVolumeKg} kg hacim`,
        `${w.totalSets} set / ${w.totalReps} tekrar`,
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    downloadTextFile(
      `ironpulse-rapor-${todayISO()}.csv`,
      "\uFEFF" + csv,
      "text/csv;charset=utf-8"
    );
    toast.success("CSV raporu indirildi.");
  }, []);

  const importJsonBackup = useCallback(
    async (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as {
          data?: Partial<UserVaultData>;
        } & Partial<UserVaultData>;
        const incoming = parsed.data ?? parsed;
        if (
          !Array.isArray(incoming.weightLogs) &&
          !Array.isArray(incoming.workouts) &&
          !Array.isArray(incoming.programs)
        ) {
          return { error: "Geçersiz IronPulse yedek dosyası formatı." };
        }
        const currentUser = userRef.current ?? emptyFallbackUser;
        const base = createEmptyVault(currentUser);
        const merged: UserVaultData = {
          ...base,
          ...incoming,
          profile: {
            ...base.profile,
            ...(incoming.profile ?? {}),
            id: currentUser.id,
            email: currentUser.email || base.profile.email,
          },
        };
        commitVault(() => merged);
        toast.success("Yedek başarıyla geri yüklendi.");
        return {};
      } catch {
        return { error: "Dosya JSON formatında okunamadı." };
      }
    },
    [commitVault]
  );

  const loadSampleData = useCallback(async () => {
    const sample = buildExplicitSampleData(vaultRef.current.profile);
    commitVault((prev) => ({
      ...prev,
      ...sample,
      profile: sample.profile ?? prev.profile,
    }));

    if (supabaseEnabled && supabase && userRef.current) {
      const uidUser = userRef.current.id;
      if (sample.profile) await upsertSupabaseProfile(supabase, sample.profile);
      for (const w of sample.weightLogs ?? []) {
        await upsertSupabaseWeightLog(supabase, uidUser, w);
      }
      for (const m of sample.measurements ?? []) {
        await upsertSupabaseMeasurement(supabase, uidUser, m);
      }
      for (const p of sample.programs ?? []) {
        await saveSupabaseProgram(supabase, uidUser, p);
      }
      for (const wk of sample.workouts ?? []) {
        await saveSupabaseWorkout(supabase, uidUser, wk);
      }
      if (sample.personalRecords?.length) {
        await insertSupabasePRs(supabase, uidUser, sample.personalRecords);
      }
      for (const g of sample.goals ?? []) {
        await upsertSupabaseGoal(supabase, uidUser, g);
      }
      for (const a of sample.dailyActivities ?? []) {
        await upsertSupabaseDailyActivity(supabase, uidUser, a);
      }
      for (const n of sample.workoutNotes ?? []) {
        await upsertSupabaseNote(supabase, uidUser, n);
      }
    }

    toast.success("Örnek başlangıç verileri yüklendi.");
  }, [commitVault, supabaseEnabled, supabase]);

  const resetAllData = useCallback(async () => {
    const currentUser = userRef.current ?? emptyFallbackUser;
    const empty = createEmptyVault(currentUser);
    commitVault(() => empty);
    setActiveDraft(null);
    setRestTimer(null);
    if (supabaseEnabled && supabase && userRef.current) {
      const uidUser = userRef.current.id;
      await Promise.all([
        supabase.from("weight_logs").delete().eq("user_id", uidUser),
        supabase.from("body_measurements").delete().eq("user_id", uidUser),
        supabase.from("workout_programs").delete().eq("user_id", uidUser),
        supabase.from("workouts").delete().eq("user_id", uidUser),
        supabase.from("personal_records").delete().eq("user_id", uidUser),
        supabase.from("goals").delete().eq("user_id", uidUser),
        supabase.from("daily_activity_logs").delete().eq("user_id", uidUser),
        supabase.from("workout_notes").delete().eq("user_id", uidUser),
        supabase.from("exercises").delete().eq("user_id", uidUser),
      ]);
      await upsertSupabaseProfile(supabase, empty.profile);
    }
    toast.success("Tüm veriler sıfırlandı.");
  }, [commitVault, supabaseEnabled, supabase]);

  const value: AppDataContextValue = {
    user,
    authLoading,
    dataLoading,
    backendMode: supabaseEnabled ? "supabase" : "local",
    vault,
    allExercises,
    activeProgram,
    activeDraft,
    elapsedSeconds,
    restTimer,
    signIn,
    signUp,
    signInGuest,
    signOut,
    updateProfile,
    toggleTheme,
    upsertWeightLog,
    deleteWeightLog,
    upsertMeasurement,
    deleteMeasurement,
    saveCustomExercise,
    deleteCustomExercise,
    saveProgram,
    duplicateProgram,
    deleteProgram,
    setActiveProgram,
    startBlankWorkout,
    startWorkoutFromProgramDay,
    repeatWorkout,
    updateActiveDraft,
    togglePauseWorkout,
    discardActiveWorkout,
    finishActiveWorkout,
    updateCompletedWorkout,
    deleteWorkout,
    getPreviousExercisePerformance,
    startRestTimer,
    adjustRestTimer,
    toggleRestTimer,
    stopRestTimer,
    addManualPR,
    deletePR,
    saveGoal,
    updateGoalStatus,
    deleteGoal,
    upsertDailyActivity,
    quickAddWater,
    saveWorkoutNote,
    deleteWorkoutNote,
    exportJsonBackup,
    exportCsvReport,
    importJsonBackup,
    loadSampleData,
    resetAllData,
  };

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }
  return ctx;
}
