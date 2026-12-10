"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Dumbbell,
  Flame,
  History,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat,
  Search,
  Timer,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ExercisePickerDialog } from "@/components/exercises/exercise-picker-dialog";
import { AppShell } from "@/components/layout/app-shell";
import { useAppData } from "@/components/providers/app-data-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  calculateEpley1RM,
  formatDateTR,
  formatDuration,
  formatTimerMMSS,
  summarizeWorkout,
} from "@/lib/fitness-math";
import { formatNum, uid } from "@/lib/utils";
import type {
  Exercise,
  PersonalRecord,
  SetType,
  Workout,
  WorkoutExercise,
} from "@/types/fitness";

const SET_TYPE_LABELS: Record<SetType, string> = {
  working: "Normal",
  warmup: "Isınma",
  dropset: "Drop",
  failure: "Failure",
};

export default function WorkoutsPage() {
  const {
    vault,
    activeProgram,
    activeDraft,
    elapsedSeconds,
    restTimer,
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
  } = useAppData();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [replacementId, setReplacementId] = useState<string | null>(null);
  const [autoRestEnabled, setAutoRestEnabled] = useState(true);
  const [blankTitle, setBlankTitle] = useState("Serbest Antrenman");
  const [historyQuery, setHistoryQuery] = useState("");
  const [detailWorkout, setDetailWorkout] = useState<Workout | null>(null);
  const [editingNotes, setEditingNotes] = useState("");
  const [editingTitle, setEditingTitle] = useState("");
  const [isEditingDetail, setIsEditingDetail] = useState(false);
  const [celebrationPRs, setCelebrationPRs] = useState<PersonalRecord[] | null>(
    null
  );

  const [finishedWorkout, setFinishedWorkout] = useState<Workout | null>(null);
  const [savingWorkout, setSavingWorkout] = useState(false);

  // Best historical 1RM / Max weight per exercise for live PR indicator
  const historicalBestMap = useMemo(() => {
    const map: Record<string, { best1Rm: number; maxWeight: number }> = {};
    for (const pr of vault.personalRecords) {
      const cur = map[pr.exerciseId] ?? { best1Rm: 0, maxWeight: 0 };
      map[pr.exerciseId] = {
        best1Rm: Math.max(cur.best1Rm, pr.estimated1Rm),
        maxWeight: Math.max(cur.maxWeight, pr.weightKg),
      };
    }
    return map;
  }, [vault.personalRecords]);

  const liveSummary = useMemo(() => {
    if (!activeDraft) return { totalSets: 0, totalReps: 0, totalVolumeKg: 0 };
    return summarizeWorkout(activeDraft.exercises);
  }, [activeDraft]);

  const filteredHistory = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    const sorted = [...vault.workouts].sort((a, b) =>
      b.startedAt.localeCompare(a.startedAt)
    );
    if (!q) return sorted;
    return sorted.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.exercises.some((ex) => ex.exerciseName.toLowerCase().includes(q))
    );
  }, [vault.workouts, historyQuery]);

  function addExerciseToDraft(exercise: Exercise) {
    const prevPerf = getPreviousExercisePerformance(exercise.id);
    if (replacementId) {
      updateActiveDraft((prev) => ({ ...prev, exercises: prev.exercises.map((ex) =>
        ex.id !== replacementId || ex.sets.some((set) => set.completed) ? ex : {
          ...ex, exerciseId: exercise.id, exerciseName: exercise.name, primaryMuscle: exercise.primaryMuscle,
          notes: null, sets: ex.sets.map((set) => ({ ...set, weightKg: 0, rpe: null, isPr: false, completed: false }))
        }) }));
      setReplacementId(null);
      return;
    }
    const newEx: WorkoutExercise = {
      id: uid(),
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      primaryMuscle: exercise.primaryMuscle,
      sortOrder: activeDraft?.exercises.length ?? 0,
      restSeconds: 90,
      notes: null,
      sets: [
        {
          id: uid(),
          setNumber: 1,
          setType: "working",
          weightKg: prevPerf?.sets[0]?.weightKg ?? 0,
          reps: prevPerf?.sets[0]?.reps ?? 8,
          rpe: null,
          completed: false,
          isPr: false,
        },
      ],
    };

    updateActiveDraft((prev) => ({
      ...prev,
      exercises: [...prev.exercises, newEx],
    }));
  }

  function addSetToExercise(workoutExId: string) {
    updateActiveDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== workoutExId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        const prevPerf = getPreviousExercisePerformance(ex.exerciseId);
        const refSet = prevPerf?.sets[ex.sets.length];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: uid(),
              setNumber: ex.sets.length + 1,
              setType: "working",
              weightKg: last?.weightKg ?? refSet?.weightKg ?? 0,
              reps: last?.reps ?? refSet?.reps ?? 8,
              rpe: null,
              completed: false,
              isPr: false,
            },
          ],
        };
      }),
    }));
  }

  function removeSetFromExercise(workoutExId: string, setId: string) {
    updateActiveDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== workoutExId) return ex;
        const nextSets = ex.sets
          .filter((s) => s.id !== setId)
          .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...ex, sets: nextSets };
      }),
    }));
  }

  function updateSetField(
    workoutExId: string,
    setId: string,
    patch: Partial<{
      weightKg: number;
      reps: number;
      rpe: number | null;
      setType: SetType;
      completed: boolean;
    }>,
    exerciseRestSeconds?: number,
    exerciseName?: string
  ) {
    updateActiveDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== workoutExId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
        };
      }),
    }));

    if (patch.completed === true && autoRestEnabled && exerciseRestSeconds) {
      startRestTimer(exerciseRestSeconds, exerciseName || "Dinlenme");
    }
  }

  async function handleFinishWorkout() {
    if (!activeDraft || savingWorkout) return;
    if (activeDraft.exercises.length === 0) {
      toast.error("En az 1 hareket ekleyip set tamamlayın.");
      return;
    }
    const completedCount = activeDraft.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
      0
    );
    if (completedCount === 0) {
      toast.error("Kaydetmek için en az 1 seti tamamlandı olarak işaretleyin.");
      return;
    }

    setSavingWorkout(true);
    try {
      const res = await finishActiveWorkout();
      if (res) { setFinishedWorkout(res.workout); setCelebrationPRs(res.newPRs); }
    } finally { setSavingWorkout(false); }
  }

  function openWorkoutDetail(w: Workout) {
    setDetailWorkout(w);
    setEditingTitle(w.title);
    setEditingNotes(w.notes ?? "");
    setIsEditingDetail(false);
  }

  async function handleSaveWorkoutEdits() {
    if (!detailWorkout) return;
    const updated: Workout = {
      ...detailWorkout,
      title: editingTitle.trim() || detailWorkout.title,
      notes: editingNotes.trim() ? editingNotes.trim() : null,
    };
    await updateCompletedWorkout(updated);
    setDetailWorkout(updated);
    setIsEditingDetail(false);
    toast.success("Antrenman güncellendi.");
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-workouts space-y-6">
        {/* Page Header */}
        <div className="ip-v2-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="ip-v2-kicker"><span>02</span>ANTRENMAN / TAKİP</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Antrenman Takibi
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Canlı set & tekrar kaydı, dinlenme sayacı, önceki performans
              karşılaştırması ve otomatik PR tespiti.
            </p>
          </div>
          {!activeDraft ? (
            <Button onClick={() => startBlankWorkout(blankTitle)}>
              <Play className="h-4 w-4" />
              Yeni Antrenman Başlat
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" onClick={togglePauseWorkout}>
                {activeDraft.isPaused ? (
                  <>
                    <Play className="h-4 w-4" /> Devam Et
                  </>
                ) : (
                  <>
                    <Pause className="h-4 w-4" /> Duraklat
                  </>
                )}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  discardActiveWorkout();
                  toast.info("Aktif antrenman iptal edildi.");
                }}
              >
                İptal Et
              </Button>
              <Button onClick={handleFinishWorkout}>
                <Check className="h-4 w-4" /> Bitir & Kaydet
              </Button>
            </div>
          )}
        </div>

        <Tabs defaultValue={activeDraft ? "live" : "live"} className="w-full">
          <TabsList>
            <TabsTrigger value="live">
              <Flame className="h-3.5 w-3.5" />
              {activeDraft ? "Aktif Antrenman (Canlı)" : "Antrenman Başlat"}
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="h-3.5 w-3.5" />
              Geçmiş ({vault.workouts.length})
            </TabsTrigger>
          </TabsList>

          {/* LIVE WORKOUT OR LAUNCHER */}
          <TabsContent value="live" className="space-y-5">
            {!activeDraft ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Blank workout card */}
                <Card className="border-[var(--accent)]/30 bg-gradient-to-br from-[var(--surface)] to-[var(--accent-soft)]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Dumbbell className="h-5 w-5 text-[var(--accent)]" />
                      Serbest Antrenman Başlat
                    </CardTitle>
                    <CardDescription>
                      Sıfırdan bir oturum başlatın, kütüphaneden hareket ekleyin
                      ve setlerinizi kaydedin.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="workout-title-input">
                        Antrenman Başlığı
                      </Label>
                      <Input
                        id="workout-title-input"
                        value={blankTitle}
                        onChange={(e) => setBlankTitle(e.target.value)}
                        placeholder="Örn: Göğüs & Triceps, Tam Vücut..."
                      />
                    </div>
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={() => startBlankWorkout(blankTitle)}
                    >
                      <Play className="h-4 w-4" />
                      Antrenmanı Başlat
                    </Button>
                  </CardContent>
                </Card>

                {/* Launch from active program */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-[var(--accent)]" />
                      Aktif Programdan Başlat
                    </CardTitle>
                    <CardDescription>
                      {activeProgram
                        ? `${activeProgram.name} programındaki bir günü doğrudan yükleyin.`
                        : "Henüz aktif bir program seçilmemiş. Programlar sayfasından şablon ekleyebilirsiniz."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {activeProgram && activeProgram.days.length > 0 ? (
                      <div className="space-y-2.5">
                        {activeProgram.days
                          .filter((d) => !d.isRestDay)
                          .map((day) => (
                            <div
                              key={day.id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 hover:border-[var(--accent)]/40 transition-colors"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">
                                  {day.name}
                                </p>
                                <p className="text-xs text-[var(--muted)]">
                                  {day.exercises.length} hareket • {day.focus}
                                </p>
                              </div>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  startWorkoutFromProgramDay(
                                    activeProgram.id,
                                    day.id
                                  )
                                }
                              >
                                <Play className="h-3.5 w-3.5" />
                                Başlat
                              </Button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={Calendar}
                        title="Aktif program bulunmuyor"
                        description="Push/Pull/Legs veya Upper/Lower gibi hazır programları aktifleştirerek tek tıkla antrenmana başlayabilirsiniz."
                      />
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              /* ACTIVE WORKOUT WORKBENCH */
              <div className="space-y-5">
                {/* Live Session Header + KPIs */}
                <Card className="border-[var(--accent)]/35">
                  <CardContent className="p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <Label htmlFor="live-title">Oturum Adı</Label>
                        <Input
                          id="live-title"
                          value={activeDraft.title}
                          onChange={(e) =>
                            updateActiveDraft((prev) => ({
                              ...prev,
                              title: e.target.value,
                            }))
                          }
                          className="font-display text-lg font-bold h-11"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-center">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block">
                            Süre
                          </span>
                          <span className="font-mono text-lg font-bold tabular-nums text-[var(--accent)]">
                            {formatTimerMMSS(elapsedSeconds)}
                          </span>
                        </div>
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-center">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block">
                            Tamamlanan Set
                          </span>
                          <span className="font-mono text-lg font-bold tabular-nums">
                            {liveSummary.totalSets}
                          </span>
                        </div>
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-center">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block">
                            Toplam Tekrar
                          </span>
                          <span className="font-mono text-lg font-bold tabular-nums">
                            {liveSummary.totalReps}
                          </span>
                        </div>
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-center">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] block">
                            Hacim
                          </span>
                          <span className="font-mono text-lg font-bold tabular-nums">
                            {formatNum(liveSummary.totalVolumeKg)} kg
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Built-in Rest Timer Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                          <Timer className="h-4 w-4 text-[var(--accent)]" />
                          Dinlenme Zamanlayıcısı:
                        </span>
                        {[60, 90, 120, 180].map((sec) => (
                          <Button
                            key={sec}
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => startRestTimer(sec)}
                            className="h-7 px-2.5 text-xs tabular-nums"
                          >
                            {sec}sn
                          </Button>
                        ))}
                        {restTimer ? (
                          <div className="flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1">
                            <span className="font-mono text-sm font-bold tabular-nums text-[var(--accent)]">
                              {formatTimerMMSS(restTimer.remainingSeconds)}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustRestTimer(-15)}
                              className="text-[11px] font-semibold px-1 hover:text-[var(--accent)] cursor-pointer"
                            >
                              -15s
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustRestTimer(15)}
                              className="text-[11px] font-semibold px-1 hover:text-[var(--accent)] cursor-pointer"
                            >
                              +15s
                            </button>
                            <button
                              type="button"
                              onClick={toggleRestTimer}
                              className="p-0.5 cursor-pointer"
                              aria-label="Zamanlayıcı"
                            >
                              {restTimer.running ? (
                                <Pause className="h-3.5 w-3.5" />
                              ) : (
                                <Play className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={stopRestTimer}
                              className="p-0.5 hover:text-[var(--danger)] cursor-pointer"
                              aria-label="Zamanlayıcıyı kapat"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : null}
                      </div>

                      <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer">
                        <Switch
                          checked={autoRestEnabled}
                          onCheckedChange={setAutoRestEnabled}
                        />
                        <span>Set tamamlanınca sayacı otomatik başlat</span>
                      </label>
                    </div>
                  </CardContent>
                </Card>

                {/* Exercise Cards */}
                {activeDraft.exercises.length === 0 ? (
                  <EmptyState
                    icon={Dumbbell}
                    title="Antrenmana henüz hareket eklenmedi"
                    description="Aşağıdaki butonu kullanarak kütüphaneden hareket ekleyin ve setlerinizi girmeye başlayın."
                    action={
                      <Button onClick={() => setPickerOpen(true)}>
                        <Plus className="h-4 w-4" /> Hareket Ekle
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    {activeDraft.exercises.map((ex, exIdx) => {
                      const prevPerf = getPreviousExercisePerformance(
                        ex.exerciseId
                      );
                      const lastWorkout = [...vault.workouts].sort((a,b) => b.startedAt.localeCompare(a.startedAt)).find(w => w.exercises.some(e => e.exerciseId === ex.exerciseId && e.sets.some(s => s.completed && s.setType === "working")));
                      const lastSets = lastWorkout?.exercises.find(e => e.exerciseId === ex.exerciseId)?.sets.filter(s => s.completed && s.setType === "working") ?? [];
                      const canProgress = lastSets.length >= 2 && lastSets.every(s => s.weightKg > 0 && s.reps >= 12 && s.rpe !== null && s.rpe <= 8);
                      const hist = historicalBestMap[ex.exerciseId];
                      const exVolume = ex.sets
                        .filter((s) => s.completed)
                        .reduce((sum, s) => sum + s.weightKg * s.reps, 0);
                      const best1RmInWorkout = ex.sets
                        .filter((s) => s.completed && s.weightKg > 0 && s.reps > 0)
                        .reduce(
                          (max, s) =>
                            Math.max(max, calculateEpley1RM(s.weightKg, s.reps)),
                          0
                        );

                      return (
                        <Card key={ex.id}>
                          <CardHeader className="pb-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono text-xs text-[var(--muted)]">
                                    #{exIdx + 1}
                                  </span>
                                  <CardTitle className="text-lg">
                                    {ex.exerciseName}
                                  </CardTitle>
                                  <Badge variant="emerald">
                                    {ex.primaryMuscle}
                                  </Badge>
                                </div>
                                {prevPerf ? (
                                  <p className="text-xs text-[var(--muted)] mt-1">
                                    <span className="font-semibold text-[var(--text)]">
                                      Önceki ({formatDateTR(prevPerf.date)}):
                                    </span>{" "}
                                    {prevPerf.sets
                                      .map((s) => `${s.weightKg}kg×${s.reps}`)
                                      .join(" • ")}
                                  </p>
                                ) : (
                                  <p className="text-xs text-[var(--muted)] mt-1">
                                    Önceki kayıt bulunmuyor — ilk ölçüm.
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <Button variant="outline" disabled={ex.sets.some((set) => set.completed)} onClick={() => { setReplacementId(ex.id); setPickerOpen(true); }}>Hareketi değiştir</Button>
                                <select
                                  aria-label="Dinlenme süresi"
                                  value={ex.restSeconds}
                                  onChange={(e) => {
                                    const nextSec = Number(e.target.value);
                                    updateActiveDraft((prev) => ({
                                      ...prev,
                                      exercises: prev.exercises.map((item) =>
                                        item.id === ex.id
                                          ? { ...item, restSeconds: nextSec }
                                          : item
                                      ),
                                    }));
                                  }}
                                  className="h-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 text-xs text-[var(--text)]"
                                >
                                  <option value={60}>Dinlenme: 60sn</option>
                                  <option value={90}>Dinlenme: 90sn</option>
                                  <option value={120}>Dinlenme: 120sn</option>
                                  <option value={150}>Dinlenme: 150sn</option>
                                  <option value={180}>Dinlenme: 180sn</option>
                                </select>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label="Hareketi kaldır"
                                  onClick={() =>
                                    updateActiveDraft((prev) => ({
                                      ...prev,
                                      exercises: prev.exercises.filter(
                                        (item) => item.id !== ex.id
                                      ),
                                    }))
                                  }
                                  className="hover:text-[var(--danger)]"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>

                          <CardContent className="space-y-3">
                            {canProgress && <div className="rounded-xl border border-[var(--border)] bg-[var(--accent-soft)] p-3 text-xs"><strong>Gelişim önerisi:</strong> Önceki normal setlerde 12+ tekrar ve RPE ≤ 8 kaydedilmiş. Hedefin 8–12 tekrar ise, formun bozulmadan mevcut en küçük ağırlık artışını deneyebilirsin. Otomatik ağırlık değişikliği yapılmaz.</div>}
                            {/* Sets Table */}
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="text-[11px] uppercase tracking-wider text-[var(--muted)] border-b border-[var(--border)]">
                                    <th className="py-2 text-left w-10">Set</th>
                                    <th className="py-2 text-left">Tip</th>
                                    <th className="py-2 text-left hidden sm:table-cell">
                                      Önceki
                                    </th>
                                    <th className="py-2 text-left">Kilo (kg)</th>
                                    <th className="py-2 text-left">Tekrar</th>
                                    <th className="py-2 text-left hidden md:table-cell">
                                      1RM
                                    </th>
                                    <th className="py-2 text-left">RPE / RIR</th>
                                    <th className="py-2 text-center w-24">
                                      Durum
                                    </th>
                                    <th className="py-2 text-right w-10"></th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border)]/60">
                                  {ex.sets.map((s, sIdx) => {
                                    const e1rm = calculateEpley1RM(
                                      s.weightKg,
                                      s.reps
                                    );
                                    const isPotentialPR =
                                      s.completed &&
                                      s.weightKg > 0 &&
                                      s.reps > 0 &&
                                      (!hist ||
                                        e1rm > hist.best1Rm ||
                                        s.weightKg > hist.maxWeight);
                                    const prevSet = prevPerf?.sets[sIdx];

                                    return (
                                      <tr
                                        key={s.id}
                                        className={
                                          s.completed
                                            ? "bg-[var(--accent-soft)]/50"
                                            : ""
                                        }
                                      >
                                        <td className="py-2.5 font-mono font-semibold text-xs">
                                          {s.setNumber}
                                        </td>
                                        <td className="py-2.5 pr-2">
                                          <select
                                            aria-label="Set tipi"
                                            value={s.setType}
                                            onChange={(e) =>
                                              updateSetField(ex.id, s.id, {
                                                setType: e.target
                                                  .value as SetType,
                                              })
                                            }
                                            className="h-8 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 text-xs"
                                          >
                                            {Object.entries(SET_TYPE_LABELS).map(
                                              ([k, lbl]) => (
                                                <option key={k} value={k}>
                                                  {lbl}
                                                </option>
                                              )
                                            )}
                                          </select>
                                        </td>
                                        <td className="py-2.5 pr-2 text-xs text-[var(--muted)] hidden sm:table-cell tabular-nums">
                                          {prevSet
                                            ? `${prevSet.weightKg}×${prevSet.reps}`
                                            : "—"}
                                        </td>
                                        <td className="py-2.5 pr-2">
                                          <Input
                                            type="number"
                                            step="0.5"
                                            min="0"
                                            aria-label="Ağırlık kg"
                                            value={s.weightKg}
                                            onChange={(e) =>
                                              updateSetField(ex.id, s.id, {
                                                weightKg: Math.max(
                                                  0,
                                                  Number(e.target.value)
                                                ),
                                              })
                                            }
                                            className="h-8 w-24 font-mono tabular-nums"
                                          />
                                        </td>
                                        <td className="py-2.5 pr-2">
                                          <Input
                                            type="number"
                                            min="0"
                                            aria-label="Tekrar sayısı"
                                            value={s.reps}
                                            onChange={(e) =>
                                              updateSetField(ex.id, s.id, {
                                                reps: Math.max(
                                                  0,
                                                  parseInt(
                                                    e.target.value || "0",
                                                    10
                                                  )
                                                ),
                                              })
                                            }
                                            className="h-8 w-20 font-mono tabular-nums"
                                          />
                                        </td>
                                        <td className="py-2.5 pr-2 text-xs font-mono tabular-nums hidden md:table-cell">
                                          <div className="flex items-center gap-1.5">
                                            <span>
                                              {e1rm > 0 ? `${e1rm} kg` : "—"}
                                            </span>
                                            {isPotentialPR ? (
                                              <Badge variant="lime">PR!</Badge>
                                            ) : null}
                                          </div>
                                        </td>
                                        <td className="py-2.5 pr-2">
                                          <select aria-label="Set zorluğu RPE ve RIR" value={s.rpe ?? ""} onChange={e => updateSetField(ex.id, s.id, {rpe: e.target.value === "" ? null : Number(e.target.value)})} className="h-8 rounded-md border border-[var(--border)] bg-[var(--bg)] text-xs">
                                            <option value="">—</option>
                                            {[6,7,8,9,10].map(r => <option key={r} value={r}>{r} / {10-r}</option>)}
                                          </select>
                                        </td>
                                        <td className="py-2.5 text-center">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateSetField(
                                                ex.id,
                                                s.id,
                                                { completed: !s.completed },
                                                ex.restSeconds,
                                                ex.exerciseName
                                              )
                                            }
                                            className={`inline-flex h-8 w-full max-w-[92px] items-center justify-center gap-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                                              s.completed
                                                ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]"
                                                : "bg-[var(--bg)] text-[var(--muted)] border-[var(--border)] hover:border-[var(--accent)]/60 hover:text-[var(--text)]"
                                            }`}
                                          >
                                            <Check className="h-3.5 w-3.5" />
                                            {s.completed ? "Tamam" : "Onayla"}
                                          </button>
                                        </td>
                                        <td className="py-2.5 text-right">
                                          <button
                                            type="button"
                                            aria-label="Seti sil"
                                            onClick={() =>
                                              removeSetFromExercise(ex.id, s.id)
                                            }
                                            className="rounded p-1 text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                                          >
                                            <X className="h-3.5 w-3.5" />
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
                              <div className="flex items-center gap-3">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => addSetToExercise(ex.id)}
                                >
                                  <Plus className="h-3.5 w-3.5" /> Set Ekle
                                </Button>
                                <span className="text-xs text-[var(--muted)] tabular-nums">
                                  Hacim:{" "}
                                  <b className="text-[var(--text)]">
                                    {formatNum(exVolume)} kg
                                  </b>
                                  {best1RmInWorkout > 0 ? (
                                    <>
                                      {" "}
                                      • Tahmini 1RM:{" "}
                                      <b className="text-[var(--accent)]">
                                        {best1RmInWorkout} kg
                                      </b>
                                    </>
                                  ) : null}
                                </span>
                              </div>
                              <Input
                                placeholder="Hareket notu..."
                                value={ex.notes ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  updateActiveDraft((prev) => ({
                                    ...prev,
                                    exercises: prev.exercises.map((item) =>
                                      item.id === ex.id
                                        ? { ...item, notes: val }
                                        : item
                                    ),
                                  }));
                                }}
                                className="h-8 sm:max-w-xs text-xs"
                              />
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                {/* Add Exercise + Workout Notes Footer */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="w-full border-dashed border-[var(--accent)]/50 text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    onClick={() => setPickerOpen(true)}
                  >
                    <Plus className="h-4 w-4" />
                    Antrenmana Hareket Ekle
                  </Button>

                  <div className="lg:col-span-2">
                    <Textarea
                      placeholder="Genel antrenman notları (uyku, enerji seviyesi, hissiyat, ağrı vb.)..."
                      value={activeDraft.notes}
                      onChange={(e) =>
                        updateActiveDraft((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* WORKOUT HISTORY TAB */}
          <TabsContent value="history" className="space-y-4">
            <div className="relative max-w-md">
              <Search className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Antrenman veya hareket adına göre ara..."
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {filteredHistory.length === 0 ? (
              <EmptyState
                icon={History}
                title="Henüz tamamlanmış antrenman yok"
                description="İlk antrenmanınızı tamamladığınızda süre, set, tekrar, hacim ve kırılan PR rekorları burada arşivlenir."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredHistory.map((w) => {
                  const prCount = w.exercises.reduce(
                    (sum, ex) =>
                      sum + ex.sets.filter((s) => s.isPr && s.completed).length,
                    0
                  );
                  return (
                    <Card
                      key={w.id}
                      className="hover:border-[var(--accent)]/45 transition-all"
                    >
                      <CardContent className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display text-base font-bold">
                                {w.title}
                              </h3>
                              {prCount > 0 ? (
                                <Badge variant="lime">
                                  <Trophy className="h-3 w-3" /> {prCount} PR
                                </Badge>
                              ) : null}
                            </div>
                            <p className="text-xs text-[var(--muted)] mt-0.5 flex items-center gap-2">
                              <span>
                                {formatDateTR(w.startedAt.slice(0, 10), {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDuration(w.durationSeconds)}
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Antrenmanı Tekrarla"
                              aria-label="Antrenmanı Tekrarla"
                              onClick={() => {
                                repeatWorkout(w);
                                toast.success(
                                  "Antrenman şablonu canlı oturuma yüklendi!"
                                );
                              }}
                            >
                              <Repeat className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Sil"
                              aria-label="Antrenmanı Sil"
                              onClick={async () => {
                                await deleteWorkout(w.id);
                                toast.success("Antrenman kaydı silindi.");
                              }}
                              className="hover:text-[var(--danger)]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                          <div>
                            <span className="text-[10px] text-[var(--muted)] block">
                              Set
                            </span>
                            <b className="font-mono text-sm tabular-nums">
                              {w.totalSets}
                            </b>
                          </div>
                          <div>
                            <span className="text-[10px] text-[var(--muted)] block">
                              Tekrar
                            </span>
                            <b className="font-mono text-sm tabular-nums">
                              {w.totalReps}
                            </b>
                          </div>
                          <div>
                            <span className="text-[10px] text-[var(--muted)] block">
                              Hacim
                            </span>
                            <b className="font-mono text-sm tabular-nums text-[var(--accent)]">
                              {formatNum(w.totalVolumeKg)} kg
                            </b>
                          </div>
                        </div>

                        <div className="space-y-1">
                          {w.exercises.slice(0, 4).map((ex) => {
                            const bestSet = ex.sets
                              .filter((s) => s.completed)
                              .sort(
                                (a, b) =>
                                  calculateEpley1RM(b.weightKg, b.reps) -
                                  calculateEpley1RM(a.weightKg, a.reps)
                              )[0];
                            return (
                              <div
                                key={ex.id}
                                className="flex items-center justify-between text-xs"
                              >
                                <span className="text-[var(--muted)] truncate pr-2">
                                  {ex.sets.filter((s) => s.completed).length}×{" "}
                                  {ex.exerciseName}
                                </span>
                                {bestSet ? (
                                  <span className="font-mono font-semibold tabular-nums shrink-0">
                                    {bestSet.weightKg} kg × {bestSet.reps}
                                  </span>
                                ) : null}
                              </div>
                            );
                          })}
                          {w.exercises.length > 4 ? (
                            <p className="text-[11px] text-[var(--muted)]">
                              +{w.exercises.length - 4} hareket daha...
                            </p>
                          ) : null}
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => openWorkoutDetail(w)}
                        >
                          Tam Detayı Gör
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Exercise Picker Dialog */}
        <ExercisePickerDialog
          open={pickerOpen}
          onOpenChange={(open) => { setPickerOpen(open); if (!open) setReplacementId(null); }}
          alternativeMuscle={activeDraft?.exercises.find((ex) => ex.id === replacementId)?.primaryMuscle}
          onSelect={addExerciseToDraft}
          selectedIds={activeDraft?.exercises.map((e) => e.exerciseId) ?? []}
          title={replacementId ? "Alternatif hareket seç" : "Antrenmana Hareket Ekle"}
        />

        {/* Workout History Detail & Edit Modal */}
        <Dialog
          open={Boolean(detailWorkout)}
          onOpenChange={(o) => !o && setDetailWorkout(null)}
        >
          <DialogContent className="max-w-2xl">
            {detailWorkout ? (
              <>
                <DialogHeader>
                  <div className="flex items-center justify-between gap-2 pr-6">
                    <div>
                      <DialogTitle>{detailWorkout.title}</DialogTitle>
                      <DialogDescription>
                        {formatDateTR(detailWorkout.startedAt.slice(0, 10), {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}{" "}
                        • {formatDuration(detailWorkout.durationSeconds)} •{" "}
                        {formatNum(detailWorkout.totalVolumeKg)} kg Hacim
                      </DialogDescription>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsEditingDetail((v) => !v)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {isEditingDetail ? "Vazgeç" : "Düzenle"}
                    </Button>
                  </div>
                </DialogHeader>

                {isEditingDetail ? (
                  <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                    <div className="space-y-1.5">
                      <Label>Antrenman Başlığı</Label>
                      <Input
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Antrenman Notları</Label>
                      <Textarea
                        value={editingNotes}
                        onChange={(e) => setEditingNotes(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <div className="flex justify-end">
                      <Button size="sm" onClick={handleSaveWorkoutEdits}>
                        Değişiklikleri Kaydet
                      </Button>
                    </div>
                  </div>
                ) : detailWorkout.notes ? (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--muted)]">
                    <b className="text-[var(--text)]">Not:</b>{" "}
                    {detailWorkout.notes}
                  </div>
                ) : null}

                <div className="space-y-3">
                  {detailWorkout.exercises.map((ex) => {
                    const completedSets = ex.sets.filter((s) => s.completed);
                    const exVol = completedSets.reduce(
                      (sum, s) => sum + s.weightKg * s.reps,
                      0
                    );
                    const best1Rm = completedSets.reduce(
                      (m, s) =>
                        Math.max(m, calculateEpley1RM(s.weightKg, s.reps)),
                      0
                    );
                    return (
                      <div
                        key={ex.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">
                              {ex.exerciseName}
                            </span>
                            <Badge variant="outline">{ex.primaryMuscle}</Badge>
                          </div>
                          <span className="text-xs text-[var(--muted)] tabular-nums">
                            Hacim: {formatNum(exVol)} kg • 1RM: {best1Rm} kg
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {completedSets.map((s) => (
                            <div
                              key={s.id}
                              className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
                            >
                              <span className="text-[var(--muted)]">
                                Set {s.setNumber} ({SET_TYPE_LABELS[s.setType]})
                              </span>
                              <span className="font-mono font-semibold tabular-nums flex items-center gap-1.5">
                                {s.weightKg} kg × {s.reps}
                                {s.isPr ? (
                                  <Badge variant="lime">PR</Badge>
                                ) : null}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : null}
          </DialogContent>
        </Dialog>

        {/* PR Celebration Modal */}
        <Dialog
          open={Boolean(finishedWorkout)}
          onOpenChange={(o) => { if (!o) { setCelebrationPRs(null); setFinishedWorkout(null); } }}
        >
          <DialogContent className="max-w-md border-[var(--accent)]/50">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Trophy className="h-6 w-6 text-[var(--accent)]" />
                Antrenman Özeti
              </DialogTitle>
              <DialogDescription>
                Tamamlanan antrenmanın performans özeti.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2.5">
              {finishedWorkout && <div className="grid grid-cols-2 gap-2 text-sm">
                {[["Süre", formatTimerMMSS(finishedWorkout.durationSeconds)], ["Set", finishedWorkout.totalSets], ["Tekrar", finishedWorkout.totalReps], ["Hacim", `${formatNum(finishedWorkout.totalVolumeKg)} kg`], ["Yeni PR", celebrationPRs?.length ?? 0]].map(([label,value]) => <div key={label} className="rounded-xl border border-[var(--border)] p-3"><p className="text-xs text-[var(--muted)]">{label}</p><strong>{value}</strong></div>)}
              </div>}
              {celebrationPRs?.map((pr) => (
                <div
                  key={pr.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5"
                >
                  <div>
                    <p className="font-semibold text-sm">{pr.exerciseName}</p>
                    <p className="text-xs text-[var(--muted)]">
                      Tahmini 1RM: {pr.estimated1Rm} kg
                    </p>
                  </div>
                  <span className="font-display text-lg font-bold text-[var(--accent)] tabular-nums">
                    {pr.weightKg} kg × {pr.reps}
                  </span>
                </div>
              ))}
              <Button
                className="w-full mt-2"
                onClick={() => { setCelebrationPRs(null); setFinishedWorkout(null); }}
              >
                Harika! Devam Et
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
