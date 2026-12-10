"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Database,
  Dumbbell,
  LineChart,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AuthPage() {
  const router = useRouter();
  const { user, authLoading, backendMode, signIn, signUp, signInGuest } =
    useAppData();

  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/");
    }
  }, [authLoading, user, router]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("E-posta ve şifrenizi girin.");
      return;
    }
    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Hoş geldin! Panel yükleniyor...");
    router.replace("/");
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      toast.error("Ad soyad, geçerli e-posta ve en az 6 karakterli şifre girin.");
      return;
    }
    setSubmitting(true);
    const res = await signUp(email, password, fullName);
    setSubmitting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Hesabın oluşturuldu!");
    router.replace("/");
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col lg:flex-row">
      {/* Left Brand Showcase */}
      <div className="relative flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-14 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-gradient-to-br from-[#090b0e] via-[#0e1217] to-[#111910]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_0_24px_-4px_rgba(184,255,60,0.55)]">
              <Activity className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight">
                IRON<span className="text-[var(--accent)]">PULSE</span>
              </span>
              <p className="text-[11px] text-[var(--muted)]">
                Personal Fitness Management System
              </p>
            </div>
          </div>
          <Badge variant={backendMode === "supabase" ? "emerald" : "lime"}>
            {backendMode === "supabase"
              ? "Supabase PostgreSQL + RLS"
              : "Yerel Çalışma Modu"}
          </Badge>
        </div>

        <div className="my-10 lg:my-0 max-w-xl space-y-6">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
            Antrenman, kilo ve{" "}
            <span className="text-[var(--accent)]">kişisel rekorların</span> tek
            komuta merkezinde.
          </h1>
          <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
            Set bazlı canlı antrenman takibi, otomatik 1RM & PR algılama,
            haftalık program şablonları, kilo ve vücut ölçümü grafikleriyle
            veriye dayalı ilerleme kaydet.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4">
              <Dumbbell className="h-5 w-5 text-[var(--accent)] mb-2" />
              <p className="text-xs font-semibold">Canlı Set Takibi</p>
              <p className="text-[11px] text-[var(--muted)] mt-1">
                Dinlenme sayacı, önceki performans ve hacim hesabı.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4">
              <Trophy className="h-5 w-5 text-[var(--accent)] mb-2" />
              <p className="text-xs font-semibold">Otomatik PR Analizi</p>
              <p className="text-[11px] text-[var(--muted)] mt-1">
                Epley tahmini 1RM ve hareket bazlı rekor tarihçesi.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-4">
              <LineChart className="h-5 w-5 text-[var(--accent)] mb-2" />
              <p className="text-xs font-semibold">Gerçek Zamanlı Analitik</p>
              <p className="text-[11px] text-[var(--muted)] mt-1">
                Kas grubu hacmi, kilo trendi ve hedef ilerlemesi.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
            Kullanıcıya özel izole veri alanı
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Database className="h-4 w-4 text-[var(--accent)]" />
            JSON & CSV tam yedekleme desteği
          </span>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="w-full lg:w-[480px] flex items-center justify-center p-6 sm:p-10">
        <Card className="w-full max-w-md border-[var(--border)] bg-[var(--surface)]">
          <CardHeader>
            <CardTitle className="text-xl">Hesabına Eriş</CardTitle>
            <CardDescription>
              {backendMode === "supabase"
                ? "Supabase Auth hesabınla giriş yap veya yeni hesap oluştur."
                : "Yerel hesabınla giriş yap veya hesap açmadan hızlı çalışma alanını başlat."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Tabs
              value={tab}
              onValueChange={(v) => setTab(v as "signin" | "signup")}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Giriş Yap</TabsTrigger>
                <TabsTrigger value="signup">Kayıt Ol</TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="signin-email">E-posta</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="ornek@ironpulse.app"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signin-password">Şifre</Label>
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? "Giriş yapılıyor..." : "Giriş Yap"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-name">Ad Soyad</Label>
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="Ahmet Yılmaz"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-email">E-posta</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="ornek@ironpulse.app"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="signup-password">Şifre (min. 6 karakter)</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      minLength={6}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            {backendMode === "local" ? (
              <div className="pt-3 border-t border-[var(--border)] space-y-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    signInGuest();
                    toast.success("Yerel çalışma alanınız açıldı.");
                    router.replace("/");
                  }}
                >
                  <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                  Hesapsız Devam Et (Yerel Çalışma Alanı)
                </Button>
                <p className="text-[11px] text-center text-[var(--muted)]">
                  Supabase bağlantı bilgileri tanımlanmadığı için verileriniz
                  cihazınızda izole olarak saklanır.
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
