"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { Card, Btn, Spinner, Section, Progress } from "@/components/ui";
import { todayISO, humanDate } from "@/lib/date";

type Athlete = {
  linkId: string;
  id: string;
  name: string;
  weight: number | null;
  weightDate: string | null;
  firstWeight: number | null;
  setsToday: number;
  setsWeek: number;
  kcalToday: number;
  proteinToday: number;
  targetKcal: number;
  targetProtein: number;
  lastSession: string | null;
};

export default function CoachPage() {
  const { userId } = useAuth();
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    const { data: links } = await supabase
      .from("p90_coach_links")
      .select("id,athlete_id")
      .eq("coach_id", userId)
      .eq("status", "accepted");

    if (!links?.length) {
      setAthletes([]);
      setLoading(false);
      return;
    }

    const ids = links.map((l: any) => l.athlete_id);
    const today = todayISO();
    const weekAgo = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);

    const [profiles, weights, sets, foods] = await Promise.all([
      supabase.from("p90_profiles").select("*").in("id", ids),
      supabase.from("p90_weight_logs").select("*").in("user_id", ids).order("date"),
      supabase.from("p90_workout_sets").select("user_id,date").in("user_id", ids).gte("date", weekAgo),
      supabase.from("p90_food_logs").select("user_id,kcal,protein").in("user_id", ids).eq("date", today),
    ]);

    const rows: Athlete[] = links.map((l: any) => {
      const p: any = (profiles.data ?? []).find((x: any) => x.id === l.athlete_id);
      const w = ((weights.data ?? []) as any[]).filter((x) => x.user_id === l.athlete_id);
      const s = ((sets.data ?? []) as any[]).filter((x) => x.user_id === l.athlete_id);
      const f = ((foods.data ?? []) as any[]).filter((x) => x.user_id === l.athlete_id);
      const dates = Array.from(new Set(s.map((x) => x.date))).sort();

      return {
        linkId: l.id,
        id: l.athlete_id,
        name: p?.display_name || "Athlète",
        weight: w.length ? Number(w[w.length - 1].weight) : null,
        weightDate: w.length ? w[w.length - 1].date : null,
        firstWeight: w.length ? Number(w[0].weight) : null,
        setsToday: s.filter((x) => x.date === today).length,
        setsWeek: s.length,
        kcalToday: f.reduce((a, x) => a + Number(x.kcal), 0),
        proteinToday: f.reduce((a, x) => a + Number(x.protein), 0),
        targetKcal: p?.target_kcal ?? 2500,
        targetProtein: p?.target_protein ?? 190,
        lastSession: dates.length ? dates[dates.length - 1] : null,
      };
    });

    setAthletes(rows);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  async function revoke(linkId: string, name: string) {
    if (!confirm(`Ne plus suivre ${name} ?`)) return;
    await supabase.from("p90_coach_links").delete().eq("id", linkId);
    load();
  }

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <Section title="Mes athlètes">
        {athletes.length === 0 ? (
          <Card className="text-center py-8 space-y-2">
            <div className="font-semibold">Personne ne te suit encore</div>
            <p className="text-sm text-white/50">
              Donne ton code coach (onglet Profil) à la personne que tu entraînes. C&apos;est
              elle qui le saisit depuis son profil pour t&apos;autoriser à voir ses données.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {athletes.map((a) => (
              <Card key={a.id} className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold truncate">{a.name}</div>
                    <div className="text-[11px] text-white/40">
                      {a.lastSession
                        ? `Dernière séance ${humanDate(a.lastSession)}`
                        : "Aucune séance cette semaine"}
                    </div>
                  </div>
                  <button
                    onClick={() => revoke(a.linkId, a.name)}
                    className="text-[11px] text-white/30 underline shrink-0"
                  >
                    retirer
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <Stat
                    label="Poids"
                    value={a.weight != null ? `${a.weight}` : "—"}
                    unit="kg"
                    sub={
                      a.weight != null && a.firstWeight != null && a.firstWeight !== a.weight
                        ? `${(a.weight - a.firstWeight).toFixed(1)} kg`
                        : undefined
                    }
                  />
                  <Stat label="Séries 7 j" value={String(a.setsWeek)} unit="" />
                  <Stat label="Aujourd'hui" value={String(a.setsToday)} unit="séries" />
                </div>

                <div className="space-y-2">
                  <Bar
                    label="Calories"
                    value={Math.round(a.kcalToday)}
                    max={a.targetKcal}
                    unit="kcal"
                    color="#22d3a6"
                  />
                  <Bar
                    label="Protéines"
                    value={Math.round(a.proteinToday)}
                    max={a.targetProtein}
                    unit="g"
                    color="#f97316"
                  />
                </div>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <p className="text-center text-[10px] text-white/25 pb-4">
        Tu vois ces données parce que chaque athlète t&apos;y a autorisé. Lecture seule.
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
  sub,
}: {
  label: string;
  value: string;
  unit: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl bg-panel2 border border-line py-2">
      <div className="text-[10px] text-white/45">{label}</div>
      <div className="font-bold">
        {value}
        {unit && <span className="text-[10px] text-white/40 font-normal"> {unit}</span>}
      </div>
      {sub && <div className="text-[10px] text-brand">{sub}</div>}
    </div>
  );
}

function Bar({
  label,
  value,
  max,
  unit,
  color,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
  color: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-[11px] text-white/50 mb-1">
        <span>{label}</span>
        <span>
          {value} / {max} {unit}
        </span>
      </div>
      <Progress value={value} max={max} color={color} />
    </div>
  );
}
