"use client";

import React, { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookOpen,
  CheckCircle2,
  Dumbbell,
  Info,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Trophy,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { useAppData } from "@/components/providers/app-data-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { formatDateTR, getBestPRMap } from "@/lib/fitness-math";
import {
  customExerciseSchema,
  EQUIPMENT_TYPES,
  EXERCISE_CATEGORIES,
  MUSCLE_GROUPS,
  type EquipmentType,
  type Exercise,
  type ExerciseCategory,
  type MuscleGroup,
} from "@/types/fitness";

type CustomExerciseForm = {
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  category: ExerciseCategory;
  equipment: EquipmentType;
  description: string;
  instructionsText: string;
};

export default function ExercisesPage() {
  const { allExercises, vault, saveCustomExercise, deleteCustomExercise } =
    useAppData();

  const [query, setQuery] = useState("");
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | "Tümü">("Tümü");
  const [equipmentFilter, setEquipmentFilter] = useState<EquipmentType | "Tümü">(
    "Tümü"
  );
  const [categoryFilter, setCategoryFilter] = useState<
    ExerciseCategory | "Tümü"
  >("Tümü");
  const [onlyCustom, setOnlyCustom] = useState(false);

  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const bestPRs = useMemo(
    () => getBestPRMap(vault.personalRecords),
    [vault.personalRecords]
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CustomExerciseForm>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(customExerciseSchema) as any,
    defaultValues: {
      name: "",
      primaryMuscle: "Göğüs",
      secondaryMuscles: [],
      category: "Compound",
      equipment: "Barbell",
      description: "",
      instructionsText: "",
    },
  });

  const watchedSecondary = useWatch({ control, name: "secondaryMuscles" });
  const selectedSecondary = watchedSecondary ?? [];

  const filtered = useMemo(() => {
    const normalize = (value: string) => value.toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
    const q = normalize(query.trim());
    return allExercises.filter((ex) => {
      if (onlyCustom && !ex.isCustom) return false;
      if (muscleFilter !== "Tümü" && ex.primaryMuscle !== muscleFilter)
        return false;
      if (equipmentFilter !== "Tümü" && ex.equipment !== equipmentFilter)
        return false;
      if (categoryFilter !== "Tümü" && ex.category !== categoryFilter)
        return false;
      if (
        q &&
        !normalize([ex.name, ex.description, ex.primaryMuscle, ...ex.secondaryMuscles, ex.equipment].join(" ")).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [
    allExercises,
    onlyCustom,
    muscleFilter,
    equipmentFilter,
    categoryFilter,
    query,
  ]);

  function openCreateDialog() {
    setEditingId(null);
    reset({
      name: "",
      primaryMuscle: "Göğüs",
      secondaryMuscles: [],
      category: "Compound",
      equipment: "Dumbbell",
      description: "",
      instructionsText: "",
    });
    setFormOpen(true);
  }

  function openEditDialog(ex: Exercise) {
    setEditingId(ex.id);
    reset({
      name: ex.name,
      primaryMuscle: ex.primaryMuscle,
      secondaryMuscles: ex.secondaryMuscles,
      category: ex.category,
      equipment: ex.equipment,
      description: ex.description,
      instructionsText: ex.instructions.join("\n"),
    });
    setFormOpen(true);
  }

  function toggleSecondaryMuscle(m: MuscleGroup) {
    const next = selectedSecondary.includes(m)
      ? selectedSecondary.filter((x) => x !== m)
      : [...selectedSecondary, m];
    setValue("secondaryMuscles", next);
  }

  async function onSubmit(data: CustomExerciseForm) {
    const instructions = data.instructionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    await saveCustomExercise({
      id: editingId ?? undefined,
      name: data.name.trim(),
      primaryMuscle: data.primaryMuscle,
      secondaryMuscles: data.secondaryMuscles.filter(
        (m) => m !== data.primaryMuscle
      ),
      category: data.category,
      equipment: data.equipment,
      description: data.description.trim(),
      instructions,
    });

    toast.success(
      editingId ? "Özel hareket güncellendi." : "Yeni özel hareket eklendi!"
    );
    setFormOpen(false);
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-exercises space-y-6">
        {/* Header */}
        <div className="ip-v2-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="ip-v2-kicker"><span>04</span>ANTRENMAN / KÜTÜPHANE</div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Hareket Kütüphanesi
              </h1>
              <Badge variant="lime">{allExercises.length} Hareket</Badge>
            </div>
            <p className="text-sm text-[var(--muted)] mt-1">
              Kas grubu, ekipman ve hareket mekaniğine göre egzersizleri incele
              veya kendi hareketlerini oluştur.
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4" />
            Özel Hareket Ekle
          </Button>
        </div>

        {/* Filters Card */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Hareket adı veya açıklama ara..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Ekipman Filtresi"
                  value={equipmentFilter}
                  onChange={(e) =>
                    setEquipmentFilter(e.target.value as EquipmentType | "Tümü")
                  }
                  className="h-10 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
                >
                  <option value="Tümü">Tüm Ekipmanlar</option>
                  {EQUIPMENT_TYPES.map((eq) => (
                    <option key={eq} value={eq}>
                      {eq}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Kategori Filtresi"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(
                      e.target.value as ExerciseCategory | "Tümü"
                    )
                  }
                  className="h-10 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
                >
                  <option value="Tümü">Tüm Kategoriler</option>
                  {EXERCISE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 h-10 text-xs font-medium cursor-pointer">
                  <Switch
                    checked={onlyCustom}
                    onCheckedChange={setOnlyCustom}
                  />
                  <span>Özel Hareketlerim</span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["Tümü", ...MUSCLE_GROUPS] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMuscleFilter(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    muscleFilter === m
                      ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]"
                      : "bg-[var(--surface-2)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="ip-v2-results" role="status"><span>{filtered.length} hareket listeleniyor</span><span>HAREKET KÜTÜPHANESİ</span></div>
        {/* Results Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Eşleşen hareket bulunamadı"
            description="Arama kelimenizi temizleyin veya filtreleri değiştirin. İsterseniz kendi özel hareketinizi oluşturabilirsiniz."
            action={
              <Button variant="secondary" onClick={openCreateDialog}>
                <Plus className="h-4 w-4" /> Özel Hareket Oluştur
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((ex) => {
              const pr = bestPRs[ex.id];
              return (
                <Card
                  key={ex.id}
                  className="ip-v2-exercise-card flex flex-col justify-between hover:border-[var(--accent)]/45 transition-all"
                >
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display text-base font-bold leading-snug">
                            {ex.name}
                          </h3>
                          {ex.isCustom ? (
                            <Badge variant="lime">Özel</Badge>
                          ) : null}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge variant="emerald">{ex.primaryMuscle}</Badge>
                          <Badge variant="outline">{ex.equipment}</Badge>
                          <Badge
                            variant={
                              ex.category === "Compound" ? "sky" : "outline"
                            }
                          >
                            {ex.category}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
                      {ex.description}
                    </p>

                    {ex.secondaryMuscles.length > 0 ? (
                      <p className="text-[11px] text-[var(--muted)]">
                        <span className="font-semibold text-[var(--text)]">
                          Yardımcı:
                        </span>{" "}
                        {ex.secondaryMuscles.join(", ")}
                      </p>
                    ) : null}

                    {pr ? (
                      <div className="flex items-center justify-between rounded-lg border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-3 py-1.5 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)]">
                          <Trophy className="h-3.5 w-3.5" />
                          PR: {pr.best1Rm.weightKg} kg × {pr.best1Rm.reps}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--muted)]">
                          1RM {pr.best1Rm.estimated1Rm} kg
                        </span>
                      </div>
                    ) : null}
                  </CardContent>

                  <div className="px-5 pb-4 pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDetailExercise(ex)}
                      className="text-xs"
                    >
                      <Info className="h-3.5 w-3.5" />
                      Uygulama & Detay
                    </Button>
                    {ex.isCustom ? (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Düzenle"
                          onClick={() => openEditDialog(ex)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Sil"
                          onClick={async () => {
                            await deleteCustomExercise(ex.id);
                            toast.success("Özel hareket silindi.");
                          }}
                          className="hover:text-[var(--danger)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-[var(--muted)]">
                        {ex.instructions.length} ipucu
                      </span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Exercise Detail Modal */}
        <Dialog
          open={Boolean(detailExercise)}
          onOpenChange={(o) => !o && setDetailExercise(null)}
        >
          <DialogContent className="max-w-lg">
            {detailExercise ? (
              <>
                <DialogHeader>
                  <DialogTitle>{detailExercise.name}</DialogTitle>
                  <DialogDescription>
                    {detailExercise.primaryMuscle} • {detailExercise.equipment}{" "}
                    • {detailExercise.category}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 text-sm">
                  <div className="rounded-xl border border-[var(--border)] p-3 space-y-2">
                    <h4 className="font-semibold">Benzer kas grubundaki hareketler</h4>
                    <div className="flex flex-wrap gap-2">
                      {allExercises.filter((ex) => ex.id !== detailExercise.id && ex.primaryMuscle === detailExercise.primaryMuscle && ex.category === detailExercise.category).slice(0, 8).map((ex) => (
                        <button key={ex.id} type="button" className="rounded-lg border border-[var(--border)] px-2 py-1 text-xs" onClick={() => setDetailExercise(ex)}>{ex.name}</button>
                      ))}
                    </div>
                    <a className="underline text-xs" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(detailExercise.name + " exercise proper form")}`} target="_blank" rel="noopener noreferrer">Uygulama videosu ara (YouTube)</a>
                  </div>
                  <p className="text-[var(--muted)] leading-relaxed">
                    {detailExercise.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant="lime">
                      Ana Kas: {detailExercise.primaryMuscle}
                    </Badge>
                    {detailExercise.secondaryMuscles.map((m) => (
                      <Badge key={m} variant="outline">
                        Yardımcı: {m}
                      </Badge>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5">
                    <h4 className="font-display text-sm font-semibold flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" />
                      Doğru Uygulama Adımları
                    </h4>
                    {detailExercise.instructions.length === 0 ? (
                      <p className="text-xs text-[var(--muted)]">
                        Bu hareket için adım eklenmemiş.
                      </p>
                    ) : (
                      <ol className="space-y-2 text-xs text-[var(--muted)] list-decimal pl-4">
                        {detailExercise.instructions.map((step, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  {bestPRs[detailExercise.id] ? (
                    <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4">
                      <p className="text-xs font-semibold text-[var(--accent)] flex items-center gap-1.5">
                        <Trophy className="h-4 w-4" /> Kişisel Rekorun
                      </p>
                      <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-[var(--muted)] block">
                            En İyi Set
                          </span>
                          <b className="tabular-nums">
                            {bestPRs[detailExercise.id].best1Rm.weightKg} kg ×{" "}
                            {bestPRs[detailExercise.id].best1Rm.reps}
                          </b>
                        </div>
                        <div>
                          <span className="text-[var(--muted)] block">
                            Tahmini 1RM
                          </span>
                          <b className="tabular-nums">
                            {bestPRs[detailExercise.id].best1Rm.estimated1Rm} kg
                          </b>
                        </div>
                        <div>
                          <span className="text-[var(--muted)] block">
                            Tarih
                          </span>
                          <b>
                            {formatDateTR(
                              bestPRs[detailExercise.id].best1Rm.achievedAt
                            )}
                          </b>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </>
            ) : null}
          </DialogContent>
        </Dialog>

        {/* Create / Edit Custom Exercise Modal */}
        <Dialog open={formOpen} onOpenChange={setFormOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                {editingId ? "Özel Hareketi Düzenle" : "Yeni Özel Hareket"}
              </DialogTitle>
              <DialogDescription>
                Kütüphanede olmayan egzersizleri kendi hesabınıza özel olarak
                ekleyin.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ex-name">Hareket Adı</Label>
                <Input
                  id="ex-name"
                  placeholder="Örn: Pendlay Row"
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="text-xs text-[var(--danger)]">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ex-muscle">Ana Kas Grubu</Label>
                  <select
                    id="ex-muscle"
                    {...register("primaryMuscle")}
                    className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--text)]"
                  >
                    {MUSCLE_GROUPS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ex-equipment">Ekipman</Label>
                  <select
                    id="ex-equipment"
                    {...register("equipment")}
                    className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--text)]"
                  >
                    {EQUIPMENT_TYPES.map((eq) => (
                      <option key={eq} value={eq}>
                        {eq}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ex-category">Kategori</Label>
                  <select
                    id="ex-category"
                    {...register("category")}
                    className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm text-[var(--text)]"
                  >
                    {EXERCISE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Yardımcı Kas Grupları (İsteğe Bağlı)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {MUSCLE_GROUPS.map((m) => {
                    const active = selectedSecondary.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleSecondaryMuscle(m)}
                        className={`rounded-md px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40"
                            : "bg-[var(--bg)] text-[var(--muted)] border-[var(--border)]"
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ex-desc">Açıklama</Label>
                <Textarea
                  id="ex-desc"
                  rows={2}
                  placeholder="Hareketin odak noktası ve kısa açıklaması..."
                  {...register("description")}
                />
                {errors.description ? (
                  <p className="text-xs text-[var(--danger)]">
                    {errors.description.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ex-inst">
                  Doğru Uygulama İpuçları (Her satıra 1 adım)
                </Label>
                <Textarea
                  id="ex-inst"
                  rows={3}
                  placeholder={
                    "Sırtı nötr tutun\nKontrollü indirin\nTepe noktada 1 saniye sıkın"
                  }
                  {...register("instructionsText")}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFormOpen(false)}
                >
                  İptal
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  <Dumbbell className="h-4 w-4" />
                  {editingId ? "Güncelle" : "Hareketi Kaydet"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
