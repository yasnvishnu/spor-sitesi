"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarRange,
  ChevronRight,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Pause,
  Play,
  Scale,
  Sun,
  Target,
  Timer,
  Trophy,
  UserCog,
  Wrench,
  X,
} from "lucide-react";
import { useAppData } from "@/components/providers/app-data-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatTimerMMSS } from "@/lib/fitness-math";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    title: "Performans",
    items: [
      { href: "/", label: "Genel Bakış", icon: LayoutDashboard },
      { href: "/workouts", label: "Antrenman Takibi", icon: Dumbbell },
      { href: "/programs", label: "Programlar", icon: CalendarRange },
      { href: "/exercises", label: "Hareket Kütüphanesi", icon: BookOpen },
    ],
  },
  {
    title: "İlerleme & Analiz",
    items: [
      { href: "/weight", label: "Kilo & Ölçüm", icon: Scale },
      { href: "/prs", label: "PR Rekorlar", icon: Trophy },
      { href: "/analytics", label: "Gelişim Analizi", icon: BarChart3 },
      { href: "/goals", label: "Hedefler", icon: Target },
    ],
  },
  {
    title: "Sistem & Araçlar",
    items: [
      { href: "/tools", label: "Ek Araçlar", icon: Wrench },
      { href: "/profile", label: "Profil & Yedek", icon: UserCog },
    ],
  },
];

const MOBILE_QUICK_TABS = [
  { href: "/", label: "Panel", icon: LayoutDashboard },
  { href: "/workouts", label: "Antrenman", icon: Dumbbell },
  { href: "/weight", label: "Kilo", icon: Scale },
  { href: "/programs", label: "Program", icon: CalendarRange },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    authLoading,
    backendMode,
    vault,
    activeDraft,
    elapsedSeconds,
    restTimer,
    adjustRestTimer,
    toggleRestTimer,
    stopRestTimer,
    toggleTheme,
    signOut,
  } = useAppData();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user && pathname !== "/auth") {
      router.replace("/auth");
    }
  }, [authLoading, user, pathname, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--text)] gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] animate-pulse">
          <Activity className="h-6 w-6" />
        </div>
        <div className="text-center">
          <p className="font-display text-lg font-bold tracking-tight">
            IRONPULSE
          </p>
          <p className="text-xs text-[var(--muted)] mt-1">
            Çalışma alanınız hazırlanıyor...
          </p>
        </div>
      </div>
    );
  }

  const initials = (vault.profile.fullName || user.fullName || "SP")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const renderNavLinks = () => (
    <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]/80">
            {group.title}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const showLive =
                item.href === "/workouts" && Boolean(activeDraft);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "ip-nav-link group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25 shadow-sm"
                      : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] border border-transparent"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        isActive
                          ? "text-[var(--accent)]"
                          : "text-[var(--muted)] group-hover:text-[var(--text)]"
                      )}
                    />
                    <span>{item.label}</span>
                  </span>
                  {showLive ? (
                    <span className="flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-fg)] tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-current animate-ping" />
                      {formatTimerMMSS(elapsedSeconds)}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="ip-sidebar hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border)] bg-[var(--surface)] z-30">
        <div className="flex items-center justify-between px-5 h-16 border-b border-[var(--border)]">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-bold shadow-[0_0_20px_-4px_rgba(184,255,60,0.5)] transition-transform group-hover:scale-105">
              <Activity className="h-5 w-5 stroke-[2.4]" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight block leading-none">
                IRON<span className="text-[var(--accent)]">PULSE</span>
              </span>
              <span className="text-[10px] font-medium text-[var(--muted)] tracking-wider uppercase">
                Performans merkezi
              </span>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Temayı değiştir"
            title="Tema Değiştir"
          >
            {vault.profile.theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </div>

        {renderNavLinks()}

        {/* Sidebar Footer: Account & Sync Mode */}
        <div className="border-t border-[var(--border)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <Badge
              variant={backendMode === "supabase" ? "emerald" : "outline"}
              className="text-[10px]"
            >
              {backendMode === "supabase" ? "Bulut depolama" : "Yerel Depolama"}
            </Badge>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                router.push("/auth");
              }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış
            </button>
          </div>
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-2.5 transition-colors hover:border-[var(--accent)]/40"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-display text-sm font-bold">
              {initials || "SP"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[var(--text)]">
                {vault.profile.fullName || user.fullName}
              </p>
              <p className="truncate text-[11px] text-[var(--muted)]">
                {user.email}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--muted)]" />
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border)] bg-[var(--surface)] h-full">
            <div className="flex items-center justify-between px-4 h-16 border-b border-[var(--border)]">
              <span className="font-display text-lg font-bold">
                IRON<span className="text-[var(--accent)]">PULSE</span>
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Menüyü kapat"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {renderNavLinks()}
            <div className="border-t border-[var(--border)] p-4 flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                className="gap-2"
              >
                {vault.profile.theme === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5" /> Açık Tema
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" /> Koyu Tema
                  </>
                )}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={async () => {
                  await signOut();
                  router.push("/auth");
                }}
              >
                Çıkış Yap
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="ip-desktop-header hidden lg:flex items-center justify-between px-8 h-16 border-b border-[var(--border)]">
          <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
            <span>IronPulse</span><ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[var(--text)]">{NAV_GROUPS.flatMap(group => group.items).find(item => item.href === pathname)?.label || "Çalışma alanı"}</span>
          </div>
          <Link href="/profile" className="flex items-center gap-3 text-sm font-medium">
            <span className="text-[var(--muted)]">{vault.profile.fullName || user.fullName}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-bold">{initials || "SP"}</span>
          </Link>
        </header>
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex lg:hidden items-center justify-between h-14 px-4 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-fg)]">
              <Activity className="h-4 w-4 stroke-[2.5]" />
            </div>
            <span className="font-display text-base font-bold">
              IRON<span className="text-[var(--accent)]">PULSE</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {activeDraft ? (
              <Link
                href="/workouts"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-fg)] tabular-nums"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current animate-ping" />
                {formatTimerMMSS(elapsedSeconds)}
              </Link>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Tema"
            >
              {vault.profile.theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menüyü aç"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Global Floating Bar for Active Workout / Rest Timer when off /workouts */}
        {(activeDraft && pathname !== "/workouts") || restTimer ? (
          <div className="sticky top-14 lg:top-0 z-20 border-b border-[var(--border)] bg-[var(--surface-2)]/95 backdrop-blur-md px-4 sm:px-6 py-2">
            <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
              {activeDraft && pathname !== "/workouts" ? (
                <div className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)] animate-lime-pulse" />
                  <span className="text-xs font-semibold">
                    Aktif Antrenman:{" "}
                    <span className="text-[var(--accent)]">
                      {activeDraft.title}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold tabular-nums text-[var(--muted)]">
                    {formatTimerMMSS(elapsedSeconds)}
                  </span>
                  <Button asChild size="sm" className="h-7 text-xs">
                    <Link href="/workouts">Antrenmana Dön</Link>
                  </Button>
                </div>
              ) : (
                <div />
              )}

              {restTimer ? (
                <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1">
                  <Timer className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span className="text-xs text-[var(--muted)] hidden sm:inline">
                    {restTimer.label}:
                  </span>
                  <span className="font-mono text-sm font-bold tabular-nums text-[var(--accent)]">
                    {formatTimerMMSS(restTimer.remainingSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustRestTimer(-15)}
                    className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] cursor-pointer"
                  >
                    -15s
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustRestTimer(15)}
                    className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] cursor-pointer"
                  >
                    +15s
                  </button>
                  <button
                    type="button"
                    onClick={toggleRestTimer}
                    className="rounded p-1 text-[var(--text)] hover:bg-[var(--surface-2)] cursor-pointer"
                    aria-label="Zamanlayıcıyı duraklat/devam"
                  >
                    {restTimer.running ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={stopRestTimer}
                    className="rounded p-1 text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                    aria-label="Zamanlayıcıyı kapat"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Page Container */}
        <main className="ip-v2-main min-w-0 flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-10">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Quick Nav */}
      <nav
        aria-label="Mobil hızlı menü"
        className="fixed bottom-0 inset-x-0 z-30 flex lg:hidden items-center justify-around border-t border-[var(--border)] ip-mobile-nav bg-[var(--surface)]/95 backdrop-blur-md px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
      >
        {MOBILE_QUICK_TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl px-2 sm:px-3 py-2 text-[11px] font-semibold transition-colors",
                active ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--muted)]"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center gap-1 rounded-xl px-2 sm:px-3 py-2 text-[11px] font-semibold text-[var(--muted)] cursor-pointer"
        >
          <Menu className="h-4 w-4" />
          <span>Tümü</span>
        </button>
      </nav>
    </div>
  );
}
