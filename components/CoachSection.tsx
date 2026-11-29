"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";
import { Card, Btn, Input, Section } from "./ui";

type MyCoach = { linkId: string; coachId: string; name: string };

export default function CoachSection({ coachCode }: { coachCode: string | null }) {
  const { userId } = useAuth();
  const [coaches, setCoaches] = useState<MyCoach[]>([]);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const { data: links } = await supabase
      .from("p90_coach_links")
      .select("id,coach_id")
      .eq("athlete_id", userId)
      .eq("status", "accepted");
    if (!links?.length) {
      setCoaches([]);
      return;
    }
    const { data: profiles } = await supabase
      .from("p90_profiles")
      .select("id,display_name")
      .in(
        "id",
        links.map((l: any) => l.coach_id)
      );
    setCoaches(
      links.map((l: any) => ({
        linkId: l.id,
        coachId: l.coach_id,
        name:
          (profiles ?? []).find((p: any) => p.id === l.coach_id)?.display_name || "Coach",
      }))
    );
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  async function addCoach() {
    if (!userId || !code.trim() || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const { data, error } = await supabase.rpc("p90_find_coach", { code: code.trim() });
      if (error) throw error;
      const found = Array.isArray(data) ? data[0] : data;
      if (!found?.coach_id) {
        setMsg("Code introuvable.");
        return;
      }
      const { error: insErr } = await supabase.from("p90_coach_links").insert({
        coach_id: found.coach_id,
        athlete_id: userId,
        status: "accepted",
      });
      if (insErr) {
        setMsg(
          insErr.code === "23505" ? "Ce coach te suit déjà." : "Impossible d'ajouter ce coach."
        );
        return;
      }
      setCode("");
      setMsg("Coach ajouté.");
      load();
    } catch {
      setMsg("Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(linkId: string, name: string) {
    if (!confirm(`Retirer l'accès de ${name} à tes données ?`)) return;
    await supabase.from("p90_coach_links").delete().eq("id", linkId);
    load();
  }

  async function copyCode() {
    if (!coachCode) return;
    try {
      await navigator.clipboard.writeText(coachCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* copie indisponible : le code reste lisible à l'écran */
    }
  }

  return (
    <Section title="Coaching">
      <Card className="space-y-4">
        <div>
          <div className="text-xs text-white/60 mb-1">Mon code coach</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 rounded-xl bg-panel2 border border-line px-3 py-2.5 font-mono text-lg tracking-widest">
              {coachCode ?? "—"}
            </div>
            <Btn variant="ghost" onClick={copyCode}>
              {copied ? "✓" : "Copier"}
            </Btn>
          </div>
          <p className="text-[11px] text-white/40 mt-1.5">
            Donne ce code à quelqu&apos;un pour pouvoir suivre ses données. Il devra le saisir
            lui-même depuis son profil.
          </p>
        </div>

        <div className="border-t border-line pt-4">
          <div className="text-xs text-white/60 mb-1">Autoriser un coach</div>
          <div className="flex gap-2">
            <Input
              placeholder="Code à 6 caractères"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="font-mono tracking-widest"
            />
            <Btn onClick={addCoach} disabled={busy || code.trim().length < 4}>
              Ajouter
            </Btn>
          </div>
          {msg && <p className="text-xs text-brand mt-2">{msg}</p>}
          <p className="text-[11px] text-white/40 mt-1.5">
            Il pourra lire tes séances, ton poids et ta nutrition. Jamais les modifier.
          </p>
        </div>

        {coaches.length > 0 && (
          <div className="border-t border-line pt-4 space-y-2">
            <div className="text-xs text-white/60">Qui voit mes données</div>
            {coaches.map((c) => (
              <div
                key={c.linkId}
                className="flex items-center justify-between rounded-xl bg-panel2 border border-line px-3 py-2"
              >
                <span className="text-sm">{c.name}</span>
                <button
                  onClick={() => revoke(c.linkId, c.name)}
                  className="text-[11px] text-danger underline"
                >
                  retirer
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </Section>
  );
}
