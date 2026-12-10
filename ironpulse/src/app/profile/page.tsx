"use client";

import React, { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Database,
  Download,
  FileSpreadsheet,
  Moon,
  Save,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserCog,
} from "lucide-react";
import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ACTIVITY_MULTIPLIERS } from "@/lib/fitness-math";
import {
  profileSchema,
  type ActivityLevel,
  type PrimaryFitnessGoal,
} from "@/types/fitness";

type ProfileFormValues = {
  fullName: string;
  heightCm: number | null;
  birthYear: number | null;
  gender: "male" | "female" | "other" | null;
  activityLevel: ActivityLevel;
  primaryGoal: PrimaryFitnessGoal;
  startWeightKg: number | null;
  targetWeightKg: number | null;
  weeklyWorkoutTarget: number;
  dailyWaterTargetMl: number;
  dailyStepTarget: number;
  dailyCalorieTarget: number | null;
};

export default function ProfilePage() {
  const {
    user,
    backendMode,
    vault,
    updateProfile,
    toggleTheme,
    exportJsonBackup,
    exportCsvReport,
    importJsonBackup,
    loadSampleData,
    resetAllData,
  } = useAppData();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(profileSchema) as any,
    values: {
      fullName: vault.profile.fullName || user?.fullName || "",
      heightCm: vault.profile.heightCm,
      birthYear: vault.profile.birthYear,
      gender: vault.profile.gender ?? "male",
      activityLevel: vault.profile.activityLevel,
      primaryGoal: vault.profile.primaryGoal,
      startWeightKg: vault.profile.startWeightKg,
      targetWeightKg: vault.profile.targetWeightKg,
      weeklyWorkoutTarget: vault.profile.weeklyWorkoutTarget,
      dailyWaterTargetMl: vault.profile.dailyWaterTargetMl,
      dailyStepTarget: vault.profile.dailyStepTarget,
      dailyCalorieTarget: vault.profile.dailyCalorieTarget,
    },
  });

  async function onSubmit(values: ProfileFormValues) {
    await updateProfile(values);
    toast.success("Profil ve hedefleriniz kaydedildi.");
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importJsonBackup(text);
    if (res.error) {
      toast.error(res.error);
    }
    e.target.value = "";
  }

  return (
    <AppShell>
      <div className="ip-v2-page ip-v2-profile space-y-6">
        <div className="ip-v2-heading flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="ip-v2-kicker"><span>10</span>HESAP / AYARLAR</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Profil, Hedefler & Veri Yedekleme
            </h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              Kişisel fiziksel bilgilerinizi, günlük hedeflerinizi ve yedekleme
              seçeneklerinizi yönetin.
            </p>
          </div>
          <Button variant="outline" onClick={toggleTheme}>
            {vault.profile.theme === "dark" ? (
              <>
                <Sun className="h-4 w-4 text-[var(--accent)]" /> Açık Temaya
                Geç
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[var(--accent)]" /> Koyu Temaya
                Geç
              </>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Profile Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCog className="h-4 w-4 text-[var(--accent)]" />
                Kişisel Bilgiler & Günlük Hedefler
              </CardTitle>
              <CardDescription>
                Bu bilgiler BMI, Kalori İhtiyacı, Su ve Adım hedefleriyle
                otomatik senkronize olur.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="p-name">Ad Soyad</Label>
                    <Input id="p-name" {...register("fullName")} />
                    {errors.fullName ? (
                      <p className="text-xs text-[var(--danger)]">
                        {errors.fullName.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label>E-posta</Label>
                    <Input value={user?.email ?? ""} disabled />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="p-height">Boy (cm)</Label>
                    <Input
                      id="p-height"
                      type="number"
                      step="0.5"
                      placeholder="178"
                      {...register("heightCm")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-birth">Doğum Yılı</Label>
                    <Input
                      id="p-birth"
                      type="number"
                      placeholder="1997"
                      {...register("birthYear")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-gender">Cinsiyet</Label>
                    <select
                      id="p-gender"
                      {...register("gender")}
                      className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm"
                    >
                      <option value="male">Erkek</option>
                      <option value="female">Kadın</option>
                      <option value="other">Diğer</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-goal">Ana Hedef</Label>
                    <select
                      id="p-goal"
                      {...register("primaryGoal")}
                      className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-sm"
                    >
                      <option value="hypertrophy">Kas Kazanımı</option>
                      <option value="fat_loss">Yağ Yakımı</option>
                      <option value="strength">Güç Artışı</option>
                      <option value="conditioning">Genel Kondisyon</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="p-act">Aktivite Seviyesi</Label>
                    <select
                      id="p-act"
                      {...register("activityLevel")}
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
                    <Label htmlFor="p-sw">Başlangıç Kilosu (kg)</Label>
                    <Input
                      id="p-sw"
                      type="number"
                      step="0.1"
                      placeholder="84.0"
                      {...register("startWeightKg")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-tw">Hedef Kilo (kg)</Label>
                    <Input
                      id="p-tw"
                      type="number"
                      step="0.1"
                      placeholder="78.0"
                      {...register("targetWeightKg")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="p-ww">Haftalık İdman Hedefi</Label>
                    <Input
                      id="p-ww"
                      type="number"
                      min={1}
                      max={14}
                      {...register("weeklyWorkoutTarget")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-water">Günlük Su (ml)</Label>
                    <Input
                      id="p-water"
                      type="number"
                      step={250}
                      {...register("dailyWaterTargetMl")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-step">Günlük Adım</Label>
                    <Input
                      id="p-step"
                      type="number"
                      step={500}
                      {...register("dailyStepTarget")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="p-kcal">Kalori Hedefi (kcal)</Label>
                    <Input
                      id="p-kcal"
                      type="number"
                      placeholder="2400"
                      {...register("dailyCalorieTarget")}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={isSubmitting}>
                    <Save className="h-4 w-4" /> Değişiklikleri Kaydet
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Right Column: Backup + Cloud Status */}
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-[var(--accent)]" />
                  Veri Dışa Aktarma & Yedekleme
                </CardTitle>
                <CardDescription>
                  Antrenman, kilo, PR ve program verilerinizi yedekleyin.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <Button
                  variant="default"
                  className="w-full justify-start"
                  onClick={exportJsonBackup}
                >
                  <Download className="h-4 w-4" />
                  Tam Yedeği İndir (.JSON)
                </Button>
                <Button
                  variant="secondary"
                  className="w-full justify-start"
                  onClick={exportCsvReport}
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Raporu İndir (.CSV)
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" />
                  JSON Yedeğinden Geri Yükle
                </Button>

                <div className="pt-3 border-t border-[var(--border)] space-y-2">
                  <Button
                    variant="subtle"
                    className="w-full justify-start"
                    onClick={loadSampleData}
                  >
                    <Sparkles className="h-4 w-4" />
                    Örnek Başlangıç Verisi Yükle
                  </Button>
                  <Button
                    variant="destructive"
                    className="w-full justify-start"
                    onClick={() => setConfirmResetOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Tüm Verileri Sıfırla
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Veritabanı & Güvenlik Durumu
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs text-[var(--muted)]">
                <div className="flex items-center justify-between">
                  <span>Aktif Mod:</span>
                  <Badge
                    variant={backendMode === "supabase" ? "emerald" : "lime"}
                  >
                    {backendMode === "supabase"
                      ? "Supabase Cloud"
                      : "Yerel Depolama"}
                  </Badge>
                </div>
                {backendMode === "local" ? (
                  <p className="leading-relaxed">
                    Verileriniz tarayıcı içinde kullanıcıya özel şifreli
                    kimlikle izole olarak saklanır. Bulut senkronizasyonu için{" "}
                    <code className="text-[var(--text)]">.env.local</code>{" "}
                    içine Supabase URL & Anon Key ekleyip{" "}
                    <code className="text-[var(--text)]">
                      supabase/schema.sql
                    </code>{" "}
                    dosyasını çalıştırmanız yeterlidir.
                  </p>
                ) : (
                  <p className="leading-relaxed">
                    Supabase Auth ve PostgreSQL Row Level Security (RLS) aktif.
                    Yalnızca kendi kullanıcı kimliğinize ait satırlara erişim
                    sağlanır.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Reset Confirmation Modal */}
        <Dialog open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-[var(--danger)]">
                <AlertTriangle className="h-5 w-5" />
                Tüm Veriler Silinecek
              </DialogTitle>
              <DialogDescription>
                Bu işlem tüm kilo kayıtlarını, antrenman geçmişini, PR
                rekorlarını, programları, hedefleri ve notları kalıcı olarak
                temizler. Devam etmeden önce JSON yedeği almanız önerilir.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setConfirmResetOpen(false)}
              >
                Vazgeç
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  await resetAllData();
                  setConfirmResetOpen(false);
                }}
              >
                Evet, Tümünü Sıfırla
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
