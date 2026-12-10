"use client";

import React, { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Award,
  Flame,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
import {
  calculateEpley1RM,
  formatDateTR,
  getBestPRMap,
  todayISO,
} from "@/lib/fitness-math";
import { manualPrSchema } from "@/types/fitness";

type ManualPrValues = {
  exerciseId: string;
  weightKg: number;
  reps: number;
  achievedAt: string;
  notes?: string | null;
};

const normalizeSearch = (value: string) => value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");

const BIG_FOUR = [
  { id: "bench-press", label: "Bench Press PR" },
  { id: "barbell-squat", label: "Squat PR" },
  { id: "deadlift", label: "Deadlift PR" },
  { id: "overhead-press", label: "Overhead Press PR" },
];

export default function PRTrackerPage() {
  const { allExercises, vault, addManualPR, deletePR } = useAppData();

  const [searchQuery, setSearchQuery] = useState("");
  const [entryQuery, setEntryQuery] = useState("");
  const [chartQuery, setChartQuery] = useState("");
  const [muscle, setMuscle] = useState("");
  const [sortBy, setSortBy] = useState("1rm");
  const exerciseMap = useMemo(() => new Map(allExercises.map(ex => [ex.id, ex])), [allExercises]);
  const muscles = useMemo(() => [...new Set(allExercises.map(ex => ex.primaryMuscle))].sort(), [allExercises]);
  const [selectedExerciseId, setSelectedExerciseId] =
    useState<string>("bench-press");
  const [newPrBanner, setNewPrBanner] = useState<{
    exerciseName: string;
    weightKg: number;
    reps: number;
    estimated1Rm: number;
  } | null>(null);

  const bestMap = useMemo(
    () => getBestPRMap(vault.personalRecords),
    [vault.personalRecords]
  );

  const trackedExercises = useMemo(() => {
    const q = normalizeSearch(searchQuery.trim());
    return Object.values(bestMap)
      .filter(item => (!muscle || exerciseMap.get(item.exerciseId)?.primaryMuscle === muscle) && normalizeSearch(item.exerciseName).includes(q))
      .sort((a, b) => sortBy === "weight" ? b.maxWeight.weightKg - a.maxWeight.weightKg : sortBy === "recent" ? Math.max(...b.history.map(p => Date.parse(p.achievedAt))) - Math.max(...a.history.map(p => Date.parse(p.achievedAt))) : sortBy === "name" ? a.exerciseName.localeCompare(b.exerciseName, "tr") : b.best1Rm.estimated1Rm - a.best1Rm.estimated1Rm);
  }, [bestMap, searchQuery, muscle, sortBy, exerciseMap]);

  const activeChartExerciseId = useMemo(() => {
    return selectedExerciseId;
  }, [selectedExerciseId]);

  const activeHistory = useMemo(() => {
    const entry = bestMap[activeChartExerciseId];
    return entry ? entry.history : [];
  }, [bestMap, activeChartExerciseId]);

  const chartData = useMemo(() => {
    return activeHistory.map((p) => ({
      date: formatDateTR(p.achievedAt),
      estimated1Rm: p.estimated1Rm,
      weightKg: p.weightKg,
      reps: p.reps,
    }));
  }, [activeHistory]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ManualPrValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(manualPrSchema) as any,
    defaultValues: {
      exerciseId: "bench-press",
      weightKg: 80,
      reps: 5,
      achievedAt: todayISO(),
      notes: "",
    },
  });

  const entryId = useWatch({ control, name: "exerciseId" });
  const entryMatches = allExercises.filter(ex => normalizeSearch(`${ex.name} ${ex.primaryMuscle}`).includes(normalizeSearch(entryQuery.trim())));
  const chartMatches = allExercises.filter(ex => normalizeSearch(`${ex.name} ${ex.primaryMuscle}`).includes(normalizeSearch(chartQuery.trim())));
  const liveWeight = Number(useWatch({ control, name: "weightKg" }) || 0);
  const liveReps = Number(useWatch({ control, name: "reps" }) || 1);
  const livePreview1RM = calculateEpley1RM(liveWeight, liveReps);

  async function onSubmit(values: ManualPrValues) {
    const res = await addManualPR({
      exerciseId: values.exerciseId,
      weightKg: values.weightKg,
      reps: values.reps,
      achievedAt: values.achievedAt,
      notes: values.notes ?? null,
    });
    setSelectedExerciseId(values.exerciseId);
    if (res.isNewBest) {
      setNewPrBanner({
        exerciseName: res.pr.exerciseName,
        weightKg: res.pr.weightKg,
        reps: res.pr.reps,
        estimated1Rm: res.pr.estimated1Rm,
      });
    } else {
      toast.success("PR kaydı tarihçeye eklendi.");
    }
    reset({
      exerciseId: values.exerciseId,
      weightKg: values.weightKg,
      reps: values.reps,
      achievedAt: todayISO(),
      notes: "",
    });
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-prs space-y-6">
        {/* Header */}
        <div className="ip-v2-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="ip-v2-kicker"><span>07</span>PERFORMANS / REKORLAR</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              PR Tracker — Kişisel Rekorlar
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Büyük 4 temel hareket ve diğer tüm egzersizler için en yüksek
              ağırlık, tekrar, tahmini 1RM ve rekor tarihçesi.
            </p>
          </div>
          <Badge variant="lime" className="self-start sm:self-auto px-3 py-1">
            <Trophy className="h-3.5 w-3.5" />
            {Object.keys(bestMap).length} Hareket Takip Ediliyor
          </Badge>
        </div>

        {/* Visual New PR Banner */}
        {newPrBanner ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[var(--accent)]/50 bg-gradient-to-r from-[var(--accent-soft)] to-[var(--surface)] p-4 animate-lime-pulse">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  Yeni Kişisel Rekor Kaydedildi!
                </p>
                <p className="font-display text-lg font-bold">
                  {newPrBanner.exerciseName} — {newPrBanner.weightKg} kg ×{" "}
                  {newPrBanner.reps} tekrar (Tahmini 1RM:{" "}
                  {newPrBanner.estimated1Rm} kg)
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setNewPrBanner(null)}
            >
              Kapat
            </Button>
          </div>
        ) : null}

        {/* Big 4 Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {BIG_FOUR.map((lift) => {
            const best = bestMap[lift.id];
            const isSelected = activeChartExerciseId === lift.id;
            return (
              <button
                key={lift.id}
                type="button"
                onClick={() => setSelectedExerciseId(lift.id)}
                className={`text-left rounded-xl border p-4 sm:p-5 transition-all cursor-pointer ${
                  isSelected
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    {lift.label}
                  </span>
                  <Trophy
                    className={`h-4 w-4 ${
                      best ? "text-[var(--accent)]" : "text-[var(--muted)]/50"
                    }`}
                  />
                </div>
                {best ? (
                  <>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-bold tabular-nums">
                        {best.best1Rm.estimated1Rm}
                      </span>
                      <span className="text-xs font-semibold text-[var(--muted)]">
                        kg (1RM)
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-[var(--muted)]">
                      <span>
                        En iyi:{" "}
                        <b className="text-[var(--text)]">
                          {best.maxWeight.weightKg}×{best.maxWeight.reps}
                        </b>
                      </span>
                      <span>{formatDateTR(best.best1Rm.achievedAt)}</span>
                    </div>
                  </>
                ) : (
                  <div className="mt-4">
                    <p className="font-display text-xl font-bold text-[var(--muted)]">
                      —
                    </p>
                    <p className="text-[11px] text-[var(--muted)] mt-1">
                      Henüz kayıt yok
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Manual PR Entry + Progression Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[var(--accent)]" />
                Yeni PR Ekle
              </CardTitle>
              <CardDescription>
                Antrenmanlardan otomatik eklenenlere ek olarak manuel PR
                kaydedebilirsiniz.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="pr-ex">Hareket</Label>
                  <Input id="pr-ex" placeholder="Hareket veya kas grubu ara..." value={entryQuery} onChange={e => setEntryQuery(e.target.value)} autoComplete="off" />
                  <input type="hidden" {...register("exerciseId")} />
                  <p className="text-xs text-[var(--muted)]">Seçili: {exerciseMap.get(entryId)?.name ?? "Hareket seçin"} · {entryMatches.length} sonuç</p>
                  <div className="max-h-40 overflow-y-auto rounded-lg border border-[var(--border)]" aria-label="Hareket seçenekleri">
                    {entryMatches.map(ex => <button key={ex.id} type="button" aria-pressed={entryId === ex.id} onClick={() => setValue("exerciseId", ex.id, {shouldValidate: true, shouldDirty: true})} className={`block w-full text-left px-3 py-2 text-sm ${entryId === ex.id ? "bg-[var(--accent-soft)] font-bold" : "hover:bg-[var(--surface)]"}`}>{ex.name} <span className="text-xs text-[var(--muted)]">({ex.primaryMuscle})</span></button>)}
                    {!entryMatches.length && <p className="p-3 text-xs">Hareket bulunamadı.</p>}
                  </div>
                  {errors.exerciseId && <p className="text-xs text-[var(--danger)]">Hareket seçin.</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="pr-weight">Ağırlık (kg)</Label>
                    <Input
                      id="pr-weight"
                      type="number"
                      step="0.5"
                      {...register("weightKg")}
                    />
                    {errors.weightKg ? (
                      <p className="text-xs text-[var(--danger)]">
                        {errors.weightKg.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pr-reps">Tekrar</Label>
                    <Input
                      id="pr-reps"
                      type="number"
                      min="1"
                      {...register("reps")}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-[var(--muted)]">
                    Tahmini 1RM (Epley):
                  </span>
                  <span className="font-mono text-sm font-bold text-[var(--accent)] tabular-nums">
                    {livePreview1RM} kg
                  </span>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pr-date">Tarih</Label>
                  <Input
                    id="pr-date"
                    type="date"
                    {...register("achievedAt")}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pr-note">Not (İsteğe Bağlı)</Label>
                  <Input
                    id="pr-note"
                    placeholder="Kemer/sargı yok, temiz form..."
                    {...register("notes")}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  <Plus className="h-4 w-4" /> PR Kaydet
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[var(--accent)]" />
                    Hareket Bazlı Gelişim Grafiği
                  </CardTitle>
                  <CardDescription>
                    Seçili hareketin zaman içindeki ağırlık ve tahmini 1RM
                    gelişimi
                  </CardDescription>
                </div>
                <div className="space-y-2 w-full sm:max-w-xs">
                <Input aria-label="Grafik hareketi ara" placeholder="Grafik hareketi ara..." value={chartQuery} onChange={e => setChartQuery(e.target.value)} />
                <select
                  aria-label="Grafik hareketi"
                  value={activeChartExerciseId}
                  onChange={(e) => setSelectedExerciseId(e.target.value)}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text)] max-w-xs"
                >
                  {allExercises.filter(ex => ex.id === activeChartExerciseId || chartMatches.includes(ex)).map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {chartData.length === 0 ? (
                <EmptyState
                  icon={Trophy}
                  title="Bu hareket için henüz PR yok"
                  description="Antrenmanda bu hareketi tamamladığınızda veya soldan manuel eklediğinizde ilerleme grafiği otomatik oluşur."
                />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(138,148,166,0.15)"
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: "#8a94a6", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={["auto", "auto"]}
                        tick={{ fill: "#8a94a6", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={42}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#171c23",
                          borderColor: "#232a35",
                          borderRadius: "10px",
                          color: "#f3f5f8",
                          fontSize: "12px",
                        }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="estimated1Rm"
                        name="Tahmini 1RM (kg)"
                        stroke="#b8ff3c"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: "#b8ff3c" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="weightKg"
                        name="Kaldırılan Ağırlık (kg)"
                        stroke="#38bdf8"
                        strokeWidth={2}
                        dot={{ r: 3.5, fill: "#38bdf8" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* History for selected exercise */}
              {activeHistory.length > 0 ? (
                <div className="border-t border-[var(--border)] pt-3">
                  <p className="text-xs font-semibold text-[var(--muted)] mb-2">
                    Rekor Tarihçesi ({activeHistory.length} kayıt)
                  </p>
                  <div className="max-h-48 overflow-y-auto divide-y divide-[var(--border)]">
                    {[...activeHistory].reverse().map((pr) => (
                      <div
                        key={pr.id}
                        className="flex items-center justify-between py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {formatDateTR(pr.achievedAt, {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <Badge
                            variant={
                              pr.source === "workout" ? "emerald" : "outline"
                            }
                          >
                            {pr.source === "workout" ? "Antrenman" : "Manuel"}
                          </Badge>
                          {pr.notes ? (
                            <span className="text-[var(--muted)] hidden sm:inline">
                              • {pr.notes}
                            </span>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-semibold tabular-nums">
                            {pr.weightKg} kg × {pr.reps}
                          </span>
                          <span className="font-mono text-[var(--accent)] tabular-nums">
                            1RM {pr.estimated1Rm} kg
                          </span>
                          <button
                            type="button"
                            aria-label="PR kaydını sil"
                            onClick={async () => {
                              await deletePR(pr.id);
                              toast.success("PR kaydı silindi.");
                            }}
                            className="p-1 text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* All Tracked Exercises PR Leaderboard */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Tüm Hareketler — PR Özeti</CardTitle>
              <CardDescription>
                En yüksek ağırlık, en yüksek tekrar ve tahmini 1RM rekorlarınız
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Hareket ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              <select aria-label="Kas grubu filtresi" value={muscle} onChange={e => setMuscle(e.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-sm"><option value="">Tüm kas grupları</option>{muscles.map(m => <option key={m} value={m}>{m}</option>)}</select>
              <select aria-label="Rekor sıralaması" value={sortBy} onChange={e => setSortBy(e.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-sm"><option value="1rm">En yüksek 1RM</option><option value="weight">En yüksek ağırlık</option><option value="recent">En yeni kayıt</option><option value="name">Hareket adı</option></select>
              <span className="self-center text-xs text-[var(--muted)]">{trackedExercises.length} sonuç</span>
            </div>
            {trackedExercises.length === 0 ? (
              <EmptyState
                icon={Flame}
                title={searchQuery || muscle ? "Aramaya uygun rekor bulunamadı" : "Henüz kişisel rekor kaydı bulunmuyor"}
                description="Bir antrenmanı tamamladığınızda veya yukarıdan manuel eklediğinizde rekorlarınız burada listelenir."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-[var(--muted)] border-b border-[var(--border)] text-left">
                      <th className="py-2.5 pr-4">Hareket</th>
                      <th className="py-2.5 pr-4">En Yüksek Ağırlık</th>
                      <th className="py-2.5 pr-4">En Yüksek Tekrar</th>
                      <th className="py-2.5 pr-4">Tahmini 1RM</th>
                      <th className="py-2.5 pr-4">Son Tarih</th>
                      <th className="py-2.5 text-right">Analiz</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {trackedExercises.map((item) => (
                      <tr
                        key={item.exerciseId}
                        className={
                          item.exerciseId === activeChartExerciseId
                            ? "bg-[var(--accent-soft)]/40"
                            : ""
                        }
                      >
                        <td className="py-3 pr-4 font-semibold">
                          {item.exerciseName}
                        </td>
                        <td className="py-3 pr-4 font-mono tabular-nums">
                          {item.maxWeight.weightKg} kg × {item.maxWeight.reps}
                        </td>
                        <td className="py-3 pr-4 font-mono tabular-nums">
                          {item.maxReps.reps} tekrar ({item.maxReps.weightKg} kg)
                        </td>
                        <td className="py-3 pr-4 font-mono font-bold text-[var(--accent)] tabular-nums">
                          {item.best1Rm.estimated1Rm} kg
                        </td>
                        <td className="py-3 pr-4 text-xs text-[var(--muted)]">
                          {formatDateTR(item.best1Rm.achievedAt)}
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setSelectedExerciseId(item.exerciseId)
                            }
                          >
                            Grafiği Gör
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
