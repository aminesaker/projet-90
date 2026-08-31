"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { useProfile } from "@/lib/hooks";
import { todayISO, addDays, humanDate } from "@/lib/date";
import { Card, Progress, Btn, Spinner } from "@/components/ui";
import FoodPicker, { MEALS } from "@/components/FoodPicker";
import type { FoodLog } from "@/lib/types";

export default function NutritionPage() {
  const { userId } = useAuth();
  const { profile } = useProfile();
  const [date, setDate] = useState(todayISO());
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [picker, setPicker] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from("p90_food_logs")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .order("created_at", { ascending: true });
    setLogs((data as FoodLog[]) ?? []);
    setLoading(false);
  }, [userId, date]);

  useEffect(() => {
    load();
  }, [load]);

  const totals = logs.reduce(
    (acc, l) => ({
      kcal: acc.kcal + Number(l.kcal),
      p: acc.p + Number(l.protein),
      c: acc.c + Number(l.carbs),
      f: acc.f + Number(l.fat),
    }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );

  async function addFood(item: any) {
    if (!userId) return;
    setPicker(null);
    const row = {
      user_id: userId,
      date,
      meal: item.meal,
      food_id: item.food?.id ?? null,
      name: item.name,
      grams: item.grams,
      kcal: item.kcal,
      protein: item.p,
      carbs: item.c,
      fat: item.f,
    };
    const { data } = await supabase.from("p90_food_logs").insert(row).select().single();
    if (data) setLogs((l) => [...l, data as FoodLog]);
  }

  async function del(id: string) {
    setLogs((l) => l.filter((x) => x.id !== id));
    await supabase.from("p90_food_logs").delete().eq("id", id);
  }

  const t = profile ?? { target_kcal: 2500, target_protein: 190, target_carbs: 265, target_fat: 70 };

  return (
    <div className="space-y-5">
      {/* Sélecteur de date */}
      <div className="flex items-center justify-between">
        <button onClick={() => setDate(addDays(date, -1))} className="px-3 py-1 text-white/60 text-xl">‹</button>
        <div className="text-center">
          <div className="font-semibold">{humanDate(date)}</div>
          {date !== todayISO() && (
            <button onClick={() => setDate(todayISO())} className="text-xs text-brand underline">
              revenir à aujourd'hui
            </button>
          )}
        </div>
        <button
          onClick={() => setDate(addDays(date, 1))}
          disabled={date >= todayISO()}
          className="px-3 py-1 text-white/60 text-xl disabled:opacity-30"
        >
          ›
        </button>
      </div>

      {/* Résumé macros */}
      <Card>
        <div className="flex items-end justify-between mb-3">
          <div>
            <div className="text-3xl font-extrabold">{Math.round(totals.kcal)}</div>
            <div className="text-xs text-white/40">/ {t.target_kcal} kcal</div>
          </div>
          <div className="text-right text-xs text-white/50">
            reste{" "}
            <span className={totals.kcal > t.target_kcal ? "text-danger" : "text-brand"}>
              {Math.max(0, t.target_kcal - Math.round(totals.kcal))} kcal
            </span>
          </div>
        </div>
        <Progress value={totals.kcal} max={t.target_kcal} color="#22d3a6" />
        <div className="grid grid-cols-3 gap-3 mt-4">
          <MacroBar label="Protéines" value={totals.p} max={t.target_protein} color="#f97316" />
          <MacroBar label="Glucides" value={totals.c} max={t.target_carbs} color="#38bdf8" />
          <MacroBar label="Lipides" value={totals.f} max={t.target_fat} color="#facc15" />
        </div>
      </Card>

      {/* Repas */}
      {loading ? (
        <Spinner />
      ) : (
        MEALS.map((meal) => {
          const items = logs.filter((l) => l.meal === meal);
          const mk = items.reduce((s, l) => s + Number(l.kcal), 0);
          return (
            <div key={meal} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white/70">
                  {meal} <span className="text-white/30">· {Math.round(mk)} kcal</span>
                </h3>
                <button onClick={() => setPicker(meal)} className="text-brand text-sm">
                  + Ajouter
                </button>
              </div>
              {items.map((l) => (
                <div
                  key={l.id}
                  className="rounded-xl bg-panel border border-line px-3 py-2 flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm">
                      {l.name}
                      {l.food_id && <span className="text-white/40"> · {l.grams} g</span>}
                    </div>
                    <div className="text-xs text-white/40">
                      {Math.round(Number(l.kcal))} kcal · P {l.protein} · G {l.carbs} · L {l.fat}
                    </div>
                  </div>
                  <button onClick={() => del(l.id)} className="text-white/30 text-lg px-2">
                    ×
                  </button>
                </div>
              ))}
              {items.length === 0 && (
                <p className="text-xs text-white/25 pl-1">Rien pour l'instant</p>
              )}
            </div>
          );
        })
      )}

      {picker && (
        <FoodPicker defaultMeal={picker} onAdd={addFood} onClose={() => setPicker(null)} />
      )}
    </div>
  );
}

function MacroBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-[11px] text-white/50">{label}</span>
      </div>
      <div className="text-sm font-semibold" style={{ color }}>
        {Math.round(value)}
        <span className="text-white/30 text-xs font-normal"> / {max} g</span>
      </div>
      <div className="mt-1">
        <Progress value={value} max={max} color={color} />
      </div>
    </div>
  );
}
