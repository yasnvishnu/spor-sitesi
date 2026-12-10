export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return false;
  if (url.includes("your-project-id") || key.includes("your-supabase")) {
    return false;
  }
  return url.startsWith("http://") || url.startsWith("https://");
}
