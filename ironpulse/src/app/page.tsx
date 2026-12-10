"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Play,
  Plus,
  Scale,
  Target,
  Trophy,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import {
  computeGoalProgress,
  computeWeightAnalytics,
  formatDateTR,
  formatDuration,
  getWeekdayIndex,
  startOfWeekISO,
  todayISO,
} from "@/lib/fitness-math";
import { formatNum } from "@/lib/utils";
import { WEEKDAYS_TR } from "@/types/fitness";

export default function DashboardPage() {
  const router = useRouter();
  const {
    user,
    vault,
    activeProgram,
    activeDraft,
    startBlankWorkout,
    startWorkoutFromProgramDay,
    quickAddWater,
  } = useAppData();

  const today = todayISO();
  const weekStart = startOfWeekISO();
  const currentWeekday = getWeekdayIndex();

  const weightStats = useMemo(
    () => computeWeightAnalytics(vault.weightLogs),
    [vault.weightLogs]
  );

  // Workout KPIs
  const workoutStats = useMemo(() => {
    const todayWorkouts = vault.workouts.filter(
      (w) => w.startedAt.slice(0, 10) === today
    );
    const weekWorkouts = vault.workouts.filter(
      (w) => w.startedAt.slice(0, 10) >= weekStart
    );

    const weekDurationSec = weekWorkouts.reduce(
      (sum, w) => sum + w.durationSeconds,
      0
    );
    const totalDurationSec = vault.workouts.reduce(
      (sum, w) => sum + w.durationSeconds,
      0
    );
    const weekVolumeKg = weekWorkouts.reduce(
      (sum, w) => sum + w.totalVolumeKg,
      0
    );
    const weekSets = weekWorkouts.reduce((sum, w) => sum + w.totalSets, 0);

    return {
      todayCount: todayWorkouts.length,
      weekCount: weekWorkouts.length,
      weekDurationSec,
      totalDurationSec,
      weekVolumeKg: Math.round(weekVolumeKg),
      weekSets,
    };
  }, [vault.workouts, today, weekStart]);

  // Weekly 7-day consistency & volume chart (Mon-Sun of current week)
  const weeklyBars = useMemo(() => {
    const start = new Date(`${weekStart}T00:00:00`);
    return WEEKDAYS_TR.map((dayName, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
      const iso = local.toISOString().slice(0, 10);
      const dayWorkouts = vault.workouts.filter(
        (w) => w.startedAt.slice(0, 10) === iso
      );
      const vol = dayWorkouts.reduce((s, w) => s + w.totalVolumeKg, 0);
      return {
        shortDay: dayName.slice(0, 3),
        dayName,
        iso,
        workouts: dayWorkouts.length,
        volume: Math.round(vol),
        isToday: iso === today,
      };
    });
  }, [vault.workouts, weekStart, today]);

  // Weight trend series (last 20 entries)
  const weightChartData = useMemo(() => {
    return [...vault.weightLogs]
      .sort((a, b) => a.loggedDate.localeCompare(b.loggedDate))
      .slice(-20)
      .map((w) => ({
        label: formatDateTR(w.loggedDate),
        kilo: w.weightKg,
      }));
  }, [vault.weightLogs]);

  // Today's activity
  const todayActivity = useMemo(
    () => vault.dailyActivities.find((a) => a.loggedDate === today) ?? null,
    [vault.dailyActivities, today]
  );

  // Upcoming / today program day
  const upcomingProgramDay = useMemo(() => {
    if (!activeProgram || activeProgram.days.length === 0) return null;
    const exactToday = activeProgram.days.find(
      (d) => d.weekday === currentWeekday && !d.isRestDay
    );
    if (exactToday) return { day: exactToday, isToday: true };
    const nextDay =
      activeProgram.days.find(
        (d) =>
          d.weekday !== null &&
          d.weekday > currentWeekday &&
          !d.isRestDay
      ) ?? activeProgram.days.find((d) => !d.isRestDay);
    return nextDay ? { day: nextDay, isToday: false } : null;
  }, [activeProgram, currentWeekday]);

  const recentWorkouts = useMemo(
    () =>
      [...vault.workouts]
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
        .slice(0, 4),
    [vault.workouts]
  );

  const activeGoals = useMemo(
    () => vault.goals.filter((g) => g.status === "active").slice(0, 4),
    [vault.goals]
  );

  const waterMl = todayActivity?.waterMl ?? 0;
  const waterTarget = vault.profile.dailyWaterTargetMl || 3000;
  const waterPct = Math.min(100, Math.round((waterMl / waterTarget) * 100));

  const steps = todayActivity?.steps ?? 0;
  const stepTarget = vault.profile.dailyStepTarget || 8000;
  const stepPct = Math.min(100, Math.round((steps / stepTarget) * 100));

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-dashboard space-y-6">
        {/* Top Greeting & Quick Actions */}
        <div className="ip-hero ip-v2-heading flex flex-col md:flex-row md:items-center justify-between gap-5 rounded-2xl border p-5 sm:p-8">
          <div>
            <div className="ip-v2-kicker"><span>01</span>GENEL BAKIŞ / KONTROL PANELİ</div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
                {WEEKDAYS_TR[currentWeekday]} •{" "}
                {formatDateTR(today, { day: "numeric", month: "long" })}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
              Merhaba, {vault.profile.fullName || user?.fullName || "Sporcu"}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">Bugünkü performansın, hedeflerin ve gelişimin tek yerde.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" asChild>
              <Link href="/weight">
                <Plus className="h-4 w-4" /> Kilo Gir
              </Link>
            </Button>
            {activeDraft ? (
              <Button asChild>
                <Link href="/workouts">
                  <Activity className="h-4 w-4" /> Canlı Antrenmana Dön
                </Link>
              </Button>
            ) : (
              <Button
                onClick={() => {
                  startBlankWorkout();
                  router.push("/workouts");
                }}
              >
                <Play className="h-4 w-4" /> Antrenman Başlat
              </Button>
            )}
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Güncel Kilo"
            value={
              weightStats.latest ? formatNum(weightStats.latest.weightKg) : "—"
            }
            unit={weightStats.latest ? "kg" : undefined}
            icon={Scale}
            accent
            delta={
              weightStats.weeklyChange !== null
                ? `${weightStats.weeklyChange > 0 ? "+" : ""}${formatNum(weightStats.weeklyChange)} kg / hf`
                : null
            }
            deltaTone={
              weightStats.weeklyChange === null
                ? "neutral"
                : weightStats.weeklyChange <= 0
                  ? "positive"
                  : "negative"
            }
            subtext={
              vault.profile.targetWeightKg
                ? `Hedef: ${vault.profile.targetWeightKg} kg`
                : "Haftalık değişim"
            }
          />

          <StatCard
            label="Haftalık Antrenman"
            value={`${workoutStats.weekCount}/${vault.profile.weeklyWorkoutTarget}`}
            icon={Dumbbell}
            delta={`Bugün: ${workoutStats.todayCount}`}
            deltaTone={workoutStats.todayCount > 0 ? "positive" : "neutral"}
            subtext={`Toplam: ${vault.workouts.length} oturum`}
          />

          <StatCard
            label="Haftalık Hacim"
            value={formatNum(workoutStats.weekVolumeKg)}
            unit="kg"
            icon={Flame}
            subtext={`${workoutStats.weekSets} tamamlanan set`}
          />

          <StatCard
            label="Antrenman Süresi"
            value={
              workoutStats.weekDurationSec > 0
                ? formatDuration(workoutStats.weekDurationSec)
                : "00:00"
            }
            icon={Clock}
            subtext={
              workoutStats.totalDurationSec > 0
                ? `Toplam: ${formatDuration(workoutStats.totalDurationSec)}`
                : "Bu haftaki aktif süre"
            }
          />
        </div>

        {/* Row 2: Daily Activity / Calories + Upcoming Program + Weekly Consistency */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Daily Calories, Steps & Hydration */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle>Günlük Aktivite & Kalori</CardTitle>
                <CardDescription>Bugünkü hareket & hidrasyon</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/tools" className="text-xs text-[var(--accent)]">
                  Güncelle <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <span className="text-[11px] text-[var(--muted)] flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5 text-amber-400" /> Aktif
                    Yakım
                  </span>
                  <p className="font-mono text-lg font-bold mt-1 tabular-nums">
                    {todayActivity?.caloriesBurned ?? 0}{" "}
                    <span className="text-xs font-normal text-[var(--muted)]">
                      kcal
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <span className="text-[11px] text-[var(--muted)] block">
                    Kalori Alımı
                  </span>
                  <p className="font-mono text-lg font-bold mt-1 tabular-nums">
                    {todayActivity?.caloriesIntake ?? "—"}{" "}
                    <span className="text-xs font-normal text-[var(--muted)]">
                      {vault.profile.dailyCalorieTarget
                        ? `/ ${vault.profile.dailyCalorieTarget}`
                        : "kcal"}
                    </span>
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Footprints className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Adım ({formatNum(steps)} / {formatNum(stepTarget)})
                  </span>
                  <span className="font-mono text-[var(--muted)]">
                    %{stepPct}
                  </span>
                </div>
                <Progress value={stepPct} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Droplets className="h-3.5 w-3.5 text-sky-400" />
                    Su ({formatNum(waterMl)} / {formatNum(waterTarget)} ml)
                  </span>
                  <span className="font-mono text-sky-400">%{waterPct}</span>
                </div>
                <Progress value={waterPct} indicatorClassName="bg-sky-400" />
                <div className="flex gap-2 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="flex-1 h-7 text-xs"
                    onClick={() => quickAddWater(250)}
                  >
                    +250 ml
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="flex-1 h-7 text-xs"
                    onClick={() => quickAddWater(500)}
                  >
                    +500 ml
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Workout Program */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle>Yaklaşan Program</CardTitle>
                <CardDescription>
                  {activeProgram
                    ? activeProgram.name
                    : "Aktif program seçilmedi"}
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/programs" className="text-xs text-[var(--accent)]">
                  Programlar <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {activeProgram && upcomingProgramDay ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="lime">
                        {upcomingProgramDay.isToday
                          ? "Bugünkü Plan"
                          : upcomingProgramDay.day.weekday !== null
                            ? WEEKDAYS_TR[upcomingProgramDay.day.weekday]
                            : "Sıradaki Gün"}
                      </Badge>
                      <span className="text-xs text-[var(--muted)]">
                        {upcomingProgramDay.day.exercises.length} hareket
                      </span>
                    </div>
                    <h4 className="font-display text-base font-bold mt-2">
                      {upcomingProgramDay.day.name}
                    </h4>
                    <p className="text-xs text-[var(--muted)]">
                      {upcomingProgramDay.day.focus}
                    </p>
                  </div>

                  <ul className="space-y-1.5">
                    {upcomingProgramDay.day.exercises.slice(0, 4).map((ex) => (
                      <li
                        key={ex.id}
                        className="flex items-center justify-between text-xs border-b border-[var(--border)]/60 pb-1.5 last:border-b-0"
                      >
                        <span className="truncate pr-2">{ex.exerciseName}</span>
                        <span className="font-mono text-[var(--muted)] shrink-0">
                          {ex.targetSets}×{ex.targetReps}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className="w-full"
                    onClick={() => {
                      startWorkoutFromProgramDay(
                        activeProgram.id,
                        upcomingProgramDay.day.id
                      );
                      router.push("/workouts");
                    }}
                  >
                    <Play className="h-4 w-4" /> Bu Antrenmanı Başlat
                  </Button>
                </div>
              ) : (
                <EmptyState
                  icon={CalendarRange}
                  title="Aktif program planı yok"
                  description="Hazır PPL / Upper-Lower şablonlarından birini seçip tek tıkla antrenmanlarınıza başlayabilirsiniz."
                  action={
                    <Button size="sm" variant="secondary" asChild>
                      <Link href="/programs">Program Seç</Link>
                    </Button>
                  }
                  className="py-6"
                />
              )}
            </CardContent>
          </Card>

          {/* Weekly Consistency & Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Haftalık Antrenman İstatistikleri</CardTitle>
              <CardDescription>
                Bu haftaki gün bazlı antrenman aktivitesi & hacim
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-7 gap-1.5">
                {weeklyBars.map((b) => (
                  <div
                    key={b.iso}
                    className={`flex flex-col items-center rounded-xl border p-2 text-center transition-colors ${
                      b.workouts > 0
                        ? "border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent)]"
                        : b.isToday
                          ? "border-[var(--text)]/40 bg-[var(--surface-2)]"
                          : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                    }`}
                  >
                    <span className="text-[10px] font-semibold">
                      {b.shortDay}
                    </span>
                    <div className="mt-1.5">
                      {b.workouts > 0 ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <span className="block h-4 w-4 rounded-full border border-dashed border-current opacity-40" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="h-36 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyBars}>
                    <XAxis
                      dataKey="shortDay"
                      tick={{ fill: "#8a94a6", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171c23",
                        borderColor: "#232a35",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="volume"
                      name="Hacim (kg)"
                      fill="#b8ff3c"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 3: Progress Chart (Weight) + Recent Workouts + Current Goals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Weight Trend Chart */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Kilo Gelişim Grafiği</CardTitle>
                <CardDescription>
                  Son kayıtlı kilo ölçümlerinizin trendi
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/analytics" className="text-xs text-[var(--accent)]">
                  Detaylı Analiz <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {weightChartData.length < 2 ? (
                <EmptyState
                  icon={Scale}
                  title="Kilo grafiği için en az 2 kayıt gerekli"
                  description="Kilo & Ölçüm sayfasından en az 2 farklı günün kilosunu girerek gelişim eğrinizi görüntüleyin."
                  action={
                    <Button size="sm" variant="secondary" asChild>
                      <Link href="/weight">Kilo Kaydet</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weightChartData}>
                      <defs>
                        <linearGradient
                          id="dashWeightGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#b8ff3c"
                            stopOpacity={0.3}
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
                        domain={["dataMin - 1", "dataMax + 1"]}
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
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="kilo"
                        name="Kilo (kg)"
                        stroke="#b8ff3c"
                        strokeWidth={2.5}
                        fill="url(#dashWeightGrad)"
                        dot={{ r: 3, fill: "#b8ff3c" }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Current Goals */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Güncel Hedefler</CardTitle>
                <CardDescription>Canlı ilerleme durumu</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/goals" className="text-xs text-[var(--accent)]">
                  Tümü <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {activeGoals.length === 0 ? (
                <EmptyState
                  icon={Target}
                  title="Henüz hedef eklenmedi"
                  description="Kilo, PR veya haftalık antrenman sıklığı hedefi oluşturun."
                  action={
                    <Button size="sm" variant="secondary" asChild>
                      <Link href="/goals">Hedef Oluştur</Link>
                    </Button>
                  }
                  className="py-6"
                />
              ) : (
                activeGoals.map((goal) => {
                  const res = computeGoalProgress(goal, {
                    latestWeightKg: weightStats.latest?.weightKg ?? null,
                    prs: vault.personalRecords,
                    workouts: vault.workouts,
                  });
                  return (
                    <div
                      key={goal.id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold truncate">
                          {goal.title}
                        </span>
                        <Badge variant="lime" className="font-mono">
                          %{res.progressPct}
                        </Badge>
                      </div>
                      <Progress value={res.progressPct} />
                      <p className="text-[11px] text-[var(--muted)]">
                        {res.label}
                      </p>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Row 4: Recent Workouts + Recent PRs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Son Antrenmanlar</CardTitle>
                <CardDescription>
                  Tamamlanan son antrenman oturumları
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/workouts" className="text-xs text-[var(--accent)]">
                  Geçmiş <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentWorkouts.length === 0 ? (
                <EmptyState
                  icon={Dumbbell}
                  title="Henüz antrenman kaydı yok"
                  description="İlk antrenmanınızı tamamladığınızda süre, set ve hacim özetleri burada listelenir."
                  action={
                    <Button
                      size="sm"
                      onClick={() => {
                        startBlankWorkout();
                        router.push("/workouts");
                      }}
                    >
                      İlk Antrenmanı Başlat
                    </Button>
                  }
                />
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {recentWorkouts.map((w) => {
                    const prs = w.exercises.reduce(
                      (c, ex) =>
                        c + ex.sets.filter((s) => s.isPr && s.completed).length,
                      0
                    );
                    return (
                      <Link
                        key={w.id}
                        href="/workouts"
                        className="flex items-center justify-between gap-3 py-3 hover:bg-[var(--surface-2)]/40 rounded-lg px-2 -mx-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm truncate">
                              {w.title}
                            </span>
                            {prs > 0 ? (
                              <Badge variant="lime">{prs} PR</Badge>
                            ) : null}
                          </div>
                          <p className="text-xs text-[var(--muted)] mt-0.5">
                            {formatDateTR(w.startedAt.slice(0, 10))} •{" "}
                            {formatDuration(w.durationSeconds)} • {w.totalSets}{" "}
                            set
                          </p>
                        </div>
                        <span className="font-mono text-sm font-bold text-[var(--accent)] tabular-nums shrink-0">
                          {formatNum(w.totalVolumeKg)} kg
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Son Kişisel Rekorlar (PR)</CardTitle>
                <CardDescription>
                  Antrenmanlardan veya manuel eklenen son rekorlar
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/prs" className="text-xs text-[var(--accent)]">
                  Tüm PR’lar <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {vault.personalRecords.length === 0 ? (
                <EmptyState
                  icon={Trophy}
                  title="Henüz PR kaydı yok"
                  description="Antrenmanda set tamamladığınızda veya PR Tracker sayfasından eklediğinizde rekorlarınız burada yer alır."
                  action={
                    <Button size="sm" variant="secondary" asChild>
                      <Link href="/prs">PR Ekle</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {[...vault.personalRecords]
                    .sort((a, b) => b.achievedAt.localeCompare(a.achievedAt))
                    .slice(0, 4)
                    .map((pr) => (
                      <div
                        key={pr.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate">
                            {pr.exerciseName}
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            {formatDateTR(pr.achievedAt)} • Tahmini 1RM:{" "}
                            {pr.estimated1Rm} kg
                          </p>
                        </div>
                        <Badge variant="lime" className="font-mono text-xs">
                          {pr.weightKg} kg × {pr.reps}
                        </Badge>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
