// Configuration Supabase.
// L'URL et la clé "publishable"/anon sont PUBLIQUES par conception (protégées par RLS),
// elles peuvent donc figurer dans le code. Les variables d'environnement, si présentes,
// ont la priorité.
//
// PROJET 90 est hébergé dans le projet Supabase "nour-coran", dans des tables
// préfixées "p90_" et isolées par RLS (aucune interaction avec les autres tables).

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://lumiiwzdxlgupyftpiuq.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1bWlpd3pkeGxndXB5ZnRwaXVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1MTY4NzUsImV4cCI6MjA5OTA5Mjg3NX0.IgFY-1LQ8-XeR1C4WzpHOc_pdYLFqV6HavTb5vYf3mY";

export const IS_CONFIGURED =
  SUPABASE_URL.startsWith("http") && SUPABASE_ANON_KEY.length > 20;

// Préfixe des tables (isolation dans un projet partagé)
export const P = "p90_";
