"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useProfile } from "@/lib/hooks";
import { Card, Btn, Input, Spinner, Section } from "@/components/ui";
import type { Program, ProgramDay, ProgramExercise } from "@/lib/types";
import {
  WEEKDAYS_FR,
  fetchProgram,
  fetchUserPrograms,
  fetchTemplates,
  createProgram,
  copyProgram,
  setActiveProgram,
  deleteProgram,
  addDay,
  updateDay,
  deleteDay,
  addExercise,
  updateExercise,
  deleteExercise,
} from "@/lib/programs";

export default function ProgrammePage() {
  const { userId } = useAuth();
  const { profile, reload: reloadProfile } = useProfile();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [templates, setTemplates] = useState<Program[]>([]);
  const [days, setDays] = useState<ProgramDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [newName, setNewName] = useState("");

  const activeId = profile?.active_program_id ?? null;

  const loadAll = useCallback(async () => {
    if (!userId) return;
    const [mine, tpl] = await Promise.all([fetchUserPrograms(userId), fetchTemplates()]);
    setPrograms(mine);
    setTemplates(tpl);
    setLoading(false);
  }, [userId]);

  const loadDays = useCallback(async () => {
    if (!activeId) {
      setDays([]);
      return;
    }
    setDays(await fetchProgram(activeId));
  }, [activeId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);
  useEffect(() => {
    loadDays();
  }, [loadDays]);

  async function onCreate() {
    if (!userId || !newName.trim() || busy) return;
    setBusy(true);
    await createProgram(userId, newName.trim());
    setNewName("");
    await reloadProfile();
    await loadAll();
    setBusy(false);
  }

  async function onCopy(id: string) {
    if (!userId || busy) return;
    setBusy(true);
    await copyProgram(userId, id);
    await reloadProfile();
    await loadAll();
    setBusy(false);
  }

  async function onActivate(id: string) {
    if (!userId) return;
    await setActiveProgram(userId, id);
    await reloadProfile();
  }

  async function onDeleteProgram(id: string) {
    if (!confirm("Supprimer ce programme et toutes ses séances ?")) return;
    await deleteProgram(id);
    await reloadProfile();
    await loadAll();
  }

  async function onAddDay() {
    if (!activeId) return;
    const used = days.map((d) => d.weekday);
    const free = [1, 2, 3, 4, 5, 6, 0].find((w) => !used.includes(w)) ?? 1;
    await addDay(activeId, free, "Nouvelle séance", days.length);
    loadDays();
  }

  if (loading) return <Spinner />;

  const active = programs.find((p) => p.id === activeId);

  return (
    <div className="space-y-6">
      <Section title="Mes programmes">
        <div className="space-y-2">
          {programs.map((p) => (
            <div
              key={p.id}
              className={`rounded-xl border p-3 flex items-center gap-3 ${
                p.id === activeId ? "bg-brand/10 border-brand/40" : "bg-panel border-line"
              }`}
            >
              <button onClick={() => onActivate(p.id)} className="flex-1 text-left">
                <div className="font-semibold text-sm">{p.name}</div>
                {p.id === activeId && (
                  <div className="text-[11px] text-brand">Programme actif</div>
                )}
              </button>
              <button
                onClick={() => onDeleteProgram(p.id)}
                className="text-white/25 px-2 text-lg"
                aria-label="Supprimer"
              >
                ×
              </button>
            </div>
          ))}
          {programs.length === 0 && (
            <p className="text-sm text-white/40">
              Aucun programme. Crée le tien ou pars d&apos;un modèle.
            </p>
          )}
        </div>

        <Card className="space-y-2">
          <label className="text-xs text-white/60">Nouveau programme</label>
          <div className="flex gap-2">
            <Input
              placeholder="Ex. Prise de masse hiver"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <Btn onClick={onCreate} disabled={busy || !newName.trim()}>
              Créer
            </Btn>
          </div>
        </Card>
      </Section>

      {templates.length > 0 && (
        <Section title="Partir d'un modèle">
          <div className="space-y-2">
            {templates.map((t) => (
              <div
                key={t.id}
                className="rounded-xl bg-panel border border-line p-3 flex items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{t.name}</div>
                  {t.description && (
                    <div className="text-[11px] text-white/45">{t.description}</div>
                  )}
                </div>
                <Btn variant="ghost" onClick={() => onCopy(t.id)} disabled={busy}>
                  Copier
                </Btn>
              </div>
            ))}
          </div>
        </Section>
      )}

      {active && (
        <Section
          title={`Séances · ${active.name}`}
          right={
            <button onClick={onAddDay} className="text-xs text-brand underline">
              + séance
            </button>
          }
        >
          {days.length === 0 && (
            <p className="text-sm text-white/40">
              Aucune séance. Ajoute ta première séance de la semaine.
            </p>
          )}
          <div className="space-y-3">
            {days.map((d) => (
              <DayEditor key={d.id} day={d} onChange={loadDays} />
            ))}
          </div>
        </Section>
      )}

      <div className="pb-4" />
    </div>
  );
}

function DayEditor({ day, onChange }: { day: ProgramDay; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(day.title);
  const [weekday, setWeekday] = useState(day.weekday);

  useEffect(() => {
    setTitle(day.title);
    setWeekday(day.weekday);
  }, [day.id, day.title, day.weekday]);

  async function saveHeader() {
    await updateDay(day.id, { title, weekday, label: WEEKDAYS_FR[weekday] });
    onChange();
  }

  return (
    <div className="rounded-2xl bg-panel border border-line overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-4 flex items-center gap-3 text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="text-xs text-brand uppercase tracking-wide">
            {WEEKDAYS_FR[day.weekday]}
          </div>
          <div className="font-semibold truncate">{day.title}</div>
          <div className="text-[11px] text-white/40">
            {day.exercises?.length ?? 0} exercice
            {(day.exercises?.length ?? 0) > 1 ? "s" : ""}
          </div>
        </div>
        <span className="text-white/30">{open ? "▴" : "▾"}</span>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-line pt-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-white/60">Jour</label>
              <select
                value={weekday}
                onChange={(e) => setWeekday(Number(e.target.value))}
                onBlur={saveHeader}
                className="w-full rounded-xl bg-panel2 border border-line px-3 py-2.5 text-white outline-none focus:border-brand"
              >
                {[1, 2, 3, 4, 5, 6, 0].map((w) => (
                  <option key={w} value={w}>
                    {WEEKDAYS_FR[w]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/60">Nom de la séance</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={saveHeader} />
            </div>
          </div>

          <div className="space-y-2">
            {(day.exercises ?? []).map((ex) => (
              <ExerciseRow key={ex.id} ex={ex} onChange={onChange} />
            ))}
          </div>

          <div className="flex gap-2">
            <Btn
              variant="ghost"
              className="flex-1"
              onClick={async () => {
                await addExercise(day.id, day.exercises?.length ?? 0);
                onChange();
              }}
            >
              + Exercice
            </Btn>
            <Btn
              variant="danger"
              onClick={async () => {
                if (!confirm("Supprimer cette séance ?")) return;
                await deleteDay(day.id);
                onChange();
              }}
            >
              Supprimer la séance
            </Btn>
          </div>
        </div>
      )}
    </div>
  );
}

function ExerciseRow({ ex, onChange }: { ex: ProgramExercise; onChange: () => void }) {
  const [name, setName] = useState(ex.name);
  const [sets, setSets] = useState(String(ex.sets));
  const [reps, setReps] = useState(ex.reps);
  const [rest, setRest] = useState(String(ex.rest));

  useEffect(() => {
    setName(ex.name);
    setSets(String(ex.sets));
    setReps(ex.reps);
    setRest(String(ex.rest));
  }, [ex.id, ex.name, ex.sets, ex.reps, ex.rest]);

  async function save() {
    await updateExercise(ex.id, {
      name: name.trim() || "Exercice",
      sets: Math.max(1, Number(sets) || 1),
      reps: reps.trim() || "10",
      rest: Math.max(0, Number(rest) || 0),
    });
    onChange();
  }

  return (
    <div className="rounded-xl bg-panel2 border border-line p-3 space-y-2">
      <div className="flex gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} onBlur={save} />
        <button
          onClick={async () => {
            await deleteExercise(ex.id);
            onChange();
          }}
          className="text-white/25 px-2 text-lg shrink-0"
          aria-label="Supprimer l'exercice"
        >
          ×
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-[10px] text-white/45">Séries</label>
          <Input type="number" inputMode="numeric" value={sets} onChange={(e) => setSets(e.target.value)} onBlur={save} />
        </div>
        <div>
          <label className="text-[10px] text-white/45">Reps</label>
          <Input value={reps} onChange={(e) => setReps(e.target.value)} onBlur={save} />
        </div>
        <div>
          <label className="text-[10px] text-white/45">Repos (s)</label>
          <Input type="number" inputMode="numeric" value={rest} onChange={(e) => setRest(e.target.value)} onBlur={save} />
        </div>
      </div>
    </div>
  );
}
