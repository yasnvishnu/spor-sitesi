"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Calculator,
  Droplets,
  Flame,
  Footprints,
  NotebookPen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scale,
  Timer,
  Trash2,
  Utensils,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  ACTIVITY_MULTIPLIERS,
  calculateBMI,
  calculateBMR,
  calculateBrzycki1RM,
  calculateEpley1RM,
  calculatePlates,
  calculateTDEE,
  formatDateTR,
  formatTimerMMSS,
  todayISO,
} from "@/lib/fitness-math";
import { formatNum } from "@/lib/utils";
import type { ActivityLevel } from "@/types/fitness";

export default function ToolsPage() {
  const {
    vault,
    updateProfile,
    restTimer,
    startRestTimer,
    adjustRestTimer,
    toggleRestTimer,
    stopRestTimer,
    upsertDailyActivity,
    quickAddWater,
    saveWorkoutNote,
    deleteWorkoutNote,
  } = useAppData();

  const latestWeight = vault.weightLogs[0]?.weightKg ?? 78;
  const profileHeight = vault.profile.heightCm ?? 178;
  const profileAge = vault.profile.birthYear
    ? new Date().getFullYear() - vault.profile.birthYear
    : 27;

  // 1. BMI state
  const [bmiWeight, setBmiWeight] = useState(latestWeight);
  const [bmiHeight, setBmiHeight] = useState(profileHeight);
  const bmiResult = useMemo(
    () => calculateBMI(bmiWeight, bmiHeight),
    [bmiWeight, bmiHeight]
  );

  // 2. Calorie & 3. Macro state
  const [calWeight, setCalWeight] = useState(latestWeight);
  const [calHeight, setCalHeight] = useState(profileHeight);
  const [calAge, setCalAge] = useState(profileAge);
  const [calGender, setCalGender] = useState<"male" | "female" | "other">(
    vault.profile.gender ?? "male"
  );
  const [calActivity, setCalActivity] = useState<ActivityLevel>(
    vault.profile.activityLevel
  );
  const [calGoalMode, setCalGoalMode] = useState<"cut" | "maintain" | "bulk">(
    "maintain"
  );
  const [macroPreset, setMacroPreset] = useState<
    "balanced" | "high_protein" | "low_carb"
  >("high_protein");

  const bmr = useMemo(
    () =>
      calculateBMR({
        weightKg: calWeight,
        heightCm: calHeight,
        age: calAge,
        gender: calGender,
      }),
    [calWeight, calHeight, calAge, calGender]
  );
  const tdee = useMemo(
    () => calculateTDEE(bmr, calActivity),
    [bmr, calActivity]
  );
  const targetCalories = useMemo(() => {
    if (calGoalMode === "cut") return Math.max(1200, tdee - 450);
    if (calGoalMode === "bulk") return tdee + 300;
    return tdee;
  }, [tdee, calGoalMode]);

  const macroGrams = useMemo(() => {
    const ratios =
      macroPreset === "high_protein"
        ? { p: 0.35, c: 0.4, f: 0.25 }
        : macroPreset === "low_carb"
          ? { p: 0.35, c: 0.25, f: 0.4 }
          : { p: 0.3, c: 0.45, f: 0.25 };
    return {
      proteinG: Math.round((targetCalories * ratios.p) / 4),
      carbsG: Math.round((targetCalories * ratios.c) / 4),
      fatG: Math.round((targetCalories * ratios.f) / 9),
      ratios,
    };
  }, [targetCalories, macroPreset]);

  // 4. 1RM state
  const [ormWeight, setOrmWeight] = useState(100);
  const [ormReps, setOrmReps] = useState(5);
  const epley1Rm = calculateEpley1RM(ormWeight, ormReps);
  const brzycki1Rm = calculateBrzycki1RM(ormWeight, ormReps);

  // 5. Plate calculator state
  const [plateTarget, setPlateTarget] = useState(100);
  const [barWeight, setBarWeight] = useState(20);
  const plateBreakdown = useMemo(
    () => calculatePlates(plateTarget, barWeight),
    [plateTarget, barWeight]
  );

  // 6. Rest timer custom seconds
  const [customRestSec, setCustomRestSec] = useState(90);

  // 7. Stopwatch state
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [swLaps, setSwLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!swRunning) return;
    const start = Date.now() - swMs;
    const id = setInterval(() => {
      setSwMs(Date.now() - start);
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swRunning]);

  // 8 & 9. Daily Activity & Water state
  const [actDate, setActDate] = useState(todayISO());
  const todayActivity = useMemo(
    () => vault.dailyActivities.find((a) => a.loggedDate === actDate),
    [vault.dailyActivities, actDate]
  );
  const [stepsInput, setStepsInput] = useState(
    () => todayActivity?.steps ?? 0
  );
  const [activeMinInput, setActiveMinInput] = useState(
    () => todayActivity?.activeMinutes ?? 0
  );
  const [calBurnedInput, setCalBurnedInput] = useState(
    () => todayActivity?.caloriesBurned ?? 0
  );
  const [calIntakeInput, setCalIntakeInput] = useState(
    () => todayActivity?.caloriesIntake?.toString() ?? ""
  );

  function handleActivityDateChange(nextDate: string) {
    setActDate(nextDate);
    const match = vault.dailyActivities.find((a) => a.loggedDate === nextDate);
    setStepsInput(match?.steps ?? 0);
    setActiveMinInput(match?.activeMinutes ?? 0);
    setCalBurnedInput(match?.caloriesBurned ?? 0);
    setCalIntakeInput(match?.caloriesIntake?.toString() ?? "");
  }

  const currentDayWater =
    vault.dailyActivities.find((a) => a.loggedDate === todayISO())?.waterMl ??
    0;
  const waterTarget = vault.profile.dailyWaterTargetMl || 3000;
  const waterPct = Math.min(
    100,
    Math.round((currentDayWater / waterTarget) * 100)
  );

  // 10. Workout Notes state
  const [noteTitle, setNoteTitle] = useState("");
  const [noteTag, setNoteTag] = useState("Genel");
  const [noteContent, setNoteContent] = useState("");
  const [noteDate, setNoteDate] = useState(todayISO());

  async function handleSaveActivity(e: React.FormEvent) {
    e.preventDefault();
    await upsertDailyActivity(actDate, {
      steps: Math.max(0, Number(stepsInput)),
      activeMinutes: Math.max(0, Number(activeMinInput)),
      caloriesBurned: Math.max(0, Number(calBurnedInput)),
      caloriesIntake: calIntakeInput.trim() ? Number(calIntakeInput) : null,
    });
    toast.success("Günlük aktivite ve kalori bilgileri kaydedildi.");
  }

  async function handleCreateNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) {
      toast.error("Not başlığı ve içeriği girin.");
      return;
    }
    await saveWorkoutNote({
      noteDate,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      tag: noteTag,
    });
    setNoteTitle("");
    setNoteContent("");
    toast.success("Antrenman notu kaydedildi.");
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-tools space-y-6">
        <div className="ip-v2-heading ">
          <div className="ip-v2-kicker"><span>09</span>ARAÇLAR / HESAPLAMA</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Ek Araçlar & Hesaplayıcılar
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            BMI, kalori/makro, 1RM, bar plaka dağılımı, kronometre, su ve günlük
            aktivite takibi.
          </p>
        </div>

        <Tabs defaultValue="calculators" className="w-full">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="calculators">
              <Calculator className="h-3.5 w-3.5" /> BMI, Kalori & Makro
            </TabsTrigger>
            <TabsTrigger value="strength">
              <Scale className="h-3.5 w-3.5" /> 1RM & Plaka Hesaplayıcı
            </TabsTrigger>
            <TabsTrigger value="timers">
              <Timer className="h-3.5 w-3.5" /> Zamanlayıcı & Kronometre
            </TabsTrigger>
            <TabsTrigger value="daily">
              <Droplets className="h-3.5 w-3.5" /> Adım, Su & Notlar
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: BMI + CALORIE + MACROS */}
          <TabsContent value="calculators" className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* BMI Calculator */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[var(--accent)]" />
                    BMI Hesaplayıcı
                  </CardTitle>
                  <CardDescription>
                    Vücut Kitle İndeksi (VKİ) analizi
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Kilo (kg)</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={bmiWeight}
                        onChange={(e) => setBmiWeight(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Boy (cm)</Label>
                      <Input
                        type="number"
                        value={bmiHeight}
                        onChange={(e) => setBmiHeight(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  {bmiResult ? (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center space-y-2">
                      <span className="text-xs text-[var(--muted)] block">
                        Hesaplanan BMI
                      </span>
                      <p className="font-display text-4xl font-bold tabular-nums text-[var(--accent)]">
                        {formatNum(bmiResult.value)}
                      </p>
                      <Badge variant={bmiResult.tone}>
                        {bmiResult.category}
                      </Badge>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {/* Calorie & Macro Calculator */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-[var(--accent)]" />
                    Kalori İhtiyacı & Makro Besin Hesaplayıcı
                  </CardTitle>
                  <CardDescription>
                    Mifflin-St Jeor formülü ile BMR, TDEE ve hedef makro dağılımı
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="space-y-1.5">
                      <Label>Kilo (kg)</Label>
                      <Input
                        type="number"
                        step="0.5"
                        value={calWeight}
                        onChange={(e) => setCalWeight(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Boy (cm)</Label>
                      <Input
                        type="number"
                        value={calHeight}
                        onChange={(e) => setCalHeight(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Yaş</Label>
                      <Input
                        type="number"
                        value={calAge}
                        onChange={(e) => setCalAge(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Cinsiyet</Label>
                      <select
                        value={calGender}
                        onChange={(e) =>
                          setCalGender(
                            e.target.value as "male" | "female" | "other"
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm"
                      >
                        <option value="male">Erkek</option>
                        <option value="female">Kadın</option>
                        <option value="other">Diğer</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label>Aktivite Seviyesi</Label>
                      <select
                        value={calActivity}
                        onChange={(e) =>
                          setCalActivity(e.target.value as ActivityLevel)
                        }
                        className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm"
                      >
                        {Object.entries(ACTIVITY_MULTIPLIERS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Hedef</Label>
                      <select
                        value={calGoalMode}
                        onChange={(e) =>
                          setCalGoalMode(
                            e.target.value as "cut" | "maintain" | "bulk"
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm"
                      >
                        <option value="cut">Yağ Yakımı (-450 kcal)</option>
                        <option value="maintain">Kilo Koruma</option>
                        <option value="bulk">Kas Kazanımı (+300 kcal)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Makro Stratejisi</Label>
                      <select
                        value={macroPreset}
                        onChange={(e) =>
                          setMacroPreset(
                            e.target.value as
                              | "balanced"
                              | "high_protein"
                              | "low_carb"
                          )
                        }
                        className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm"
                      >
                        <option value="high_protein">
                          Yüksek Protein (35/40/25)
                        </option>
                        <option value="balanced">Dengeli (30/45/25)</option>
                        <option value="low_carb">Düşük Karb (35/25/40)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                      <span className="text-[11px] text-[var(--muted)] block">
                        BMR
                      </span>
                      <b className="font-mono text-lg tabular-nums">
                        {bmr}
                      </b>
                      <span className="text-[10px] text-[var(--muted)] block">
                        kcal
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-3 text-center">
                      <span className="text-[11px] text-[var(--accent)] block font-semibold">
                        Hedef Kalori
                      </span>
                      <b className="font-mono text-lg tabular-nums text-[var(--accent)]">
                        {targetCalories}
                      </b>
                      <span className="text-[10px] text-[var(--muted)] block">
                        TDEE: {tdee}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                      <span className="text-[11px] text-emerald-400 block font-semibold">
                        Protein
                      </span>
                      <b className="font-mono text-lg tabular-nums">
                        {macroGrams.proteinG}g
                      </b>
                      <span className="text-[10px] text-[var(--muted)] block">
                        %{Math.round(macroGrams.ratios.p * 100)}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                      <span className="text-[11px] text-sky-400 block font-semibold">
                        Karbonhidrat
                      </span>
                      <b className="font-mono text-lg tabular-nums">
                        {macroGrams.carbsG}g
                      </b>
                      <span className="text-[10px] text-[var(--muted)] block">
                        %{Math.round(macroGrams.ratios.c * 100)}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-center">
                      <span className="text-[11px] text-amber-400 block font-semibold">
                        Yağ
                      </span>
                      <b className="font-mono text-lg tabular-nums">
                        {macroGrams.fatG}g
                      </b>
                      <span className="text-[10px] text-[var(--muted)] block">
                        %{Math.round(macroGrams.ratios.f * 100)}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        await updateProfile({
                          dailyCalorieTarget: targetCalories,
                        });
                        toast.success(
                          `${targetCalories} kcal günlük hedef olarak kaydedildi.`
                        );
                      }}
                    >
                      Profile Günlük Kalori Hedefi Olarak Kaydet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: 1RM & PLATE CALCULATOR */}
          <TabsContent value="strength" className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* 1RM Calculator */}
              <Card>
                <CardHeader>
                  <CardTitle>Tahmini 1RM Hesaplayıcı</CardTitle>
                  <CardDescription>
                    Kaldırılan ağırlık ve tekrar sayısına göre maksimum tek
                    tekrar tahmini & çalışma yüzdeleri
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Ağırlık (kg)</Label>
                      <Input
                        type="number"
                        step="0.5"
                        value={ormWeight}
                        onChange={(e) => setOrmWeight(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Tekrar Sayısı</Label>
                      <Input
                        type="number"
                        min={1}
                        max={30}
                        value={ormReps}
                        onChange={(e) =>
                          setOrmReps(Math.max(1, Number(e.target.value)))
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-4 text-center">
                      <span className="text-xs text-[var(--muted)] block">
                        Epley Tahmini 1RM
                      </span>
                      <span className="font-display text-3xl font-bold text-[var(--accent)] tabular-nums">
                        {epley1Rm} kg
                      </span>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-center">
                      <span className="text-xs text-[var(--muted)] block">
                        Brzycki Tahmini 1RM
                      </span>
                      <span className="font-display text-3xl font-bold tabular-nums">
                        {brzycki1Rm} kg
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
                    {[100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50].map(
                      (pct) => (
                        <div
                          key={pct}
                          className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-center"
                        >
                          <span className="text-[10px] text-[var(--muted)] block">
                            %{pct}
                          </span>
                          <b className="font-mono text-xs tabular-nums">
                            {Math.round(((epley1Rm * pct) / 100) * 2) / 2} kg
                          </b>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Plate Calculator */}
              <Card>
                <CardHeader>
                  <CardTitle>Plaka Hesaplayıcı</CardTitle>
                  <CardDescription>
                    Hedef ağırlık için barın her iki tarafına takılacak plaka
                    kombinasyonu
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Hedef Toplam Ağırlık (kg)</Label>
                      <Input
                        type="number"
                        step="2.5"
                        min={barWeight}
                        value={plateTarget}
                        onChange={(e) => setPlateTarget(Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Bar Ağırlığı</Label>
                      <select
                        value={barWeight}
                        onChange={(e) => setBarWeight(Number(e.target.value))}
                        className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm"
                      >
                        <option value={20}>Olimpik Bar (20 kg)</option>
                        <option value={15}>Kadın Barı (15 kg)</option>
                        <option value={10}>Kısa / EZ Bar (10 kg)</option>
                      </select>
                    </div>
                  </div>

                  {/* Visual Barbell Representation */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                      <span>
                        Taraf Başı:{" "}
                        <b className="text-[var(--text)]">
                          {plateBreakdown.perSideKg} kg
                        </b>
                      </span>
                      <span>
                        Toplam:{" "}
                        <b className="text-[var(--accent)]">
                          {plateBreakdown.achievableWeightKg} kg
                        </b>
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-1 py-4 overflow-x-auto">
                      <div className="h-2.5 w-8 rounded-l bg-zinc-500 shrink-0" />
                      {[...plateBreakdown.plates].reverse().flatMap((p) =>
                        Array.from({ length: p.countPerSide }, (_, i) => (
                          <div
                            key={`l-${p.weight}-${i}`}
                            className={`flex items-center justify-center rounded border px-1.5 font-mono text-[11px] font-bold shrink-0 ${p.colorClass}`}
                            style={{
                              height: `${Math.max(36, Math.min(82, p.weight * 2.5 + 32))}px`,
                            }}
                          >
                            {p.weight}
                          </div>
                        ))
                      )}
                      <div className="h-3 w-20 bg-zinc-400 shrink-0" />
                      {plateBreakdown.plates.flatMap((p) =>
                        Array.from({ length: p.countPerSide }, (_, i) => (
                          <div
                            key={`r-${p.weight}-${i}`}
                            className={`flex items-center justify-center rounded border px-1.5 font-mono text-[11px] font-bold shrink-0 ${p.colorClass}`}
                            style={{
                              height: `${Math.max(36, Math.min(82, p.weight * 2.5 + 32))}px`,
                            }}
                          >
                            {p.weight}
                          </div>
                        ))
                      )}
                      <div className="h-2.5 w-8 rounded-r bg-zinc-500 shrink-0" />
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center">
                      {plateBreakdown.plates.length === 0 ? (
                        <span className="text-xs text-[var(--muted)]">
                          Sadece boş bar ({barWeight} kg)
                        </span>
                      ) : (
                        plateBreakdown.plates.map((p) => (
                          <Badge key={p.weight} variant="outline">
                            {p.countPerSide} × {p.weight} kg (her taraf)
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: TIMERS & STOPWATCH */}
          <TabsContent value="timers" className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Rest Timer */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-[var(--accent)]" />
                    Set Arası Dinlenme Zamanlayıcısı
                  </CardTitle>
                  <CardDescription>
                    Antrenman modülüyle senkronize geri sayım sayacı
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center">
                    <span className="font-mono text-5xl font-bold tabular-nums text-[var(--accent)]">
                      {formatTimerMMSS(
                        restTimer ? restTimer.remainingSeconds : customRestSec
                      )}
                    </span>
                    <p className="text-xs text-[var(--muted)] mt-2">
                      {restTimer
                        ? restTimer.running
                          ? "Geri sayım çalışıyor..."
                          : "Duraklatıldı"
                        : "Hazır — bir süre seçip başlatın"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 justify-center">
                    {[45, 60, 90, 120, 180].map((sec) => (
                      <Button
                        key={sec}
                        variant="outline"
                        size="sm"
                        onClick={() => startRestTimer(sec, "Dinlenme")}
                      >
                        {sec} sn
                      </Button>
                    ))}
                  </div>

                  <div className="flex items-end gap-2">
                    <div className="flex-1 space-y-1">
                      <Label>Özel Süre (sn)</Label>
                      <Input
                        type="number"
                        min={5}
                        value={customRestSec}
                        onChange={(e) =>
                          setCustomRestSec(Number(e.target.value))
                        }
                      />
                    </div>
                    <Button
                      onClick={() =>
                        startRestTimer(customRestSec, "Özel Dinlenme")
                      }
                    >
                      <Play className="h-4 w-4" /> Başlat
                    </Button>
                    {restTimer ? (
                      <>
                        <Button
                          variant="secondary"
                          onClick={toggleRestTimer}
                        >
                          {restTimer.running ? "Duraklat" : "Devam"}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => adjustRestTimer(15)}
                        >
                          +15sn
                        </Button>
                        <Button variant="destructive" onClick={stopRestTimer}>
                          Sıfırla
                        </Button>
                      </>
                    ) : null}
                  </div>
                </CardContent>
              </Card>

              {/* Stopwatch */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-[var(--accent)]" />
                    Antrenman Kronometresi
                  </CardTitle>
                  <CardDescription>
                    Plank, HIIT aralıkları veya set süresi ölçümü için tur
                    destekli kronometre
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6 text-center">
                    <span className="font-mono text-5xl font-bold tabular-nums">
                      {formatTimerMMSS(Math.floor(swMs / 1000))}
                    </span>
                    <span className="font-mono text-xl text-[var(--muted)] ml-1">
                      .{Math.floor((swMs % 1000) / 100)}
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    <Button onClick={() => setSwRunning((r) => !r)}>
                      {swRunning ? (
                        <>
                          <Pause className="h-4 w-4" /> Duraklat
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" /> Başlat
                        </>
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={swMs === 0}
                      onClick={() => setSwLaps((prev) => [swMs, ...prev])}
                    >
                      Tur Kaydet
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSwRunning(false);
                        setSwMs(0);
                        setSwLaps([]);
                      }}
                    >
                      <RotateCcw className="h-4 w-4" /> Sıfırla
                    </Button>
                  </div>

                  {swLaps.length > 0 ? (
                    <div className="max-h-36 overflow-y-auto divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3">
                      {swLaps.map((lapMs, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between py-2 text-xs font-mono"
                        >
                          <span className="text-[var(--muted)]">
                            Tur #{swLaps.length - idx}
                          </span>
                          <span>
                            {formatTimerMMSS(Math.floor(lapMs / 1000))}.
                            {Math.floor((lapMs % 1000) / 100)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 4: DAILY ACTIVITY, WATER & WORKOUT NOTES */}
          <TabsContent value="daily" className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Water Tracker */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-sky-400" />
                    Su Tüketimi Takibi (Bugün)
                  </CardTitle>
                  <CardDescription>
                    Günlük hedef: {formatNum(waterTarget)} ml • Dashboard ile
                    senkronize
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="font-display text-4xl font-bold tabular-nums text-sky-400">
                        {formatNum(currentDayWater)}
                      </span>
                      <span className="text-sm text-[var(--muted)] ml-1">
                        / {formatNum(waterTarget)} ml
                      </span>
                    </div>
                    <Badge variant="sky">%{waterPct}</Badge>
                  </div>
                  <Progress
                    value={waterPct}
                    indicatorClassName="bg-sky-400"
                  />
                  <div className="grid grid-cols-4 gap-2">
                    {[250, 500, 1000].map((ml) => (
                      <Button
                        key={ml}
                        variant="secondary"
                        size="sm"
                        onClick={() => quickAddWater(ml)}
                      >
                        +{ml}ml
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => quickAddWater(-250)}
                    >
                      -250ml
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Daily Steps & Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Footprints className="h-4 w-4 text-[var(--accent)]" />
                    Günlük Aktivite, Kalori & Adım Takibi
                  </CardTitle>
                  <CardDescription>
                    Dashboard aktivite kartlarıyla otomatik senkronize edilir
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveActivity} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label>Tarih</Label>
                        <Input
                          type="date"
                          value={actDate}
                          onChange={(e) =>
                            handleActivityDateChange(e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Adım Sayısı</Label>
                        <Input
                          type="number"
                          min={0}
                          value={stepsInput}
                          onChange={(e) =>
                            setStepsInput(Number(e.target.value))
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Aktif Süre (dk)</Label>
                        <Input
                          type="number"
                          min={0}
                          value={activeMinInput}
                          onChange={(e) =>
                            setActiveMinInput(Number(e.target.value))
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Yakılan Kalori (kcal)</Label>
                        <Input
                          type="number"
                          min={0}
                          value={calBurnedInput}
                          onChange={(e) =>
                            setCalBurnedInput(Number(e.target.value))
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label>Alınan Kalori (kcal - İsteğe Bağlı)</Label>
                      <Input
                        type="number"
                        min={0}
                        placeholder="2300"
                        value={calIntakeInput}
                        onChange={(e) => setCalIntakeInput(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      Aktiviteyi Kaydet
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Workout Notes Journal */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <NotebookPen className="h-4 w-4 text-[var(--accent)]" />
                  Antrenman Notları & Günlük
                </CardTitle>
                <CardDescription>
                  Form ipuçları, sakatlık/ağrı takibi, beslenme veya antrenman
                  gözlemleri
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <form
                  onSubmit={handleCreateNote}
                  className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
                >
                  <div className="space-y-1">
                    <Label>Başlık</Label>
                    <Input
                      placeholder="Örn: Bench Press dirsek açısı"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Etiket</Label>
                    <select
                      value={noteTag}
                      onChange={(e) => setNoteTag(e.target.value)}
                      className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm"
                    >
                      <option value="Genel">Genel</option>
                      <option value="Teknik">Teknik</option>
                      <option value="Beslenme">Beslenme</option>
                      <option value="Toparlanma">Toparlanma</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Tarih</Label>
                    <Input
                      type="date"
                      value={noteDate}
                      onChange={(e) => setNoteDate(e.target.value)}
                    />
                  </div>
                  <Button type="submit">
                    <Plus className="h-4 w-4" /> Not Ekle
                  </Button>
                  <div className="md:col-span-4">
                    <Textarea
                      rows={2}
                      placeholder="Not içeriğini yazın..."
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                    />
                  </div>
                </form>

                {vault.workoutNotes.length === 0 ? (
                  <EmptyState
                    icon={NotebookPen}
                    title="Henüz antrenman notu yok"
                    description="Teknik gözlemlerinizi ve antrenman notlarınızı yukarıdan kaydedebilirsiniz."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {vault.workoutNotes.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-sm">
                                {n.title}
                              </h4>
                              <Badge variant="outline">{n.tag}</Badge>
                            </div>
                            <span className="text-[11px] text-[var(--muted)]">
                              {formatDateTR(n.noteDate, {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <button
                            type="button"
                            aria-label="Notu sil"
                            onClick={async () => {
                              await deleteWorkoutNote(n.id);
                              toast.success("Not silindi.");
                            }}
                            className="p-1 text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[var(--muted)] leading-relaxed">
                          {n.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
