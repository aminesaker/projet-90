"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { useProfile } from "@/lib/hooks";
import { todayISO, humanDate, weekdayOf } from "@/lib/date";
import { fetchProgram } from "@/lib/programs";
import { Card, Progress, Spinner } from "@/components/ui";
import type { WeightLog, ProgramDay } from "@/lib/types";

export default function Dashboard() {
  const { userId } = useAuth();
  const { profile } = useProfile();
  const today = todayISO();

  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({ kcal: 0, p: 0, c: 0, f: 0 });
  const [weight, setWeight] = useState<WeightLog | null>(null);
  const [doneSets, setDoneSets] = useState(0);
  const [program, setProgram] = useState<ProgramDay[]>([]);

  const activeProgramId = profile?.active_program_id ?? null;

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!activeProgramId) {
        setProgram([]);
        return;
      }
      const days = await fetchProgram(activeProgramId);
      if (!cancelled) setProgram(days);
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [activeProgramId]);

  const suggested = useMemo(
    () => program.find((d) => d.weekday === weekdayOf(today)),
    [program, today]
  );
  const totalSets = suggested
    ? (suggested.exercises ?? []).reduce((s, e) => s + e.sets, 0)
    : 0;

  const load = useCallback(async () => {
    if (!userId) return;
    const [foods, wts, sets] = await Promise.all([
      supabase.from("p90_food_logs").select("kcal,protein,carbs,fat").eq("user_id", userId).eq("date", today),
      supabase.from("p90_weight_logs").select("*").eq("user_id", userId).order("date", { ascending: false }).limit(1),
      suggested
        ? supabase.from("p90_workout_sets").select("id").eq("user_id", userId).eq("date", today).eq("day_id", suggested.id).eq("done", true)
        : Promise.resolve({ data: [] as any[] }),
    ]);
    const t = (foods.data ?? []).reduce(
      (a: any, l: any) => ({
        kcal: a.kcal + Number(l.kcal),
        p: a.p + Number(l.protein),
        c: a.c + Number(l.carbs),
        f: a.f + Number(l.fat),
      }),
      { kcal: 0, p: 0, c: 0, f: 0 }
    );
    setTotals(t);
    setWeight(((wts.data ?? [])[0] as WeightLog) ?? null);
    setDoneSets((sets.data ?? []).length);
    setLoading(false);
  }, [userId, today, suggested]);

  useEffect(() => {
    load();
  }, [load]);

  const tgt = profile ?? { target_kcal: 2500, target_protein: 190, target_carbs: 265, target_fat: 70 };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5">
      <div>
        <div className="text-white/40 text-sm capitalize">{humanDate(today)}</div>
        <h1 className="text-2xl font-extrabold">
          Salut{profile?.display_name ? ` ${profile.display_name}` : ""} 👊
        </h1>
      </div>

      {/* Poids */}
      <Link href="/profil">
        <Card className="flex items-center justify-between">
          <div>
            <div className="text-xs text-white/40">Poids actuel</div>
            <div className="text-2xl font-extrabold">
              {weight ? `${weight.weight} kg` : "—"}
              {weight?.body_fat != null && (
                <span className="text-sm text-white/40 font-normal"> · {weight.body_fat}% MG</span>
              )}
            </div>
          </div>
          {profile?.goal_weight && weight && (
            <div className="text-right">
              <div className="text-xs text-white/40">Objectif {profile.goal_weight} kg</div>
              <div className="text-brand font-semibold">
                {(weight.weight - profile.goal_weight).toFixed(1)} kg
              </div>
            </div>
          )}
        </Card>
      </Link>

      {/* Nutrition */}
      <Link href="/nutrition">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Nutrition du jour</h2>
            <span className="text-brand text-sm">Ouvrir →</span>
          </div>
          <div className="flex items-end justify-between mb-2">
            <div className="text-2xl font-extrabold">
              {Math.round(totals.kcal)}
              <span className="text-sm text-white/40 font-normal"> / {tgt.target_kcal} kcal</span>
            </div>
          </div>
          <Progress value={totals.kcal} max={tgt.target_kcal} color="#22d3a6" />
          <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs">
            <Mini label="Prot" v={totals.p} m={tgt.target_protein} color="#f97316" />
            <Mini label="Gluc" v={totals.c} m={tgt.target_carbs} color="#38bdf8" />
            <Mini label="Lip" v={totals.f} m={tgt.target_fat} color="#facc15" />
          </div>
        </Card>
      </Link>

      {/* Séance */}
      <Link href="/seance">
        <Card>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold">Séance du jour</h2>
            <span className="text-brand text-sm">Ouvrir →</span>
          </div>
          {suggested ? (
            <>
              <div className="text-sm text-white/60">{suggested.title}</div>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1">
                  <Progress value={doneSets} max={totalSets} color="#22d3a6" />
                </div>
                <div className="text-sm font-semibold text-white/70">
                  {doneSets}/{totalSets}
                </div>
              </div>
            </>
          ) : (
            <div className="text-sm text-white/50">
              Jour de repos 🧘 — récupération / mobilité (tu peux quand même ouvrir une séance)
            </div>
          )}
        </Card>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/courses">
          <Card className="text-center py-5">
            <div className="text-2xl">🛒</div>
            <div className="text-sm font-semibold mt-1">Courses</div>
          </Card>
        </Link>
        <Link href="/budget">
          <Card className="text-center py-5">
            <div className="text-2xl">💶</div>
            <div className="text-sm font-semibold mt-1">Budget</div>
          </Card>
        </Link>
      </div>
    </div>
  );
}

function Mini({ label, v, m, color }: { label: string; v: number; m: number; color: string }) {
  return (
    <div>
      <div className="font-semibold" style={{ color }}>
        {Math.round(v)}<span className="text-white/30 font-normal">/{m}</span>
      </div>
      <div className="text-white/40 text-[10px]">{label}</div>
    </div>
  );
}
