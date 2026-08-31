"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { PROGRAM, type WorkoutDay, type Exercise } from "@/lib/program";
import { todayISO, addDays, humanDate, weekdayOf } from "@/lib/date";
import { Card, Progress, Spinner } from "@/components/ui";
import RestTimer from "@/components/RestTimer";

type DoneMap = Record<string, boolean>; // key = `${exercise_id}:${set_index}`

export default function SeancePage() {
  const { userId } = useAuth();
  const [date, setDate] = useState(todayISO());

  // Jour du programme suggéré selon le jour de la semaine
  const suggested = useMemo(
    () => PROGRAM.find((d) => d.weekday === weekdayOf(date)),
    [date]
  );
  const [dayId, setDayId] = useState<string>(suggested?.id ?? PROGRAM[0].id);

  useEffect(() => {
    setDayId(suggested?.id ?? PROGRAM[0].id);
  }, [suggested]);

  const day = PROGRAM.find((d) => d.id === dayId)!;

  const [done, setDone] = useState<DoneMap>({});
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState<{ seconds: number; label: string } | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from("p90_workout_sets")
      .select("exercise_id,set_index,done")
      .eq("user_id", userId)
      .eq("date", date)
      .eq("day_id", dayId);
    const map: DoneMap = {};
    (data ?? []).forEach((r: any) => {
      if (r.done) map[`${r.exercise_id}:${r.set_index}`] = true;
    });
    setDone(map);
    setLoading(false);
  }, [userId, date, dayId]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggle(ex: Exercise, setIndex: number) {
    if (!userId) return;
    const key = `${ex.id}:${setIndex}`;
    const now = !done[key];
    setDone((d) => ({ ...d, [key]: now }));
    if (now) {
      if (ex.rest > 0) setTimer({ seconds: ex.rest, label: ex.name });
      await supabase.from("p90_workout_sets").upsert(
        {
          user_id: userId,
          date,
          day_id: dayId,
          exercise_id: ex.id,
          exercise_name: ex.name,
          set_index: setIndex,
          done: true,
        },
        { onConflict: "user_id,date,exercise_id,set_index" }
      );
    } else {
      await supabase
        .from("p90_workout_sets")
        .delete()
        .eq("user_id", userId)
        .eq("date", date)
        .eq("exercise_id", ex.id)
        .eq("set_index", setIndex);
    }
  }

  const totalSets = day.exercises.reduce((s, e) => s + e.sets, 0);
  const doneSets = Object.values(done).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Date */}
      <div className="flex items-center justify-between">
        <button onClick={() => setDate(addDays(date, -1))} className="px-3 py-1 text-white/60 text-xl">‹</button>
        <div className="text-center">
          <div className="font-semibold">{humanDate(date)}</div>
          {date !== todayISO() && (
            <button onClick={() => setDate(todayISO())} className="text-xs text-brand underline">
              aujourd'hui
            </button>
          )}
        </div>
        <button onClick={() => setDate(addDays(date, 1))} className="px-3 py-1 text-white/60 text-xl">›</button>
      </div>

      {/* Choix du jour d'entraînement */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {PROGRAM.map((d) => (
          <button
            key={d.id}
            onClick={() => setDayId(d.id)}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm border ${
              d.id === dayId ? "bg-brand text-ink border-brand font-semibold" : "bg-panel2 border-line text-white/60"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* En-tête séance */}
      <Card>
        <div className="text-xs text-brand uppercase tracking-wide">{day.focus}</div>
        <div className="text-lg font-bold">{day.title}</div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1">
            <Progress value={doneSets} max={totalSets} color="#22d3a6" />
          </div>
          <div className="text-sm font-semibold text-white/70">
            {doneSets}/{totalSets} séries
          </div>
        </div>
      </Card>

      {/* Exercices */}
      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-3">
          {day.exercises.map((ex) => {
            const exDone = Array.from({ length: ex.sets }).filter(
              (_, i) => done[`${ex.id}:${i + 1}`]
            ).length;
            const complete = exDone === ex.sets;
            return (
              <div
                key={ex.id}
                className={`rounded-2xl border p-4 ${
                  complete ? "bg-brand/10 border-brand/40" : "bg-panel border-line"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-2">
                    <div className="font-semibold">{ex.name}</div>
                    <div className="text-xs text-white/50 mt-0.5">
                      {ex.sets} × {ex.reps} · repos {ex.rest > 0 ? `${ex.rest}s` : "—"}
                    </div>
                    {ex.note && <div className="text-xs text-brand2 mt-1">↳ {ex.note}</div>}
                  </div>
                  {ex.rest > 0 && (
                    <button
                      onClick={() => setTimer({ seconds: ex.rest, label: ex.name })}
                      className="text-xs rounded-lg bg-panel2 border border-line px-2 py-1 text-white/70"
                    >
                      ⏱ repos
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  {Array.from({ length: ex.sets }).map((_, i) => {
                    const idx = i + 1;
                    const isDone = !!done[`${ex.id}:${idx}`];
                    return (
                      <button
                        key={idx}
                        onClick={() => toggle(ex, idx)}
                        className={`h-11 w-11 rounded-xl border text-sm font-semibold transition active:scale-90 ${
                          isDone
                            ? "bg-brand text-ink border-brand pop"
                            : "bg-panel2 border-line text-white/50"
                        }`}
                      >
                        {isDone ? "✓" : idx}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {timer && (
        <RestTimer
          seconds={timer.seconds}
          label={timer.label}
          onClose={() => setTimer(null)}
        />
      )}
    </div>
  );
}
