"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

/** Raccourci vers l'espace coach, affiché seulement si au moins un athlète a donné son accord. */
export default function CoachBadge() {
  const { userId } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!userId) return;
      const { count: n } = await supabase
        .from("p90_coach_links")
        .select("id", { count: "exact", head: true })
        .eq("coach_id", userId)
        .eq("status", "accepted");
      if (!cancelled) setCount(n ?? 0);
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (count === 0) return null;

  return (
    <Link
      href="/coach"
      className="h-9 px-2.5 rounded-full bg-panel2 border border-line flex items-center gap-1.5 text-white/70"
      aria-label="Espace coach"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="9" cy="8" r="3.2" />
        <path d="M2.5 20c0-3.3 3-5 6.5-5s6.5 1.7 6.5 5" />
        <path d="M17 11h4M19 9v4" strokeLinecap="round" />
      </svg>
      <span className="text-xs font-semibold">{count}</span>
    </Link>
  );
}
