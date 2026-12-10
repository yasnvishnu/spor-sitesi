"use client";

import React, { useMemo, useState } from "react";
import { Check, Plus, Search } from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  EQUIPMENT_TYPES,
  EXERCISE_CATEGORIES,
  MUSCLE_GROUPS,
  type EquipmentType,
  type Exercise,
  type ExerciseCategory,
  type MuscleGroup,
} from "@/types/fitness";

interface ExercisePickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (exercise: Exercise) => void;
  selectedIds?: string[];
  title?: string;
  alternativeMuscle?: MuscleGroup;
}

export function ExercisePickerDialog({
  open,
  onOpenChange,
  onSelect,
  selectedIds = [],
  alternativeMuscle,
  title = "Hareket Seç",
}: ExercisePickerDialogProps) {
  const { allExercises } = useAppData();
  const [query, setQuery] = useState("");
  const [muscle, setMuscle] = useState<MuscleGroup | "Tümü">("Tümü");
  const [equipment, setEquipment] = useState<EquipmentType | "Tümü">("Tümü");
  const [category, setCategory] = useState<ExerciseCategory | "Tümü">("Tümü");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (alternativeMuscle && ex.primaryMuscle !== alternativeMuscle) return false;
      if (!alternativeMuscle && muscle !== "Tümü" && ex.primaryMuscle !== muscle) return false;
      if (equipment !== "Tümü" && ex.equipment !== equipment) return false;
      if (category !== "Tümü" && ex.category !== category) return false;
      if (
        q &&
        !ex.name.toLowerCase().includes(q) &&
        !ex.primaryMuscle.toLowerCase().includes(q) &&
        !ex.equipment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allExercises, query, muscle, equipment, category, alternativeMuscle]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Kas grubu, ekipman veya kategoriye göre filtreleyip hareket ekleyin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Search className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Hareket ara (Bench Press, Squat, Lat...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["Tümü", ...MUSCLE_GROUPS] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMuscle(m)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                  muscle === m
                    ? "bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]"
                    : "bg-[var(--surface-2)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Ekipman filtresi"
              value={equipment}
              onChange={(e) =>
                setEquipment(e.target.value as EquipmentType | "Tümü")
              }
              className="h-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--text)]"
            >
              <option value="Tümü">Tüm Ekipmanlar</option>
              {EQUIPMENT_TYPES.map((eq) => (
                <option key={eq} value={eq}>
                  {eq}
                </option>
              ))}
            </select>

            <select
              aria-label="Kategori filtresi"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ExerciseCategory | "Tümü")
              }
              className="h-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs text-[var(--text)]"
            >
              <option value="Tümü">Tüm Kategoriler</option>
              {EXERCISE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)]">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--muted)]">
                Filtrelerle eşleşen hareket bulunamadı.
              </div>
            ) : (
              filtered.map((ex) => {
                const alreadyAdded = selectedIds.includes(ex.id);
                return (
                  <div
                    key={ex.id}
                    className="flex items-center justify-between gap-3 p-3 hover:bg-[var(--surface-2)]/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold truncate">
                          {ex.name}
                        </p>
                        {ex.isCustom ? (
                          <Badge variant="lime">Özel</Badge>
                        ) : null}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline">{ex.primaryMuscle}</Badge>
                        <Badge variant="outline">{ex.equipment}</Badge>
                        <Badge variant="outline">{ex.category}</Badge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={alreadyAdded ? "secondary" : "default"}
                      onClick={() => {
                        onSelect(ex);
                        onOpenChange(false);
                      }}
                    >
                      {alreadyAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Tekrar Ekle
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> Ekle
                        </>
                      )}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
