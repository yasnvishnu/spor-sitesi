"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarRange,
  CheckCircle2,
  Copy,
  GitCompare,
  Layers,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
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
import { formatDateTR, formatDuration } from "@/lib/fitness-math";
import {
  instantiateTemplate,
  PROGRAM_TEMPLATES,
} from "@/lib/data/program-templates";
import { formatNum, uid } from "@/lib/utils";
import {
  SPLIT_TYPES,
  WEEKDAYS_TR,
  type Exercise,
  type ProgramDay,
  type SplitType,
  type WorkoutProgram,
} from "@/types/fitness";

export default function ProgramsPage() {
  const router = useRouter();
  const {
    vault,
    activeProgram,
    saveProgram,
    duplicateProgram,
    deleteProgram,
    setActiveProgram,
    startWorkoutFromProgramDay,
  } = useAppData();

  const [editorOpen, setEditorOpen] = useState(false);
  const [draftProgram, setDraftProgram] = useState<WorkoutProgram | null>(null);
  const [pickerDayId, setPickerDayId] = useState<string | null>(null);
  const [compareProgramId, setCompareProgramId] = useState<string>(
    activeProgram?.id ?? vault.programs[0]?.id ?? ""
  );

  const selectedCompareProgram = useMemo(() => {
    return (
      vault.programs.find((p) => p.id === compareProgramId) ??
      activeProgram ??
      vault.programs[0] ??
      null
    );
  }, [vault.programs, compareProgramId, activeProgram]);

  const programWorkouts = useMemo(() => {
    if (!selectedCompareProgram) return [];
    return vault.workouts
      .filter((w) => w.programId === selectedCompareProgram.id)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  }, [vault.workouts, selectedCompareProgram]);

  function openNewProgramModal() {
    const now = new Date().toISOString();
    setDraftProgram({
      id: uid(),
      name: "Yeni Antrenman Programı",
      description: "",
      splitType: "Custom",
      daysPerWeek: 3,
      isActive: vault.programs.length === 0,
      createdAt: now,
      updatedAt: now,
      days: [
        {
          id: uid(),
          dayOrder: 0,
          weekday: 0,
          name: "Gün 1",
          focus: "Tüm Vücut",
          isRestDay: false,
          exercises: [],
        },
      ],
    });
    setEditorOpen(true);
  }

  function openEditProgramModal(prog: WorkoutProgram) {
    setDraftProgram(JSON.parse(JSON.stringify(prog)) as WorkoutProgram);
    setEditorOpen(true);
  }

  function addDayToDraft() {
    if (!draftProgram) return;
    const nextIdx = draftProgram.days.length;
    const newDay: ProgramDay = {
      id: uid(),
      dayOrder: nextIdx,
      weekday: nextIdx < 7 ? nextIdx : null,
      name: `Gün ${nextIdx + 1}`,
      focus: "",
      isRestDay: false,
      exercises: [],
    };
    setDraftProgram({
      ...draftProgram,
      daysPerWeek: nextIdx + 1,
      days: [...draftProgram.days, newDay],
    });
  }

  function handleAddExerciseToDay(ex: Exercise) {
    if (!draftProgram || !pickerDayId) return;
    setDraftProgram({
      ...draftProgram,
      days: draftProgram.days.map((d) => {
        if (d.id !== pickerDayId) return d;
        return {
          ...d,
          exercises: [
            ...d.exercises,
            {
              id: uid(),
              exerciseId: ex.id,
              exerciseName: ex.name,
              sortOrder: d.exercises.length,
              targetSets: 3,
              targetReps: "8-12",
              restSeconds: 90,
              targetWeightKg: null,
              notes: null,
            },
          ],
        };
      }),
    });
  }

  async function handleSaveDraftProgram(e: React.FormEvent) {
    e.preventDefault();
    if (!draftProgram) return;
    if (!draftProgram.name.trim()) {
      toast.error("Program adı boş bırakılamaz.");
      return;
    }
    await saveProgram({
      ...draftProgram,
      daysPerWeek: draftProgram.days.filter((d) => !d.isRestDay).length || 1,
    });
    setEditorOpen(false);
    toast.success("Program kaydedildi!");
  }

  async function handleUseTemplate(templateId: string) {
    const tpl = PROGRAM_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const prog = instantiateTemplate(tpl, vault.programs.length === 0);
    await saveProgram(prog);
    setCompareProgramId(prog.id);
    toast.success(`${tpl.name} programlarınıza eklendi!`);
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-programs space-y-6">
        {/* Header */}
        <div className="ip-v2-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="ip-v2-kicker"><span>03</span>PLANLAMA / PROGRAM</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Antrenman Programları
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Kendi programınızı oluşturun, hazır şablonları tek tıkla ekleyin
              ve planlanan vs gerçekleşen uyumu analiz edin.
            </p>
          </div>
          <Button onClick={openNewProgramModal}>
            <Plus className="h-4 w-4" />
            Yeni Program Oluştur
          </Button>
        </div>

        <Tabs defaultValue="my-programs">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="my-programs">
              <CalendarRange className="h-3.5 w-3.5" /> Programlarım (
              {vault.programs.length})
            </TabsTrigger>
            <TabsTrigger value="templates">
              <Sparkles className="h-3.5 w-3.5" /> Hazır Şablonlar (
              {PROGRAM_TEMPLATES.length})
            </TabsTrigger>
            <TabsTrigger value="compare">
              <GitCompare className="h-3.5 w-3.5" /> Geçmiş & Karşılaştırma
            </TabsTrigger>
          </TabsList>

          {/* MY PROGRAMS */}
          <TabsContent value="my-programs" className="space-y-4">
            {vault.programs.length === 0 ? (
              <EmptyState
                icon={CalendarRange}
                title="Henüz oluşturulmuş program yok"
                description="Sıfırdan kendi antrenman splitinizi kurabilir veya Hazır Şablonlar sekmesinden Push/Pull/Legs, Upper/Lower, Bro Split ekleyebilirsiniz."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button onClick={openNewProgramModal}>
                      <Plus className="h-4 w-4" /> Sıfırdan Oluştur
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleUseTemplate("ppl-6")}
                    >
                      <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                      PPL 6 Gün Ekle
                    </Button>
                  </div>
                }
              />
            ) : (
              <div className="space-y-5">
                {vault.programs.map((prog) => (
                  <Card
                    key={prog.id}
                    className={
                      prog.isActive
                        ? "border-[var(--accent)]/45 shadow-[0_0_24px_-12px_rgba(184,255,60,0.4)]"
                        : ""
                    }
                  >
                    <CardHeader>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <CardTitle className="text-xl">
                              {prog.name}
                            </CardTitle>
                            {prog.isActive ? (
                              <Badge variant="lime">
                                <CheckCircle2 className="h-3 w-3" /> Aktif
                                Program
                              </Badge>
                            ) : null}
                            <Badge variant="outline">{prog.splitType}</Badge>
                            <Badge variant="outline">
                              {prog.days.length} Gün
                            </Badge>
                          </div>
                          {prog.description ? (
                            <CardDescription className="mt-1">
                              {prog.description}
                            </CardDescription>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            variant={prog.isActive ? "secondary" : "default"}
                            onClick={async () => {
                              await setActiveProgram(
                                prog.isActive ? null : prog.id
                              );
                              toast.success(
                                prog.isActive
                                  ? "Aktif program kaldırıldı."
                                  : `${prog.name} aktif program olarak seçildi!`
                              );
                            }}
                          >
                            {prog.isActive ? "Aktifliği Kaldır" : "Aktif Seç"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditProgramModal(prog)}
                          >
                            <Pencil className="h-3.5 w-3.5" /> Düzenle
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              await duplicateProgram(prog.id);
                              toast.success("Program kopyalandı.");
                            }}
                          >
                            <Copy className="h-3.5 w-3.5" /> Kopyala
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={async () => {
                              await deleteProgram(prog.id);
                              toast.success("Program silindi.");
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                        {prog.days.map((day) => (
                          <div
                            key={day.id}
                            className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-display text-sm font-bold">
                                    {day.name}
                                  </h4>
                                  <p className="text-[11px] text-[var(--muted)]">
                                    {day.weekday !== null
                                      ? WEEKDAYS_TR[day.weekday]
                                      : "Esnek Gün"}{" "}
                                    {day.focus ? `• ${day.focus}` : ""}
                                  </p>
                                </div>
                                {day.isRestDay ? (
                                  <Badge variant="outline">Dinlenme</Badge>
                                ) : null}
                              </div>

                              {!day.isRestDay ? (
                                <ul className="mt-3 space-y-1.5">
                                  {day.exercises.map((ex) => (
                                    <li
                                      key={ex.id}
                                      className="flex items-center justify-between text-xs border-t border-[var(--border)]/50 pt-1.5 first:border-t-0 first:pt-0"
                                    >
                                      <span className="truncate pr-2 text-[var(--text)]">
                                        {ex.exerciseName}
                                      </span>
                                      <span className="font-mono text-[11px] text-[var(--muted)] shrink-0">
                                        {ex.targetSets}×{ex.targetReps}
                                        {ex.targetWeightKg
                                          ? ` @ ${ex.targetWeightKg}kg`
                                          : ""}
                                      </span>
                                    </li>
                                  ))}
                                  {day.exercises.length === 0 ? (
                                    <li className="text-xs text-[var(--muted)]">
                                      Hareket eklenmedi
                                    </li>
                                  ) : null}
                                </ul>
                              ) : null}
                            </div>

                            {!day.isRestDay && day.exercises.length > 0 ? (
                              <Button
                                size="sm"
                                variant="subtle"
                                className="w-full"
                                onClick={() => {
                                  startWorkoutFromProgramDay(prog.id, day.id);
                                  router.push("/workouts");
                                }}
                              >
                                <Play className="h-3.5 w-3.5" />
                                Antrenmanı Başlat
                              </Button>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TEMPLATES */}
          <TabsContent value="templates" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PROGRAM_TEMPLATES.map((tpl) => (
                <Card
                  key={tpl.id}
                  className="flex flex-col justify-between hover:border-[var(--accent)]/40 transition-all"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-lg">{tpl.name}</CardTitle>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge variant="lime">{tpl.splitType}</Badge>
                          <Badge variant="outline">
                            Haftada {tpl.daysPerWeek} Gün
                          </Badge>
                          <Badge variant="outline">{tpl.level}</Badge>
                        </div>
                      </div>
                    </div>
                    <CardDescription className="pt-2 leading-relaxed">
                      {tpl.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5">
                      {tpl.days.map((d, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="font-medium truncate pr-2">
                            {d.name}
                          </span>
                          <span className="text-[var(--muted)] shrink-0">
                            {d.exercises.length} hareket
                          </span>
                        </div>
                      ))}
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => handleUseTemplate(tpl.id)}
                    >
                      <Layers className="h-4 w-4" />
                      Şablonu Programlarıma Ekle
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* PROGRAM HISTORY & PLANNED VS EXECUTED */}
          <TabsContent value="compare" className="space-y-5">
            {vault.programs.length === 0 ? (
              <EmptyState
                icon={GitCompare}
                title="Karşılaştırma için program gerekli"
                description="Önce bir program oluşturup antrenman yaptığınızda planlanan ve gerçekleşen performans burada karşılaştırılır."
              />
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <Label>Karşılaştırılacak Program</Label>
                    <select
                      aria-label="Program seçin"
                      value={selectedCompareProgram?.id ?? ""}
                      onChange={(e) => setCompareProgramId(e.target.value)}
                      className="h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
                    >
                      {vault.programs.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    Bu programla tamamlanan antrenman:{" "}
                    <b className="text-[var(--accent)]">
                      {programWorkouts.length}
                    </b>
                  </div>
                </div>

                {programWorkouts.length === 0 ? (
                  <EmptyState
                    icon={GitCompare}
                    title="Bu programla henüz tamamlanmış antrenman yok"
                    description="Program günlerinden birini 'Antrenmanı Başlat' ile tamamladığınızda planlanan hedeflerle gerçekleşen setler burada kıyaslanır."
                  />
                ) : (
                  <div className="space-y-4">
                    {programWorkouts.slice(0, 6).map((w) => {
                      const planDay = selectedCompareProgram?.days.find(
                        (d) => d.id === w.programDayId
                      );
                      return (
                        <Card key={w.id}>
                          <CardHeader>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <CardTitle>{w.title}</CardTitle>
                                <CardDescription>
                                  {formatDateTR(w.startedAt.slice(0, 10), {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                  })}{" "}
                                  • {formatDuration(w.durationSeconds)} •{" "}
                                  {formatNum(w.totalVolumeKg)} kg
                                </CardDescription>
                              </div>
                              <Badge variant="emerald">
                                {w.totalSets} Set Tamamlandı
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="overflow-x-auto">
                              <table className="w-full text-xs sm:text-sm">
                                <thead>
                                  <tr className="text-xs text-[var(--muted)] border-b border-[var(--border)] text-left">
                                    <th className="py-2 pr-4">Hareket</th>
                                    <th className="py-2 pr-4">Planlanan</th>
                                    <th className="py-2 pr-4">Gerçekleşen</th>
                                    <th className="py-2 text-right">Uyum</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--border)]">
                                  {w.exercises.map((ex) => {
                                    const planned = planDay?.exercises.find(
                                      (pe) => pe.exerciseId === ex.exerciseId
                                    );
                                    const completed = ex.sets.filter(
                                      (s) => s.completed
                                    );
                                    const maxKg = completed.reduce(
                                      (m, s) => Math.max(m, s.weightKg),
                                      0
                                    );
                                    const totalR = completed.reduce(
                                      (m, s) => m + s.reps,
                                      0
                                    );
                                    const hitSets = planned
                                      ? completed.length >= planned.targetSets
                                      : true;

                                    return (
                                      <tr key={ex.id}>
                                        <td className="py-2.5 pr-4 font-semibold">
                                          {ex.exerciseName}
                                        </td>
                                        <td className="py-2.5 pr-4 text-[var(--muted)] font-mono">
                                          {planned
                                            ? `${planned.targetSets} set × ${planned.targetReps}${
                                                planned.targetWeightKg
                                                  ? ` @ ${planned.targetWeightKg} kg`
                                                  : ""
                                              }`
                                            : "Ekstra Hareket"}
                                        </td>
                                        <td className="py-2.5 pr-4 font-mono">
                                          {completed.length} set • {totalR}{" "}
                                          tekrar • maks {maxKg} kg
                                        </td>
                                        <td className="py-2.5 text-right">
                                          <Badge
                                            variant={
                                              hitSets ? "lime" : "amber"
                                            }
                                          >
                                            {hitSets
                                              ? "Hedef Tam"
                                              : "Eksik Set"}
                                          </Badge>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>

        {/* Program Editor Dialog */}
        <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
          <DialogContent className="max-w-3xl">
            {draftProgram ? (
              <>
                <DialogHeader>
                  <DialogTitle>Program Düzenleyici</DialogTitle>
                  <DialogDescription>
                    Program günlerini, hareketleri, set/tekrar hedeflerini ve
                    dinlenme sürelerini düzenleyin.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSaveDraftProgram} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Program Adı</Label>
                      <Input
                        value={draftProgram.name}
                        onChange={(e) =>
                          setDraftProgram({
                            ...draftProgram,
                            name: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Split Türü</Label>
                      <select
                        value={draftProgram.splitType}
                        onChange={(e) =>
                          setDraftProgram({
                            ...draftProgram,
                            splitType: e.target.value as SplitType,
                          })
                        }
                        className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
                      >
                        {SPLIT_TYPES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Açıklama</Label>
                    <Textarea
                      rows={2}
                      value={draftProgram.description}
                      onChange={(e) =>
                        setDraftProgram({
                          ...draftProgram,
                          description: e.target.value,
                        })
                      }
                      placeholder="Program amacı, yoğunluk yaklaşımı..."
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <Switch
                      checked={draftProgram.isActive}
                      onCheckedChange={(val) =>
                        setDraftProgram({ ...draftProgram, isActive: val })
                      }
                    />
                    <span>Bu programı aktif program olarak ayarla</span>
                  </label>

                  {/* Days Editor */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-sm font-bold">
                        Program Günleri ({draftProgram.days.length})
                      </h4>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={addDayToDraft}
                      >
                        <Plus className="h-3.5 w-3.5" /> Gün Ekle
                      </Button>
                    </div>

                    {draftProgram.days.map((day, dIdx) => (
                      <div
                        key={day.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                          <div className="space-y-1">
                            <Label>Gün Adı</Label>
                            <Input
                              value={day.name}
                              onChange={(e) =>
                                setDraftProgram({
                                  ...draftProgram,
                                  days: draftProgram.days.map((d) =>
                                    d.id === day.id
                                      ? { ...d, name: e.target.value }
                                      : d
                                  ),
                                })
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Haftanın Günü</Label>
                            <select
                              value={day.weekday ?? ""}
                              onChange={(e) =>
                                setDraftProgram({
                                  ...draftProgram,
                                  days: draftProgram.days.map((d) =>
                                    d.id === day.id
                                      ? {
                                          ...d,
                                          weekday:
                                            e.target.value === ""
                                              ? null
                                              : Number(e.target.value),
                                        }
                                      : d
                                  ),
                                })
                              }
                              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs"
                            >
                              <option value="">Esnek</option>
                              {WEEKDAYS_TR.map((wd, i) => (
                                <option key={wd} value={i}>
                                  {wd}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="space-y-1 flex-1">
                              <Label>Odak</Label>
                              <Input
                                placeholder="Göğüs, Omuz..."
                                value={day.focus}
                                onChange={(e) =>
                                  setDraftProgram({
                                    ...draftProgram,
                                    days: draftProgram.days.map((d) =>
                                      d.id === day.id
                                        ? { ...d, focus: e.target.value }
                                        : d
                                    ),
                                  })
                                }
                              />
                            </div>
                            {draftProgram.days.length > 1 ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Gün ${dIdx + 1} sil`}
                                onClick={() =>
                                  setDraftProgram({
                                    ...draftProgram,
                                    days: draftProgram.days.filter(
                                      (d) => d.id !== day.id
                                    ),
                                  })
                                }
                                className="hover:text-[var(--danger)]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            ) : null}
                          </div>
                        </div>

                        {/* Day Exercises */}
                        <div className="space-y-2">
                          {day.exercises.map((ex) => (
                            <div
                              key={ex.id}
                              className="grid grid-cols-12 gap-2 items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5"
                            >
                              <div className="col-span-12 sm:col-span-4 text-xs font-semibold truncate">
                                {ex.exerciseName}
                              </div>
                              <div className="col-span-3 sm:col-span-2">
                                <Input
                                  type="number"
                                  min={1}
                                  title="Set"
                                  aria-label="Hedef set"
                                  value={ex.targetSets}
                                  onChange={(e) =>
                                    setDraftProgram({
                                      ...draftProgram,
                                      days: draftProgram.days.map((d) =>
                                        d.id === day.id
                                          ? {
                                              ...d,
                                              exercises: d.exercises.map((item) =>
                                                item.id === ex.id
                                                  ? {
                                                      ...item,
                                                      targetSets: Math.max(
                                                        1,
                                                        Number(e.target.value)
                                                      ),
                                                    }
                                                  : item
                                              ),
                                            }
                                          : d
                                      ),
                                    })
                                  }
                                  className="h-8 text-xs font-mono"
                                />
                              </div>
                              <div className="col-span-3 sm:col-span-2">
                                <Input
                                  title="Tekrar"
                                  aria-label="Hedef tekrar"
                                  value={ex.targetReps}
                                  onChange={(e) =>
                                    setDraftProgram({
                                      ...draftProgram,
                                      days: draftProgram.days.map((d) =>
                                        d.id === day.id
                                          ? {
                                              ...d,
                                              exercises: d.exercises.map((item) =>
                                                item.id === ex.id
                                                  ? {
                                                      ...item,
                                                      targetReps:
                                                        e.target.value,
                                                    }
                                                  : item
                                              ),
                                            }
                                          : d
                                      ),
                                    })
                                  }
                                  placeholder="8-12"
                                  className="h-8 text-xs font-mono"
                                />
                              </div>
                              <div className="col-span-3 sm:col-span-2">
                                <Input
                                  type="number"
                                  step="0.5"
                                  title="Hedef kilo"
                                  aria-label="Hedef ağırlık kg"
                                  value={ex.targetWeightKg ?? ""}
                                  onChange={(e) =>
                                    setDraftProgram({
                                      ...draftProgram,
                                      days: draftProgram.days.map((d) =>
                                        d.id === day.id
                                          ? {
                                              ...d,
                                              exercises: d.exercises.map((item) =>
                                                item.id === ex.id
                                                  ? {
                                                      ...item,
                                                      targetWeightKg:
                                                        e.target.value === ""
                                                          ? null
                                                          : Number(
                                                              e.target.value
                                                            ),
                                                    }
                                                  : item
                                              ),
                                            }
                                          : d
                                      ),
                                    })
                                  }
                                  placeholder="kg"
                                  className="h-8 text-xs font-mono"
                                />
                              </div>
                              <div className="col-span-3 sm:col-span-2 flex items-center justify-end gap-1">
                                <Input
                                  type="number"
                                  step="15"
                                  min={15}
                                  title="Dinlenme sn"
                                  aria-label="Dinlenme saniye"
                                  value={ex.restSeconds}
                                  onChange={(e) =>
                                    setDraftProgram({
                                      ...draftProgram,
                                      days: draftProgram.days.map((d) =>
                                        d.id === day.id
                                          ? {
                                              ...d,
                                              exercises: d.exercises.map((item) =>
                                                item.id === ex.id
                                                  ? {
                                                      ...item,
                                                      restSeconds: Math.max(
                                                        15,
                                                        Number(e.target.value)
                                                      ),
                                                    }
                                                  : item
                                              ),
                                            }
                                          : d
                                      ),
                                    })
                                  }
                                  className="h-8 text-xs font-mono"
                                />
                                <button
                                  type="button"
                                  aria-label="Hareketi çıkar"
                                  onClick={() =>
                                    setDraftProgram({
                                      ...draftProgram,
                                      days: draftProgram.days.map((d) =>
                                        d.id === day.id
                                          ? {
                                              ...d,
                                              exercises: d.exercises.filter(
                                                (item) => item.id !== ex.id
                                              ),
                                            }
                                          : d
                                      ),
                                    })
                                  }
                                  className="p-1 text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setPickerDayId(day.id)}
                        >
                          <Plus className="h-3.5 w-3.5" /> Güne Hareket Ekle
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setEditorOpen(false)}
                    >
                      İptal
                    </Button>
                    <Button type="submit">Programı Kaydet</Button>
                  </div>
                </form>
              </>
            ) : null}
          </DialogContent>
        </Dialog>

        <ExercisePickerDialog
          open={Boolean(pickerDayId)}
          onOpenChange={(o) => !o && setPickerDayId(null)}
          onSelect={handleAddExerciseToDay}
          title="Program Gününe Hareket Ekle"
        />
      </div>
    </AppShell>
  );
}
