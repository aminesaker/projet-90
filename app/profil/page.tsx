"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { useProfile } from "@/lib/hooks";
import { todayISO, humanDate } from "@/lib/date";
import { Card, Input, Btn, Spinner, Section } from "@/components/ui";
import type { WeightLog } from "@/lib/types";
import CoachSection from "@/components/CoachSection";

export default function ProfilPage() {
  const { userId, session } = useAuth();
  const { profile, reload } = useProfile();
  const [weights, setWeights] = useState<WeightLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [w, setW] = useState("");
  const [bf, setBf] = useState("");

  // champs profil
  const [name, setName] = useState("");
  const [height, setHeight] = useState("");
  const [goal, setGoal] = useState("");
  const [kcal, setKcal] = useState("");
  const [prot, setProt] = useState("");
  const [carb, setCarb] = useState("");
  const [fat, setFat] = useState("");
  const [saved, setSaved] = useState(false);

  const loadWeights = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from("p90_weight_logs")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false })
      .limit(30);
    setWeights((data as WeightLog[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    loadWeights();
  }, [loadWeights]);

  useEffect(() => {
    if (profile) {
      setName(profile.display_name ?? "");
      setHeight(profile.height_cm?.toString() ?? "");
      setGoal(profile.goal_weight?.toString() ?? "");
      setKcal(profile.target_kcal.toString());
      setProt(profile.target_protein.toString());
      setCarb(profile.target_carbs.toString());
      setFat(profile.target_fat.toString());
    }
  }, [profile]);

  async function addWeight() {
    if (!userId || !w) return;
    const row = {
      user_id: userId,
      date: todayISO(),
      weight: Number(w),
      body_fat: bf ? Number(bf) : null,
    };
    const { data } = await supabase.from("p90_weight_logs").insert(row).select().single();
    if (data) setWeights((x) => [data as WeightLog, ...x]);
    setW("");
    setBf("");
  }

  async function delWeight(id: string) {
    setWeights((x) => x.filter((i) => i.id !== id));
    await supabase.from("p90_weight_logs").delete().eq("id", id);
  }

  async function saveProfile() {
    if (!userId) return;
    await supabase
      .from("p90_profiles")
      .update({
        display_name: name.trim() || null,
        height_cm: height ? Number(height) : null,
        goal_weight: goal ? Number(goal) : null,
        target_kcal: Number(kcal) || 2500,
        target_protein: Number(prot) || 190,
        target_carbs: Number(carb) || 265,
        target_fat: Number(fat) || 70,
      })
      .eq("id", userId);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
    reload();
  }

  const latest = weights[0];
  const start = weights[weights.length - 1];

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <Section title="Poids & composition">
        <Card>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-3xl font-extrabold">
                {latest ? `${latest.weight} kg` : "—"}
              </div>
              {latest?.body_fat != null && (
                <div className="text-xs text-white/40">{latest.body_fat}% de masse grasse</div>
              )}
            </div>
            {profile?.goal_weight && latest && (
              <div className="text-right text-xs text-white/50">
                Objectif {profile.goal_weight} kg
                <div className="text-brand font-semibold">
                  {(latest.weight - profile.goal_weight).toFixed(1)} kg à perdre
                </div>
              </div>
            )}
          </div>
          {start && latest && start.id !== latest.id && (
            <div className="text-xs text-white/40 mt-2">
              Départ {start.weight} kg → {(latest.weight - start.weight).toFixed(1)} kg
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <Input placeholder="Poids kg" type="number" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} />
            <Input placeholder="% MG" type="number" inputMode="decimal" value={bf} onChange={(e) => setBf(e.target.value)} className="w-24" />
            <Btn onClick={addWeight}>+</Btn>
          </div>
        </Card>

        {weights.length > 0 && (
          <div className="space-y-1">
            {weights.map((wl) => (
              <div key={wl.id} className="flex items-center justify-between text-sm rounded-lg bg-panel px-3 py-2 border border-line">
                <span className="text-white/50 text-xs">{humanDate(wl.date)}</span>
                <span>
                  <span className="font-semibold">{wl.weight} kg</span>
                  {wl.body_fat != null && <span className="text-white/40 text-xs"> · {wl.body_fat}%</span>}
                </span>
                <button onClick={() => delWeight(wl.id)} className="text-white/25">×</button>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Objectifs nutritionnels (par jour)">
        <Card className="space-y-3">
          <div>
            <label className="text-xs text-white/60">Prénom affiché</label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ton prénom"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Taille (cm)" value={height} set={setHeight} />
            <Field label="Poids objectif (kg)" value={goal} set={setGoal} />
            <Field label="Calories (kcal)" value={kcal} set={setKcal} />
            <Field label="Protéines (g)" value={prot} set={setProt} />
            <Field label="Glucides (g)" value={carb} set={setCarb} />
            <Field label="Lipides (g)" value={fat} set={setFat} />
          </div>
          <Btn className="w-full" onClick={saveProfile}>
            {saved ? "✓ Enregistré" : "Enregistrer"}
          </Btn>
        </Card>
      </Section>

      <Section title="Entraînement">
        <Link href="/programme">
          <Card className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm">Mon programme</div>
              <div className="text-[11px] text-white/45">
                Créer et modifier mes séances et mes exercices
              </div>
            </div>
            <span className="text-brand text-sm">Ouvrir →</span>
          </Card>
        </Link>
      </Section>

      <CoachSection coachCode={profile?.coach_code ?? null} />

      <Section title="Compte">
        <Card className="space-y-3">
          <div className="text-sm text-white/50">{session?.user?.email}</div>
          <Btn variant="danger" className="w-full" onClick={() => supabase.auth.signOut()}>
            Se déconnecter
          </Btn>
        </Card>
      </Section>

      <p className="text-center text-[10px] text-white/20 pb-4">PROJET 90 · v1</p>
    </div>
  );
}

function Field({ label, value, set }: { label: string; value: string; set: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs text-white/60">{label}</label>
      <Input type="number" inputMode="decimal" value={value} onChange={(e) => set(e.target.value)} />
    </div>
  );
}
