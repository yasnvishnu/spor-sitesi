"use client";

import React, { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Archive,
  CheckCircle2,
  History,
  Plus,
  RotateCcw,
  Target,
  Trash2,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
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
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { computeGoalProgress, formatDateTR } from "@/lib/fitness-math";
import { goalSchema, type GoalType } from "@/types/fitness";

type GoalFormValues = {
  title: string;
  goalType: GoalType;
  exerciseId?: string | null;
  startValue: number;
  targetValue: number;
  deadline?: string | null;
};

const GOAL_TYPE_META: Record<
  GoalType,
  { label: string; unit: string; needsExercise: boolean }
> = {
  weight: { label: "Kilo Hedefi", unit: "kg", needsExercise: false },
  pr: { label: "PR (1RM) Hedefi", unit: "kg", needsExercise: true },
  exercise_weight: {
    label: "Harekette Ağırlık Hedefi",
    unit: "kg",
    needsExercise: true,
  },
  workout_frequency: {
    label: "Haftalık Antrenman Sıklığı",
    unit: "antrenman/hafta",
    needsExercise: false,
  },
  weekly_sets: {
    label: "Haftalık Toplam Set Hedefi",
    unit: "set/hafta",
    needsExercise: false,
  },
};

export default function GoalsPage() {
  const {
    allExercises,
    vault,
    saveGoal,
    updateGoalStatus,
    deleteGoal,
  } = useAppData();

  const [tab, setTab] = useState<"active" | "history">("active");

  const latestWeight = useMemo(() => {
    const sorted = [...vault.weightLogs].sort((a, b) =>
      b.loggedDate.localeCompare(a.loggedDate)
    );
    return sorted[0]?.weightKg ?? vault.profile.startWeightKg ?? null;
  }, [vault.weightLogs, vault.profile.startWeightKg]);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GoalFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(goalSchema) as any,
    defaultValues: {
      title: "",
      goalType: "weight",
      exerciseId: "bench-press",
      startValue: latestWeight ?? 80,
      targetValue: 75,
      deadline: "",
    },
  });

  const selectedGoalType = useWatch({ control, name: "goalType" });
  const meta = GOAL_TYPE_META[selectedGoalType];

  const activeGoals = useMemo(
    () => vault.goals.filter((g) => g.status === "active"),
    [vault.goals]
  );

  const historyGoals = useMemo(
    () => vault.goals.filter((g) => g.status !== "active"),
    [vault.goals]
  );

  async function onSubmit(values: GoalFormValues) {
    const ex = meta.needsExercise
      ? allExercises.find((e) => e.id === values.exerciseId)
      : undefined;

    await saveGoal({
      title: values.title.trim(),
      goalType: values.goalType,
      exerciseId: meta.needsExercise ? (ex?.id ?? values.exerciseId ?? null) : null,
      exerciseName: meta.needsExercise ? (ex?.name ?? null) : null,
      startValue: values.startValue,
      targetValue: values.targetValue,
      unit: meta.unit,
      deadline: values.deadline ? values.deadline : null,
      status: "active",
      completedAt: null,
    });

    toast.success("Yeni hedef eklendi!");
    reset({
      title: "",
      goalType: values.goalType,
      exerciseId: values.exerciseId,
      startValue: latestWeight ?? 0,
      targetValue: 0,
      deadline: "",
    });
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-goals space-y-6">
        <div className="ip-v2-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="ip-v2-kicker"><span>08</span>GELİŞİM / HEDEFLER</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Hedefler
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Kilo, PR, haftalık antrenman sıklığı ve set hedeflerinizi
              modüllerle senkronize takip edin.
            </p>
          </div>
          <Badge variant="lime" className="self-start sm:self-auto">
            <Target className="h-3.5 w-3.5" /> {activeGoals.length} Aktif Hedef
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Create Goal Form */}
          <Card>
            <CardHeader>
              <CardTitle>Yeni Hedef Oluştur</CardTitle>
              <CardDescription>
                İlerleme yüzdesi kayıtlarınızdan otomatik hesaplanır.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="g-type">Hedef Türü</Label>
                  <select
                    id="g-type"
                    {...register("goalType")}
                    className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
                  >
                    {Object.entries(GOAL_TYPE_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                {meta.needsExercise ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="g-ex">Hareket</Label>
                    <select
                      id="g-ex"
                      {...register("exerciseId")}
                      className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
                    >
                      {allExercises.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="g-title">Hedef Başlığı</Label>
                  <Input
                    id="g-title"
                    placeholder={
                      selectedGoalType === "weight"
                        ? "Örn: Yaz öncesi 77 kg"
                        : selectedGoalType === "pr"
                          ? "Örn: Bench Press 100 kg 1RM"
                          : "Örn: Haftada 4 antrenman"
                    }
                    {...register("title")}
                  />
                  {errors.title ? (
                    <p className="text-xs text-[var(--danger)]">
                      {errors.title.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="g-start">
                      Başlangıç ({meta.unit})
                    </Label>
                    <Input
                      id="g-start"
                      type="number"
                      step="0.5"
                      {...register("startValue")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="g-target">
                      Hedef ({meta.unit})
                    </Label>
                    <Input
                      id="g-target"
                      type="number"
                      step="0.5"
                      {...register("targetValue")}
                    />
                    {errors.targetValue ? (
                      <p className="text-xs text-[var(--danger)]">
                        {errors.targetValue.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="g-deadline">
                    Hedef Tarih (İsteğe Bağlı)
                  </Label>
                  <Input
                    id="g-deadline"
                    type="date"
                    {...register("deadline")}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  <Plus className="h-4 w-4" /> Hedefi Kaydet
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Goals List */}
          <div className="lg:col-span-2">
            <Tabs
              value={tab}
              onValueChange={(v) => setTab(v as "active" | "history")}
            >
              <TabsList>
                <TabsTrigger value="active">
                  <Target className="h-3.5 w-3.5" /> Aktif Hedefler (
                  {activeGoals.length})
                </TabsTrigger>
                <TabsTrigger value="history">
                  <History className="h-3.5 w-3.5" /> Hedef Geçmişi (
                  {historyGoals.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="active" className="space-y-3">
                {activeGoals.length === 0 ? (
                  <EmptyState
                    icon={Target}
                    title="Aktif hedef bulunmuyor"
                    description="Sol taraftan kilo, PR, haftalık antrenman sıklığı veya set hedefi oluşturun."
                  />
                ) : (
                  activeGoals.map((goal) => {
                    const evalRes = computeGoalProgress(goal, {
                      latestWeightKg: latestWeight,
                      prs: vault.personalRecords,
                      workouts: vault.workouts,
                    });
                    return (
                      <Card key={goal.id}>
                        <CardContent className="p-5 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-display text-base font-bold">
                                  {goal.title}
                                </h3>
                                <Badge variant="outline">
                                  {GOAL_TYPE_META[goal.goalType].label}
                                </Badge>
                                {goal.exerciseName ? (
                                  <Badge variant="sky">
                                    {goal.exerciseName}
                                  </Badge>
                                ) : null}
                              </div>
                              <p className="text-xs text-[var(--muted)] mt-1">
                                {evalRes.label}
                                {goal.deadline
                                  ? ` • Son Tarih: ${formatDateTR(goal.deadline)}`
                                  : ""}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <Badge
                                variant={
                                  evalRes.isAchieved ? "lime" : "default"
                                }
                                className="font-mono tabular-nums"
                              >
                                %{evalRes.progressPct}
                              </Badge>
                              <Button
                                size="icon"
                                variant="ghost"
                                title="Tamamlandı Olarak İşaretle"
                                aria-label="Hedefi tamamla"
                                onClick={async () => {
                                  await updateGoalStatus(goal.id, "completed");
                                  toast.success("Hedef tamamlandı!");
                                }}
                                className="hover:text-emerald-400"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                title="Arşivle"
                                aria-label="Hedefi arşivle"
                                onClick={async () => {
                                  await updateGoalStatus(goal.id, "archived");
                                  toast.info("Hedef geçmişe taşındı.");
                                }}
                              >
                                <Archive className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                title="Sil"
                                aria-label="Hedefi sil"
                                onClick={async () => {
                                  await deleteGoal(goal.id);
                                  toast.success("Hedef silindi.");
                                }}
                                className="hover:text-[var(--danger)]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <Progress value={evalRes.progressPct} />
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-3">
                {historyGoals.length === 0 ? (
                  <EmptyState
                    icon={History}
                    title="Hedef geçmişi boş"
                    description="Tamamladığınız veya arşivlediğiniz hedefler burada listelenir."
                  />
                ) : (
                  historyGoals.map((goal) => (
                    <Card key={goal.id}>
                      <CardContent className="p-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">
                              {goal.title}
                            </span>
                            <Badge
                              variant={
                                goal.status === "completed"
                                  ? "emerald"
                                  : "outline"
                              }
                            >
                              {goal.status === "completed"
                                ? "Tamamlandı"
                                : "Arşivlendi"}
                            </Badge>
                          </div>
                          <p className="text-xs text-[var(--muted)] mt-0.5">
                            Hedef: {goal.targetValue} {goal.unit}
                            {goal.completedAt
                              ? ` • Tamamlanma: ${formatDateTR(goal.completedAt)}`
                              : ""}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              await updateGoalStatus(goal.id, "active");
                              toast.success("Hedef tekrar aktifleştirildi.");
                            }}
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Aktif Et
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="Sil"
                            onClick={async () => {
                              await deleteGoal(goal.id);
                              toast.success("Hedef silindi.");
                            }}
                            className="hover:text-[var(--danger)]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
