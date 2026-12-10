import type {
  ActiveWorkoutDraft,
  AuthUser,
  UserProfile,
  UserVaultData,
} from "@/types/fitness";
import { uid } from "@/lib/utils";

const ACCOUNTS_KEY = "ironpulse.v1.accounts";
const SESSION_KEY = "ironpulse.v1.session";
const VAULT_PREFIX = "ironpulse.v1.vault.";
const DRAFT_PREFIX = "ironpulse.v1.draft.";

interface StoredLocalAccount {
  id: string;
  email: string;
  fullName: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export function createDefaultProfile(user: AuthUser): UserProfile {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName || "Sporcu",
    heightCm: null,
    birthYear: null,
    gender: null,
    activityLevel: "moderate",
    primaryGoal: "hypertrophy",
    startWeightKg: null,
    targetWeightKg: null,
    weeklyWorkoutTarget: 4,
    dailyWaterTargetMl: 3000,
    dailyStepTarget: 8000,
    dailyCalorieTarget: null,
    activeProgramId: null,
    theme: "dark",
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyVault(user: AuthUser): UserVaultData {
  return {
    profile: createDefaultProfile(user),
    customExercises: [],
    weightLogs: [],
    measurements: [],
    programs: [],
    workouts: [],
    personalRecords: [],
    goals: [],
    dailyActivities: [],
    workoutNotes: [],
  };
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback deterministic hash only if subtle unavailable
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function readAccounts(): StoredLocalAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredLocalAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredLocalAccount[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getLocalSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function setLocalSession(user: AuthUser | null) {
  if (typeof window === "undefined") return;
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export async function signUpLocal(params: {
  email: string;
  password: string;
  fullName: string;
}): Promise<{ user?: AuthUser; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const fullName = params.fullName.trim();
  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email)) {
    return { error: "Bu e-posta adresi ile kayıtlı bir hesap zaten var." };
  }

  const salt = uid();
  const passwordHash = await sha256Hex(`${salt}:${params.password}`);
  const account: StoredLocalAccount = {
    id: uid(),
    email,
    fullName,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeAccounts([...accounts, account]);
  const user: AuthUser = { id: account.id, email: account.email, fullName };
  saveLocalVault(user.id, createEmptyVault(user));
  setLocalSession(user);
  return { user };
}

export async function signInLocal(params: {
  email: string;
  password: string;
}): Promise<{ user?: AuthUser; error?: string }> {
  const email = params.email.trim().toLowerCase();
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === email);
  if (!account) {
    return { error: "E-posta adresi veya şifre hatalı." };
  }

  const passwordHash = await sha256Hex(`${account.salt}:${params.password}`);
  if (passwordHash !== account.passwordHash) {
    return { error: "E-posta adresi veya şifre hatalı." };
  }

  const user: AuthUser = {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
  };
  setLocalSession(user);
  return { user };
}

export function signInGuestLocal(): AuthUser {
  const guestId = "local-workspace-default";
  const user: AuthUser = {
    id: guestId,
    email: "yerel@ironpulse.app",
    fullName: "Yerel Sporcu",
    isGuest: true,
  };
  const existing = loadLocalVault(guestId, user);
  saveLocalVault(guestId, existing);
  setLocalSession(user);
  return user;
}

export function loadLocalVault(userId: string, user?: AuthUser): UserVaultData {
  if (typeof window === "undefined") {
    return createEmptyVault(
      user ?? { id: userId, email: "", fullName: "Sporcu" }
    );
  }
  try {
    const raw = localStorage.getItem(`${VAULT_PREFIX}${userId}`);
    if (!raw) {
      return createEmptyVault(
        user ?? { id: userId, email: "", fullName: "Sporcu" }
      );
    }
    const parsed = JSON.parse(raw) as Partial<UserVaultData>;
    const base = createEmptyVault(
      user ?? {
        id: userId,
        email: parsed.profile?.email ?? "",
        fullName: parsed.profile?.fullName ?? "Sporcu",
      }
    );
    return {
      ...base,
      ...parsed,
      profile: {
        ...base.profile,
        ...(parsed.profile ?? {}),
      },
    };
  } catch {
    return createEmptyVault(
      user ?? { id: userId, email: "", fullName: "Sporcu" }
    );
  }
}

export function saveLocalVault(userId: string, vault: UserVaultData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${VAULT_PREFIX}${userId}`, JSON.stringify(vault));
}

export function loadActiveWorkoutDraft(userId: string): ActiveWorkoutDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${userId}`);
    return raw ? (JSON.parse(raw) as ActiveWorkoutDraft) : null;
  } catch {
    return null;
  }
}

export function saveActiveWorkoutDraft(
  userId: string,
  draft: ActiveWorkoutDraft | null
) {
  if (typeof window === "undefined") return;
  if (!draft) {
    localStorage.removeItem(`${DRAFT_PREFIX}${userId}`);
    return;
  }
  localStorage.setItem(`${DRAFT_PREFIX}${userId}`, JSON.stringify(draft));
}
