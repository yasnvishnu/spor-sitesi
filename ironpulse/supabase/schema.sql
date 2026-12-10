-- IronPulse Fitness Platform - PostgreSQL & Row Level Security (RLS) Schema
-- Supabase SQL Editor üzerinden çalıştırabilirsiniz.

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  height_cm numeric(5,1),
  birth_year integer,
  gender text check (gender in ('male', 'female', 'other')),
  activity_level text not null default 'moderate' check (activity_level in ('sedentary', 'light', 'moderate', 'active', 'athlete')),
  primary_goal text not null default 'hypertrophy' check (primary_goal in ('hypertrophy', 'fat_loss', 'strength', 'conditioning')),
  start_weight_kg numeric(5,2),
  target_weight_kg numeric(5,2),
  weekly_workout_target integer not null default 4,
  daily_water_target_ml integer not null default 3000,
  daily_step_target integer not null default 8000,
  daily_calorie_target integer,
  active_program_id uuid,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CUSTOM EXERCISES
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  name text not null,
  primary_muscle text not null check (primary_muscle in ('Göğüs', 'Sırt', 'Omuz', 'Biceps', 'Triceps', 'Bacak', 'Karın', 'Diğer')),
  secondary_muscles text[] not null default '{}',
  category text not null check (category in ('Compound', 'Isolation')),
  equipment text not null check (equipment in ('Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight')),
  description text not null default '',
  instructions text[] not null default '{}',
  is_custom boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. WEIGHT LOGS
create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  logged_date date not null,
  weight_kg numeric(5,2) not null check (weight_kg >= 20 and weight_kg <= 400),
  body_fat_pct numeric(4,1) check (body_fat_pct is null or (body_fat_pct >= 2 and body_fat_pct <= 70)),
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, logged_date)
);

-- 4. BODY MEASUREMENTS
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  logged_date date not null,
  waist_cm numeric(5,1),
  chest_cm numeric(5,1),
  arm_cm numeric(5,1),
  thigh_cm numeric(5,1),
  hip_cm numeric(5,1),
  note text,
  created_at timestamptz not null default now()
);

-- 5. WORKOUT PROGRAMS
create table if not exists public.workout_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text not null default '',
  split_type text not null default 'Custom',
  days_per_week integer not null default 3,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. PROGRAM DAYS
create table if not exists public.program_days (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.workout_programs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  day_order integer not null default 0,
  weekday integer check (weekday is null or (weekday >= 0 and weekday <= 6)),
  name text not null,
  focus text not null default '',
  is_rest_day boolean not null default false
);

-- 7. PROGRAM EXERCISES
create table if not exists public.program_exercises (
  id uuid primary key default gen_random_uuid(),
  program_day_id uuid not null references public.program_days (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  exercise_name text not null,
  sort_order integer not null default 0,
  target_sets integer not null default 3,
  target_reps text not null default '8-12',
  rest_seconds integer not null default 90,
  target_weight_kg numeric(6,2),
  notes text
);

-- 8. WORKOUTS
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  program_id uuid references public.workout_programs (id) on delete set null,
  program_day_id uuid references public.program_days (id) on delete set null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_seconds integer not null default 0,
  total_sets integer not null default 0,
  total_reps integer not null default 0,
  total_volume_kg numeric(10,2) not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

-- 9. WORKOUT EXERCISES
create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  exercise_name text not null,
  primary_muscle text not null,
  sort_order integer not null default 0,
  rest_seconds integer not null default 90,
  notes text
);

-- 10. WORKOUT SETS
create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references public.workout_exercises (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  set_number integer not null,
  set_type text not null default 'working' check (set_type in ('warmup', 'working', 'dropset', 'failure')),
  weight_kg numeric(6,2) not null default 0,
  reps integer not null default 0,
  rpe numeric(3,1),
  completed boolean not null default true,
  is_pr boolean not null default false
);

-- 11. PERSONAL RECORDS
create table if not exists public.personal_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  exercise_name text not null,
  weight_kg numeric(6,2) not null,
  reps integer not null default 1,
  estimated_1rm numeric(6,2) not null,
  achieved_at date not null,
  workout_id uuid references public.workouts (id) on delete set null,
  source text not null default 'workout' check (source in ('workout', 'manual')),
  notes text,
  created_at timestamptz not null default now()
);

-- 12. GOALS
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  goal_type text not null check (goal_type in ('weight', 'pr', 'workout_frequency', 'weekly_sets', 'exercise_weight')),
  exercise_id text,
  exercise_name text,
  start_value numeric(8,2) not null default 0,
  target_value numeric(8,2) not null,
  unit text not null,
  deadline date,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  completed_at date,
  created_at timestamptz not null default now()
);

-- 13. DAILY ACTIVITY & HYDRATION LOGS
create table if not exists public.daily_activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  logged_date date not null,
  steps integer not null default 0,
  active_minutes integer not null default 0,
  calories_burned integer not null default 0,
  calories_intake integer,
  water_ml integer not null default 0,
  notes text,
  updated_at timestamptz not null default now(),
  unique (user_id, logged_date)
);

-- 14. WORKOUT JOURNAL NOTES
create table if not exists public.workout_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  note_date date not null,
  title text not null,
  content text not null,
  tag text not null default 'Genel',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- INDEXES
create index if not exists idx_weight_logs_user_date on public.weight_logs (user_id, logged_date desc);
create index if not exists idx_measurements_user_date on public.body_measurements (user_id, logged_date desc);
create index if not exists idx_workouts_user_started on public.workouts (user_id, started_at desc);
create index if not exists idx_prs_user_exercise on public.personal_records (user_id, exercise_id, achieved_at desc);
create index if not exists idx_goals_user_status on public.goals (user_id, status);
create index if not exists idx_activity_user_date on public.daily_activity_logs (user_id, logged_date desc);

-- ENABLE ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.weight_logs enable row level security;
alter table public.body_measurements enable row level security;
alter table public.workout_programs enable row level security;
alter table public.program_days enable row level security;
alter table public.program_exercises enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.workout_sets enable row level security;
alter table public.personal_records enable row level security;
alter table public.goals enable row level security;
alter table public.daily_activity_logs enable row level security;
alter table public.workout_notes enable row level security;

-- RLS POLICIES
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users can view built-in and own exercises" on public.exercises for select using (user_id is null or auth.uid() = user_id);
create policy "Users can insert own exercises" on public.exercises for insert with check (auth.uid() = user_id);
create policy "Users can update own exercises" on public.exercises for update using (auth.uid() = user_id);
create policy "Users can delete own exercises" on public.exercises for delete using (auth.uid() = user_id);

create policy "Users manage own weight_logs" on public.weight_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own body_measurements" on public.body_measurements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own workout_programs" on public.workout_programs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own program_days" on public.program_days for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own program_exercises" on public.program_exercises for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own workouts" on public.workouts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own workout_exercises" on public.workout_exercises for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own workout_sets" on public.workout_sets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own personal_records" on public.personal_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own goals" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own daily_activity_logs" on public.daily_activity_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own workout_notes" on public.workout_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- AUTO-CREATE PROFILE ON SIGNUP
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
