"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";
import Login from "./Login";
import Nav from "./Nav";
import CoachBadge from "./CoachBadge";
import { Spinner } from "./ui";
import { IS_CONFIGURED } from "@/lib/config";

const configured = IS_CONFIGURED;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();

  if (!configured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 text-center">
        <div className="max-w-sm space-y-2">
          <div className="text-2xl font-bold text-brand">PROJET 90</div>
          <p className="text-white/60 text-sm">
            Configuration Supabase manquante. Ajoute les variables
            NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.
          </p>
        </div>
      </div>
    );
  }

  if (loading) return <Spinner />;
  if (!session) return <Login />;

  return (
    <div className="min-h-screen max-w-md mx-auto">
      <header className="sticky top-0 z-30 bg-ink/90 backdrop-blur border-b border-line">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/" className="text-lg font-extrabold tracking-tight">
            <span className="text-brand">PROJET</span> 90
          </Link>
          <div className="flex items-center gap-2">
            <CoachBadge />
            <Link
              href="/profil"
              className="h-9 w-9 rounded-full bg-panel2 border border-line flex items-center justify-center text-white/70"
              aria-label="Profil"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      <main className="px-4 pt-4 pb-28">{children}</main>

      <Nav />
    </div>
  );
}
