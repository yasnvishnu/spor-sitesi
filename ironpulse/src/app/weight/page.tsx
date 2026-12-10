"use client";

import React, { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Pencil,
  Plus,
  Ruler,
  Scale,
  Target,
  Trash2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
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
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  calculateBMI,
  computeWeightAnalytics,
  daysAgoISO,
  formatDateTR,
  todayISO,
} from "@/lib/fitness-math";
import { formatNum } from "@/lib/utils";
import {
  measurementSchema,
  weightLogSchema,
  type BodyMeasurement,
} from "@/types/fitness";

type WeightFormValues = {
  loggedDate: string;
  weightKg: number;
  bodyFatPct: number | null;
  note?: string | null;
};

type MeasurementFormValues = {
  loggedDate: string;
  waistCm: number | null;
  chestCm: number | null;
  armCm: number | null;
  thighCm: number | null;
  hipCm: number | null;
  note?: string | null;
};

const MEASUREMENT_METRICS = [
  { key: "waistCm", label: "Bel", color: "#b8ff3c" },
  { key: "chestCm", label: "Göğüs", color: "#38bdf8" },
  { key: "armCm", label: "Kol", color: "#34d399" },
  { key: "thighCm", label: "Bacak", color: "#fbbf24" },
  { key: "hipCm", label: "Kalça", color: "#f472b6" },
] as const;

export default function WeightPage() {
  const {
    vault,
    updateProfile,
    upsertWeightLog,
    deleteWeightLog,
    upsertMeasurement,
    deleteMeasurement,
  } = useAppData();

  const [range, setRange] = useState<"30" | "90" | "all">("90");
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [startWeightInput, setStartWeightInput] = useState(
    vault.profile.startWeightKg?.toString() ?? ""
  );
  const [targetWeightInput, setTargetWeightInput] = useState(
    vault.profile.targetWeightKg?.toString() ?? ""
  );
  const [editingMeasurement, setEditingMeasurement] =
    useState<BodyMeasurement | null>(null);
  const [selectedMetricKeys, setSelectedMetricKeys] = useState<string[]>([
    "waistCm",
    "chestCm",
    "armCm",
  ]);

  const weightForm = useForm<WeightFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(weightLogSchema) as any,
    defaultValues: {
      loggedDate: todayISO(),
      weightKg: vault.weightLogs[0]?.weightKg ?? 75,
      bodyFatPct: null,
      note: "",
    },
  });

  const measForm = useForm<MeasurementFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(measurementSchema) as any,
    defaultValues: {
      loggedDate: todayISO(),
      waistCm: null,
      chestCm: null,
      armCm: null,
      thighCm: null,
      hipCm: null,
      note: "",
    },
  });

  const analytics = useMemo(
    () => computeWeightAnalytics(vault.weightLogs),
    [vault.weightLogs]
  );

  const bmiInfo = useMemo(() => {
    if (!analytics.latest || !vault.profile.heightCm) return null;
    return calculateBMI(analytics.latest.weightKg, vault.profile.heightCm);
  }, [analytics.latest, vault.profile.heightCm]);

  const goalSummary = useMemo(() => {
    const start =
      vault.profile.startWeightKg ?? analytics.first?.weightKg ?? null;
    const target = vault.profile.targetWeightKg;
    const current = analytics.latest?.weightKg ?? null;
    if (start === null || target === null || current === null) return null;

    const totalDelta = Math.abs(target - start);
    const doneDelta = target < start ? start - current : current - start;
    const pct =
      totalDelta < 0.05
        ? Math.abs(current - target) <= 0.2
          ? 100
          : 0
        : Math.max(0, Math.min(100, Math.round((doneDelta / totalDelta) * 100)));
    const remaining = Math.round((current - target) * 10) / 10;

    return { start, target, current, pct, remaining };
  }, [
    vault.profile.startWeightKg,
    vault.profile.targetWeightKg,
    analytics.first,
    analytics.latest,
  ]);

  const chartData = useMemo(() => {
    const sorted = [...vault.weightLogs].sort((a, b) =>
      a.loggedDate.localeCompare(b.loggedDate)
    );
    const cutoff =
      range === "30"
        ? daysAgoISO(30)
        : range === "90"
          ? daysAgoISO(90)
          : "0000-00-00";
    return sorted
      .filter((w) => w.loggedDate >= cutoff)
      .map((w) => ({
        date: w.loggedDate,
        label: formatDateTR(w.loggedDate),
        kilo: w.weightKg,
        yag: w.bodyFatPct,
      }));
  }, [vault.weightLogs, range]);

  const measurementChartData = useMemo(() => {
    return [...vault.measurements]
      .sort((a, b) => a.loggedDate.localeCompare(b.loggedDate))
      .map((m) => ({
        label: formatDateTR(m.loggedDate),
        waistCm: m.waistCm,
        chestCm: m.chestCm,
        armCm: m.armCm,
        thighCm: m.thighCm,
        hipCm: m.hipCm,
      }));
  }, [vault.measurements]);

  const sortedWeightsDesc = useMemo(
    () =>
      [...vault.weightLogs].sort((a, b) =>
        b.loggedDate.localeCompare(a.loggedDate)
      ),
    [vault.weightLogs]
  );

  const sortedMeasurementsDesc = useMemo(
    () =>
      [...vault.measurements].sort((a, b) =>
        b.loggedDate.localeCompare(a.loggedDate)
      ),
    [vault.measurements]
  );

  async function onSubmitWeight(values: WeightFormValues) {
    await upsertWeightLog({
      loggedDate: values.loggedDate,
      weightKg: values.weightKg,
      bodyFatPct: values.bodyFatPct,
      note: values.note ?? null,
    });
    toast.success("Kilo kaydı eklendi.");
    weightForm.reset({
      loggedDate: todayISO(),
      weightKg: values.weightKg,
      bodyFatPct: null,
      note: "",
    });
  }

  async function onSubmitMeasurement(values: MeasurementFormValues) {
    const hasAny =
      values.waistCm !== null ||
      values.chestCm !== null ||
      values.armCm !== null ||
      values.thighCm !== null ||
      values.hipCm !== null;
    if (!hasAny) {
      toast.error("En az bir vücut ölçümü (cm) girin.");
      return;
    }

    await upsertMeasurement({
      id: editingMeasurement?.id,
      ...values,
    });
    toast.success(
      editingMeasurement
        ? "Ölçüm kaydı güncellendi."
        : "Vücut ölçümü kaydedildi."
    );
    setEditingMeasurement(null);
    measForm.reset({
      loggedDate: todayISO(),
      waistCm: null,
      chestCm: null,
      armCm: null,
      thighCm: null,
      hipCm: null,
      note: "",
    });
  }

  async function handleSaveWeightGoals(e: React.FormEvent) {
    e.preventDefault();
    const startVal = startWeightInput.trim()
      ? Number(startWeightInput)
      : null;
    const targetVal = targetWeightInput.trim()
      ? Number(targetWeightInput)
      : null;
    await updateProfile({
      startWeightKg: startVal,
      targetWeightKg: targetVal,
    });
    setGoalModalOpen(false);
    toast.success("Kilo hedefleri güncellendi.");
  }

  function startEditMeasurement(m: BodyMeasurement) {
    setEditingMeasurement(m);
    measForm.reset({
      loggedDate: m.loggedDate,
      waistCm: m.waistCm,
      chestCm: m.chestCm,
      armCm: m.armCm,
      thighCm: m.thighCm,
      hipCm: m.hipCm,
      note: m.note ?? "",
    });
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-weight space-y-6">
        <div className="ip-v2-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="ip-v2-kicker"><span>05</span>GELİŞİM / VÜCUT</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Kilo & Vücut Ölçümü Takibi
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Günlük kilo girişi, haftalık ve aylık ortalamalar, hedef analizi
              ve bölgesel ölçümler.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setStartWeightInput(
                vault.profile.startWeightKg?.toString() ??
                  analytics.first?.weightKg.toString() ??
                  ""
              );
              setTargetWeightInput(
                vault.profile.targetWeightKg?.toString() ?? ""
              );
              setGoalModalOpen(true);
            }}
          >
            <Target className="h-4 w-4 text-[var(--accent)]" />
            Başlangıç & Hedef Kilo Belirle
          </Button>
        </div>

        <Tabs defaultValue="weight">
          <TabsList>
            <TabsTrigger value="weight">
              <Scale className="h-3.5 w-3.5" /> Kilo Takibi
            </TabsTrigger>
            <TabsTrigger value="measurements">
              <Ruler className="h-3.5 w-3.5" /> Vücut Ölçümleri (
              {vault.measurements.length})
            </TabsTrigger>
          </TabsList>

          {/* WEIGHT TAB */}
          <TabsContent value="weight" className="space-y-6">
            {/* Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Güncel Kilo"
                value={
                  analytics.latest ? formatNum(analytics.latest.weightKg) : "—"
                }
                unit={analytics.latest ? "kg" : undefined}
                icon={Scale}
                accent
                delta={
                  analytics.weeklyChange !== null
                    ? `${analytics.weeklyChange > 0 ? "+" : ""}${formatNum(analytics.weeklyChange)} kg / hf`
                    : null
                }
                deltaTone={
                  analytics.weeklyChange === null
                    ? "neutral"
                    : analytics.weeklyChange <= 0
                      ? "positive"
                      : "negative"
                }
                subtext={
                  analytics.latest
                    ? `Son kayıt: ${formatDateTR(analytics.latest.loggedDate)}`
                    : "Henüz kayıt yok"
                }
              />

              <StatCard
                label="Haftalık Ortalama"
                value={
                  analytics.weeklyAverage !== null
                    ? formatNum(analytics.weeklyAverage)
                    : "—"
                }
                unit={analytics.weeklyAverage !== null ? "kg" : undefined}
                icon={Activity}
                subtext={
                  analytics.monthlyAverage !== null
                    ? `Aylık ort: ${formatNum(analytics.monthlyAverage)} kg`
                    : "Son 7 gün ortalaması"
                }
              />

              <StatCard
                label="Hedefe Kalan"
                value={
                  goalSummary
                    ? formatNum(Math.abs(goalSummary.remaining))
                    : "—"
                }
                unit={goalSummary ? "kg" : undefined}
                icon={Target}
                delta={goalSummary ? `%${goalSummary.pct}` : null}
                deltaTone={
                  goalSummary && goalSummary.pct >= 100
                    ? "positive"
                    : "neutral"
                }
                subtext={
                  goalSummary
                    ? `Hedef: ${goalSummary.target} kg`
                    : "Hedef kilo belirlenmedi"
                }
              />

              <StatCard
                label="Toplam Değişim"
                value={
                  analytics.totalChange !== null
                    ? `${analytics.totalChange > 0 ? "+" : ""}${formatNum(analytics.totalChange)}`
                    : "—"
                }
                unit={analytics.totalChange !== null ? "kg" : undefined}
                icon={Scale}
                subtext={
                  bmiInfo
                    ? `BMI: ${formatNum(bmiInfo.value)} (${bmiInfo.category})`
                    : "Min/Max analiz için 2+ kayıt"
                }
              />
            </div>

            {/* Goal Progress Bar if configured */}
            {goalSummary ? (
              <Card>
                <CardContent className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold">
                      Başlangıç ({goalSummary.start} kg) → Güncel (
                      {goalSummary.current} kg) → Hedef ({goalSummary.target}{" "}
                      kg)
                    </span>
                    <Badge variant="lime">%{goalSummary.pct} Tamamlandı</Badge>
                  </div>
                  <Progress value={goalSummary.pct} />
                </CardContent>
              </Card>
            ) : null}

            {/* Add Weight Form + Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card>
                <CardHeader>
                  <CardTitle>Günlük Kilo Girişi</CardTitle>
                  <CardDescription>
                    Aynı tarihe yeni giriş yapıldığında kayıt güncellenir.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={weightForm.handleSubmit(onSubmitWeight)}
                    className="space-y-3.5"
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor="w-date">Tarih</Label>
                      <Input
                        id="w-date"
                        type="date"
                        {...weightForm.register("loggedDate")}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="w-kg">Kilo (kg)</Label>
                        <Input
                          id="w-kg"
                          type="number"
                          step="0.1"
                          {...weightForm.register("weightKg")}
                        />
                        {weightForm.formState.errors.weightKg ? (
                          <p className="text-xs text-[var(--danger)]">
                            {weightForm.formState.errors.weightKg.message}
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="w-fat">Yağ % (İsteğe Bağlı)</Label>
                        <Input
                          id="w-fat"
                          type="number"
                          step="0.1"
                          placeholder="16.5"
                          {...weightForm.register("bodyFatPct")}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="w-note">Not (İsteğe Bağlı)</Label>
                      <Input
                        id="w-note"
                        placeholder="Sabah aç karnına..."
                        {...weightForm.register("note")}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={weightForm.formState.isSubmitting}
                    >
                      <Plus className="h-4 w-4" /> Kiloyu Kaydet
                    </Button>
                  </form>

                  {/* Body Weight Change Analysis Summary */}
                  {analytics.minWeight !== null &&
                  analytics.maxWeight !== null ? (
                    <div className="mt-5 pt-4 border-t border-[var(--border)] grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-2.5">
                        <span className="text-[var(--muted)] block">
                          En Düşük
                        </span>
                        <b className="font-mono text-sm">
                          {formatNum(analytics.minWeight)} kg
                        </b>
                      </div>
                      <div className="rounded-lg bg-[var(--bg)] border border-[var(--border)] p-2.5">
                        <span className="text-[var(--muted)] block">
                          En Yüksek
                        </span>
                        <b className="font-mono text-sm">
                          {formatNum(analytics.maxWeight)} kg
                        </b>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <div>
                    <CardTitle>Kilo Değişim Grafiği</CardTitle>
                    <CardDescription>
                      Gerçek kilo kayıtlarından hesaplanan trend eğrisi
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: "30", lbl: "30G" },
                        { id: "90", lbl: "90G" },
                        { id: "all", lbl: "Tümü" },
                      ] as const
                    ).map((r) => (
                      <Button
                        key={r.id}
                        size="sm"
                        variant={range === r.id ? "default" : "outline"}
                        onClick={() => setRange(r.id)}
                        className="h-7 px-2.5 text-xs"
                      >
                        {r.lbl}
                      </Button>
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  {chartData.length < 2 ? (
                    <EmptyState
                      icon={Scale}
                      title="Grafik için en az 2 kilo kaydı gerekli"
                      description="Farklı günlerde en az 2 kilo kaydı girdiğinizde değişim eğrisi otomatik çizilir."
                    />
                  ) : (
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient
                              id="weightGrad"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#b8ff3c"
                                stopOpacity={0.35}
                              />
                              <stop
                                offset="95%"
                                stopColor="#b8ff3c"
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(138,148,166,0.15)"
                          />
                          <XAxis
                            dataKey="label"
                            tick={{ fill: "#8a94a6", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            domain={["dataMin - 1.5", "dataMax + 1.5"]}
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
                          {vault.profile.targetWeightKg ? (
                            <ReferenceLine
                              y={vault.profile.targetWeightKg}
                              stroke="#34d399"
                              strokeDasharray="4 4"
                              label={{
                                value: `Hedef ${vault.profile.targetWeightKg} kg`,
                                fill: "#34d399",
                                fontSize: 11,
                                position: "insideTopRight",
                              }}
                            />
                          ) : null}
                          <Area
                            type="monotone"
                            dataKey="kilo"
                            name="Kilo (kg)"
                            stroke="#b8ff3c"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#weightGrad)"
                            dot={{ r: 3.5, fill: "#b8ff3c" }}
                            activeDot={{ r: 5 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Weight Logs Table */}
            <Card>
              <CardHeader>
                <CardTitle>Geçmiş Kilo Kayıtları</CardTitle>
              </CardHeader>
              <CardContent>
                {sortedWeightsDesc.length === 0 ? (
                  <EmptyState
                    icon={Scale}
                    title="Henüz kilo kaydı yok"
                    description="Yukarıdaki formdan bugünkü kilonuzu kaydedin."
                  />
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {sortedWeightsDesc.map((entry, idx) => {
                      const prev = sortedWeightsDesc[idx + 1];
                      const delta = prev
                        ? Math.round((entry.weightKg - prev.weightKg) * 10) /
                          10
                        : null;
                      return (
                        <div
                          key={entry.id}
                          className="flex items-center justify-between gap-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">
                              {formatDateTR(entry.loggedDate, {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })}
                            </p>
                            {entry.note || entry.bodyFatPct ? (
                              <p className="text-xs text-[var(--muted)] truncate">
                                {entry.bodyFatPct
                                  ? `Yağ: %${entry.bodyFatPct}`
                                  : ""}
                                {entry.bodyFatPct && entry.note ? " • " : ""}
                                {entry.note ?? ""}
                              </p>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {delta !== null ? (
                              <span
                                className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums ${
                                  delta <= 0
                                    ? "text-emerald-400"
                                    : "text-rose-400"
                                }`}
                              >
                                {delta <= 0 ? (
                                  <ArrowDownRight className="h-3.5 w-3.5" />
                                ) : (
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                )}
                                {delta > 0 ? `+${formatNum(delta)}` : formatNum(delta)} kg
                              </span>
                            ) : null}
                            <span className="font-mono text-base font-bold tabular-nums">
                              {formatNum(entry.weightKg)} kg
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Kilo kaydını sil"
                              onClick={async () => {
                                await deleteWeightLog(entry.id);
                                toast.success("Kayıt silindi.");
                              }}
                              className="hover:text-[var(--danger)]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* BODY MEASUREMENTS TAB */}
          <TabsContent value="measurements" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {editingMeasurement
                      ? "Vücut Ölçümünü Düzenle"
                      : "Yeni Vücut Ölçümü"}
                  </CardTitle>
                  <CardDescription>
                    Bel, göğüs, kol, bacak ve kalça ölçümlerini (cm) kaydedin.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={measForm.handleSubmit(onSubmitMeasurement)}
                    className="space-y-3"
                  >
                    <div className="space-y-1.5">
                      <Label>Tarih</Label>
                      <Input type="date" {...measForm.register("loggedDate")} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>Bel (cm)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="84.0"
                          {...measForm.register("waistCm")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Göğüs (cm)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="105.0"
                          {...measForm.register("chestCm")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Kol (cm)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="38.5"
                          {...measForm.register("armCm")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Bacak (cm)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="59.0"
                          {...measForm.register("thighCm")}
                        />
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label>Kalça (cm)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="98.0"
                          {...measForm.register("hipCm")}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Not</Label>
                      <Input
                        placeholder="Ölçüm koşulu..."
                        {...measForm.register("note")}
                      />
                    </div>
                    <div className="flex gap-2">
                      {editingMeasurement ? (
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            setEditingMeasurement(null);
                            measForm.reset({
                              loggedDate: todayISO(),
                              waistCm: null,
                              chestCm: null,
                              armCm: null,
                              thighCm: null,
                              hipCm: null,
                              note: "",
                            });
                          }}
                        >
                          Vazgeç
                        </Button>
                      ) : null}
                      <Button type="submit" className="flex-1">
                        {editingMeasurement ? "Güncelle" : "Ölçümü Kaydet"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <CardTitle>Ölçüm Karşılaştırma Grafiği</CardTitle>
                      <CardDescription>
                        Bölgeleri seçerek zaman içindeki değişimi kıyaslayın
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {MEASUREMENT_METRICS.map((m) => {
                        const active = selectedMetricKeys.includes(m.key);
                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() =>
                              setSelectedMetricKeys((prev) =>
                                prev.includes(m.key)
                                  ? prev.filter((k) => k !== m.key)
                                  : [...prev, m.key]
                              )
                            }
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer transition-colors ${
                              active
                                ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40"
                                : "bg-[var(--bg)] text-[var(--muted)] border-[var(--border)]"
                            }`}
                          >
                            {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {measurementChartData.length < 2 ? (
                    <EmptyState
                      icon={Ruler}
                      title="Karşılaştırma için en az 2 ölçüm kaydı gerekli"
                      description="Zaman içinde girdiğiniz vücut ölçümleri burada çoklu çizgi grafiğiyle karşılaştırılır."
                    />
                  ) : (
                    <div className="h-72 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={measurementChartData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(138,148,166,0.15)"
                          />
                          <XAxis
                            dataKey="label"
                            tick={{ fill: "#8a94a6", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            domain={["auto", "auto"]}
                            tick={{ fill: "#8a94a6", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                            width={40}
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
                          {MEASUREMENT_METRICS.filter((m) =>
                            selectedMetricKeys.includes(m.key)
                          ).map((m) => (
                            <Line
                              key={m.key}
                              type="monotone"
                              dataKey={m.key}
                              name={`${m.label} (cm)`}
                              stroke={m.color}
                              strokeWidth={2}
                              connectNulls
                              dot={{ r: 3.5 }}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Measurement History Table */}
            <Card>
              <CardHeader>
                <CardTitle>Geçmiş Vücut Ölçümleri</CardTitle>
              </CardHeader>
              <CardContent>
                {sortedMeasurementsDesc.length === 0 ? (
                  <EmptyState
                    icon={Ruler}
                    title="Henüz vücut ölçümü kaydı yok"
                    description="Sol taraftaki formdan ilk ölçümlerinizi kaydedin."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-xs text-[var(--muted)] border-b border-[var(--border)] text-left">
                          <th className="py-2.5 pr-4">Tarih</th>
                          <th className="py-2.5 pr-4">Bel</th>
                          <th className="py-2.5 pr-4">Göğüs</th>
                          <th className="py-2.5 pr-4">Kol</th>
                          <th className="py-2.5 pr-4">Bacak</th>
                          <th className="py-2.5 pr-4">Kalça</th>
                          <th className="py-2.5 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {sortedMeasurementsDesc.map((m) => (
                          <tr key={m.id}>
                            <td className="py-3 pr-4 font-medium">
                              <div>{formatDateTR(m.loggedDate)}</div>
                              {m.note ? (
                                <span className="text-[11px] text-[var(--muted)]">
                                  {m.note}
                                </span>
                              ) : null}
                            </td>
                            <td className="py-3 pr-4 font-mono tabular-nums">
                              {m.waistCm ? `${m.waistCm} cm` : "—"}
                            </td>
                            <td className="py-3 pr-4 font-mono tabular-nums">
                              {m.chestCm ? `${m.chestCm} cm` : "—"}
                            </td>
                            <td className="py-3 pr-4 font-mono tabular-nums">
                              {m.armCm ? `${m.armCm} cm` : "—"}
                            </td>
                            <td className="py-3 pr-4 font-mono tabular-nums">
                              {m.thighCm ? `${m.thighCm} cm` : "—"}
                            </td>
                            <td className="py-3 pr-4 font-mono tabular-nums">
                              {m.hipCm ? `${m.hipCm} cm` : "—"}
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label="Düzenle"
                                  onClick={() => startEditMeasurement(m)}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label="Sil"
                                  onClick={async () => {
                                    await deleteMeasurement(m.id);
                                    toast.success("Ölçüm kaydı silindi.");
                                  }}
                                  className="hover:text-[var(--danger)]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Goal Weight Modal */}
        <Dialog open={goalModalOpen} onOpenChange={setGoalModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Başlangıç & Hedef Kilo Ayarla</DialogTitle>
              <DialogDescription>
                Bu değerler Dashboard ve Kilo Analizi modülleriyle otomatik
                senkronize edilir.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveWeightGoals} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="start-kg">Başlangıç Kilosu (kg)</Label>
                <Input
                  id="start-kg"
                  type="number"
                  step="0.1"
                  value={startWeightInput}
                  onChange={(e) => setStartWeightInput(e.target.value)}
                  placeholder="85.0"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="target-kg">Hedef Kilo (kg)</Label>
                <Input
                  id="target-kg"
                  type="number"
                  step="0.1"
                  value={targetWeightInput}
                  onChange={(e) => setTargetWeightInput(e.target.value)}
                  placeholder="78.0"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setGoalModalOpen(false)}
                >
                  İptal
                </Button>
                <Button type="submit">Hedefleri Kaydet</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
