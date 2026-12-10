"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  Dumbbell,
  Flame,
  Scale,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/app-shell";
import { useAppData } from "@/components/providers/app-data-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import {
  calculateEpley1RM,
  daysAgoISO,
  formatDateTR,
  startOfWeekISO,
} from "@/lib/fitness-math";
import { formatNum } from "@/lib/utils";
import { MUSCLE_GROUPS } from "@/types/fitness";

type PeriodFilter = "daily" | "weekly" | "monthly" | "yearly";

const PERIOD_LABELS: Record<PeriodFilter, { label: string; days: number }> = {
  daily: { label: "Günlük (14 Gün)", days: 14 },
  weekly: { label: "Haftalık (12 Hafta)", days: 84 },
  monthly: { label: "Aylık (6 Ay)", days: 180 },
  yearly: { label: "Yıllık (365 Gün)", days: 365 },
};

const MUSCLE_COLORS = [
  "#b8ff3c",
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#f472b6",
  "#a78bfa",
  "#fb7185",
  "#94a3b8",
];

export default function AnalyticsPage() {
  const { allExercises, vault } = useAppData();
  const [period, setPeriod] = useState<PeriodFilter>("weekly");
  const [selectedExerciseId, setSelectedExerciseId] =
    useState<string>("bench-press");

  const cutoffDate = useMemo(
    () => daysAgoISO(PERIOD_LABELS[period].days),
    [period]
  );

  const filteredWorkouts = useMemo(
    () =>
      vault.workouts
        .filter((w) => w.startedAt.slice(0, 10) >= cutoffDate)
        .sort((a, b) => a.startedAt.localeCompare(b.startedAt)),
    [vault.workouts, cutoffDate]
  );

  const filteredWeights = useMemo(
    () =>
      vault.weightLogs
        .filter((w) => w.loggedDate >= cutoffDate)
        .sort((a, b) => a.loggedDate.localeCompare(b.loggedDate)),
    [vault.weightLogs, cutoffDate]
  );

  // Totals for selected period
  const periodTotals = useMemo(() => {
    const sets = filteredWorkouts.reduce((s, w) => s + w.totalSets, 0);
    const reps = filteredWorkouts.reduce((s, w) => s + w.totalReps, 0);
    const volume = filteredWorkouts.reduce((s, w) => s + w.totalVolumeKg, 0);
    const minutes = Math.round(
      filteredWorkouts.reduce((s, w) => s + w.durationSeconds, 0) / 60
    );
    return {
      workouts: filteredWorkouts.length,
      sets,
      reps,
      volume: Math.round(volume),
      minutes,
    };
  }, [filteredWorkouts]);

  // Weight chart data
  const weightSeries = useMemo(
    () =>
      filteredWeights.map((w) => ({
        label: formatDateTR(w.loggedDate),
        kilo: w.weightKg,
      })),
    [filteredWeights]
  );

  // Bucketed Volume & Frequency chart (daily / weekly / monthly / yearly)
  const volumeAndFrequencySeries = useMemo(() => {
    const buckets: Record<
      string,
      {
        key: string;
        label: string;
        volume: number;
        workouts: number;
        sets: number;
        reps: number;
      }
    > = {};

    for (const w of filteredWorkouts) {
      const dateStr = w.startedAt.slice(0, 10);
      let key = dateStr;
      let label = formatDateTR(dateStr);

      if (period === "weekly") {
        key = startOfWeekISO(new Date(`${dateStr}T00:00:00`));
        label = `${formatDateTR(key)} Hf`;
      } else if (period === "monthly" || period === "yearly") {
        key = dateStr.slice(0, 7);
        label = new Date(`${key}-01T00:00:00`).toLocaleDateString("tr-TR", {
          month: "short",
          year: "2-digit",
        });
      }

      if (!buckets[key]) {
        buckets[key] = { key, label, volume: 0, workouts: 0, sets: 0, reps: 0 };
      }
      buckets[key].volume += w.totalVolumeKg;
      buckets[key].workouts += 1;
      buckets[key].sets += w.totalSets;
      buckets[key].reps += w.totalReps;
    }

    return Object.values(buckets).sort((a, b) => a.key.localeCompare(b.key));
  }, [filteredWorkouts, period]);

  // Muscle Group Distribution (Sets & Volume)
  const muscleDistribution = useMemo(() => {
    const counts: Record<string, { muscle: string; sets: number; volume: number }> =
      {};
    for (const m of MUSCLE_GROUPS) {
      counts[m] = { muscle: m, sets: 0, volume: 0 };
    }
    for (const w of filteredWorkouts) {
      for (const ex of w.exercises) {
        const target = counts[ex.primaryMuscle] ?? counts["Diğer"];
        const done = ex.sets.filter((s) => s.completed);
        target.sets += done.length;
        target.volume += done.reduce((s, item) => s + item.weightKg * item.reps, 0);
      }
    }
    return Object.values(counts).filter((x) => x.sets > 0);
  }, [filteredWorkouts]);

  // Exercise progression (Max weight & Estimated 1RM from workouts + PRs)
  const exerciseProgressSeries = useMemo(() => {
    const points: Record<
      string,
      { date: string; label: string; maxWeight: number; e1rm: number }
    > = {};

    for (const w of filteredWorkouts) {
      const ex = w.exercises.find((e) => e.exerciseId === selectedExerciseId);
      if (!ex) continue;
      const done = ex.sets.filter((s) => s.completed && s.weightKg > 0 && s.reps > 0);
      if (!done.length) continue;
      const dateStr = w.startedAt.slice(0, 10);
      const maxWeight = Math.max(...done.map((s) => s.weightKg));
      const e1rm = Math.max(
        ...done.map((s) => calculateEpley1RM(s.weightKg, s.reps))
      );
      points[dateStr] = {
        date: dateStr,
        label: formatDateTR(dateStr),
        maxWeight,
        e1rm,
      };
    }

    for (const pr of vault.personalRecords) {
      if (
        pr.exerciseId === selectedExerciseId &&
        pr.achievedAt >= cutoffDate
      ) {
        const existing = points[pr.achievedAt];
        if (!existing || pr.estimated1Rm > existing.e1rm) {
          points[pr.achievedAt] = {
            date: pr.achievedAt,
            label: formatDateTR(pr.achievedAt),
            maxWeight: Math.max(existing?.maxWeight ?? 0, pr.weightKg),
            e1rm: Math.max(existing?.e1rm ?? 0, pr.estimated1Rm),
          };
        }
      }
    }

    return Object.values(points).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredWorkouts, vault.personalRecords, selectedExerciseId, cutoffDate]);

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-analytics space-y-6">
        {/* Header & Period Filter */}
        <div className="ip-v2-heading flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="ip-v2-kicker"><span>06</span>PERFORMANS / ANALİZ</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Gelişim Analizi
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Kilo, hareket gelişimi, tahmini 1RM, hacim ve kas grubu dağılımı.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
            {(
              [
                { id: "daily", lbl: "Günlük" },
                { id: "weekly", lbl: "Haftalık" },
                { id: "monthly", lbl: "Aylık" },
                { id: "yearly", lbl: "Yıllık" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  period === opt.id
                    ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {opt.lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Dönem Antrenmanı"
            value={periodTotals.workouts}
            unit="oturum"
            icon={Calendar}
            accent
            subtext={PERIOD_LABELS[period].label}
          />
          <StatCard
            label="Toplam Hacim"
            value={formatNum(periodTotals.volume)}
            unit="kg"
            icon={Dumbbell}
            subtext={`${periodTotals.minutes} dk toplam çalışma`}
          />
          <StatCard
            label="Toplam Set"
            value={periodTotals.sets}
            unit="set"
            icon={Flame}
            subtext="Tamamlanan çalışma setleri"
          />
          <StatCard
            label="Toplam Tekrar"
            value={formatNum(periodTotals.reps)}
            unit="tekrar"
            icon={Activity}
            subtext="Tüm hareketler toplamı"
          />
        </div>

        {/* Charts Row 1: Weight & Volume */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[var(--accent)]" />
                Kilo Değişimi
              </CardTitle>
              <CardDescription>{PERIOD_LABELS[period].label}</CardDescription>
            </CardHeader>
            <CardContent>
              {weightSeries.length < 2 ? (
                <EmptyState
                  icon={Scale}
                  title="Yeterli kilo verisi yok"
                  description="Seçilen zaman aralığında grafik için en az 2 kilo kaydı gerekli."
                />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weightSeries}>
                      <defs>
                        <linearGradient id="anWeight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#b8ff3c" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#b8ff3c" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(138,148,166,0.15)" />
                      <XAxis dataKey="label" tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis domain={["dataMin - 1", "dataMax + 1"]} tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
                      <Tooltip contentStyle={{ backgroundColor: "#171c23", borderColor: "#232a35", borderRadius: "10px", fontSize: "12px" }} />
                      <Area type="monotone" dataKey="kilo" name="Kilo (kg)" stroke="#b8ff3c" strokeWidth={2.5} fill="url(#anWeight)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
                Antrenman Hacmi (kg)
              </CardTitle>
              <CardDescription>Dönemsel toplam kaldırılan yük</CardDescription>
            </CardHeader>
            <CardContent>
              {volumeAndFrequencySeries.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="Hacim verisi bulunmuyor"
                  description="Antrenman tamamladığınızda dönemsel hacim grafiği burada oluşur."
                />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={volumeAndFrequencySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(138,148,166,0.15)" />
                      <XAxis dataKey="label" tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                      <Tooltip contentStyle={{ backgroundColor: "#171c23", borderColor: "#232a35", borderRadius: "10px", fontSize: "12px" }} />
                      <Bar dataKey="volume" name="Hacim (kg)" fill="#b8ff3c" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2: Exercise Weight + 1RM Progression */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[var(--accent)]" />
                Hareket Bazlı Ağırlık & Tahmini 1RM Gelişimi
              </CardTitle>
              <CardDescription>
                Seçili egzersiz için en yüksek ağırlık ve tahmini 1RM trendi
              </CardDescription>
            </div>
            <select
              aria-label="Analiz edilecek hareket"
              value={selectedExerciseId}
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text)] max-w-xs"
            >
              {allExercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </CardHeader>
          <CardContent>
            {exerciseProgressSeries.length === 0 ? (
              <EmptyState
                icon={TrendingUp}
                title="Bu hareket için seçili dönemde kayıt yok"
                description="Başka bir hareket seçin veya antrenmanlarınıza bu hareketi ekleyip tamamlayın."
              />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={exerciseProgressSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(138,148,166,0.15)" />
                    <XAxis dataKey="label" tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={["auto", "auto"]} tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                    <Tooltip contentStyle={{ backgroundColor: "#171c23", borderColor: "#232a35", borderRadius: "10px", fontSize: "12px" }} />
                    <Legend />
                    <Line type="monotone" dataKey="e1rm" name="Tahmini 1RM (kg)" stroke="#b8ff3c" strokeWidth={2.5} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="maxWeight" name="Maks Ağırlık (kg)" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3.5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Charts Row 3: Muscle Distribution & Workout Frequency / Sets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Kas Gruplarına Göre Set Dağılımı</CardTitle>
              <CardDescription>
                Hangi kas grubuna kaç çalışma seti uygulandığı
              </CardDescription>
            </CardHeader>
            <CardContent>
              {muscleDistribution.length === 0 ? (
                <EmptyState
                  icon={Dumbbell}
                  title="Kas grubu dağılımı boş"
                  description="Tamamlanan antrenman setleri burada kas gruplarına göre görselleştirilir."
                />
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={muscleDistribution}
                        dataKey="sets"
                        nameKey="muscle"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={95}
                        paddingAngle={3}
                      >
                        {muscleDistribution.map((_, idx) => (
                          <Cell
                            key={idx}
                            fill={MUSCLE_COLORS[idx % MUSCLE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#171c23", borderColor: "#232a35", borderRadius: "10px", fontSize: "12px" }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Antrenman Sıklığı & Set İstatistikleri</CardTitle>
              <CardDescription>
                Dönemlere göre antrenman sayısı ve toplam set trendi
              </CardDescription>
            </CardHeader>
            <CardContent>
              {volumeAndFrequencySeries.length === 0 ? (
                <EmptyState
                  icon={Activity}
                  title="Sıklık verisi yok"
                  description="Düzenli antrenman kayıtları burada sıklık ve set çubuk grafiği olarak görünür."
                />
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={volumeAndFrequencySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(138,148,166,0.15)" />
                      <XAxis dataKey="label" tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#8a94a6", fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
                      <Tooltip contentStyle={{ backgroundColor: "#171c23", borderColor: "#232a35", borderRadius: "10px", fontSize: "12px" }} />
                      <Legend />
                      <Bar dataKey="workouts" name="Antrenman Sayısı" fill="#34d399" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="sets" name="Toplam Set" fill="#38bdf8" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
