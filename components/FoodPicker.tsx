"use client";

import { useMemo, useState } from "react";
import { FOODS, searchFoods, macrosFor, type Food } from "@/lib/foods";
import { Btn, Input } from "./ui";

const MEALS = ["Petit-déj", "Déjeuner", "Dîner", "Collation"];

export default function FoodPicker({
  defaultMeal,
  onAdd,
  onClose,
}: {
  defaultMeal: string;
  onAdd: (item: {
    food: Food | null;
    name: string;
    grams: number;
    meal: string;
    kcal: number;
    p: number;
    c: number;
    f: number;
  }) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Food | null>(null);
  const [grams, setGrams] = useState(100);
  const [meal, setMeal] = useState(defaultMeal);
  // aliment personnalisé (non présent dans la base)
  const [custom, setCustom] = useState(false);
  const [cName, setCName] = useState("");
  const [cKcal, setCKcal] = useState(0);
  const [cP, setCP] = useState(0);
  const [cC, setCC] = useState(0);
  const [cF, setCF] = useState(0);

  const results = useMemo(() => searchFoods(q).slice(0, 40), [q]);
  const preview = selected ? macrosFor(selected, grams) : null;

  function pick(f: Food) {
    setSelected(f);
    setGrams(f.portion ? f.portion.grams : 100);
    setCustom(false);
  }

  function confirm() {
    if (custom) {
      onAdd({
        food: null,
        name: cName || "Aliment",
        grams: 1,
        meal,
        kcal: Math.round(cKcal),
        p: cP,
        c: cC,
        f: cF,
      });
    } else if (selected && preview) {
      onAdd({
        food: selected,
        name: selected.name,
        grams,
        meal,
        kcal: preview.kcal,
        p: preview.p,
        c: preview.c,
        f: preview.f,
      });
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-ink/95 flex flex-col max-w-md mx-auto">
      <div className="flex items-center justify-between p-4 border-b border-line">
        <h3 className="font-semibold">Ajouter un aliment</h3>
        <button onClick={onClose} className="text-white/50 text-2xl leading-none">
          ×
        </button>
      </div>

      {!selected && !custom && (
        <>
          <div className="p-4 space-y-3">
            <Input
              autoFocus
              placeholder="Rechercher (ex : banane, lentilles...)"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button
              onClick={() => setCustom(true)}
              className="text-sm text-brand2 underline"
            >
              + Créer un aliment perso
            </button>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-1">
            {results.map((f) => (
              <button
                key={f.id}
                onClick={() => pick(f)}
                className="w-full text-left rounded-xl bg-panel border border-line px-3 py-2.5 flex items-center justify-between active:scale-[0.99]"
              >
                <div>
                  <div className="text-sm">{f.name}</div>
                  <div className="text-xs text-white/40">
                    {f.kcal} kcal · P {f.p} · G {f.c} · L {f.f} /100{f.unit}
                  </div>
                </div>
                <span className="text-brand text-lg">+</span>
              </button>
            ))}
            {results.length === 0 && (
              <p className="text-center text-white/40 text-sm py-8">
                Aucun résultat. Crée un aliment perso.
              </p>
            )}
          </div>
        </>
      )}

      {selected && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <div className="text-lg font-semibold">{selected.name}</div>
            <button
              onClick={() => setSelected(null)}
              className="text-xs text-white/50 underline"
            >
              ← changer d'aliment
            </button>
          </div>

          <div>
            <label className="text-sm text-white/60">Quantité (en {selected.unit})</label>
            <div className="flex items-center gap-2 mt-1">
              <Input
                type="number"
                inputMode="numeric"
                value={grams}
                onChange={(e) => setGrams(Number(e.target.value))}
              />
              <span className="text-white/50">{selected.unit}</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {selected.portion && (
                <button
                  onClick={() => setGrams(selected.portion!.grams)}
                  className="text-xs rounded-lg bg-panel2 border border-line px-2 py-1"
                >
                  {selected.portion.label}
                </button>
              )}
              {[50, 100, 150, 200].map((g) => (
                <button
                  key={g}
                  onClick={() => setGrams(g)}
                  className="text-xs rounded-lg bg-panel2 border border-line px-2 py-1"
                >
                  {g}{selected.unit}
                </button>
              ))}
            </div>
          </div>

          {preview && (
            <div className="grid grid-cols-4 gap-2 text-center">
              <Stat label="kcal" value={preview.kcal} />
              <Stat label="Prot" value={preview.p} color="text-prot" />
              <Stat label="Gluc" value={preview.c} color="text-gluc" />
              <Stat label="Lip" value={preview.f} color="text-lip" />
            </div>
          )}

          <MealSelect meal={meal} setMeal={setMeal} />
          <Btn className="w-full" onClick={confirm}>
            Ajouter à {meal}
          </Btn>
        </div>
      )}

      {custom && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <button
            onClick={() => setCustom(false)}
            className="text-xs text-white/50 underline"
          >
            ← retour à la recherche
          </button>
          <Input placeholder="Nom de l'aliment" value={cName} onChange={(e) => setCName(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <LabeledNum label="kcal" value={cKcal} set={setCKcal} />
            <LabeledNum label="Protéines (g)" value={cP} set={setCP} />
            <LabeledNum label="Glucides (g)" value={cC} set={setCC} />
            <LabeledNum label="Lipides (g)" value={cF} set={setCF} />
          </div>
          <p className="text-xs text-white/40">
            Saisis les valeurs pour la portion que tu manges (total, pas pour 100 g).
          </p>
          <MealSelect meal={meal} setMeal={setMeal} />
          <Btn className="w-full" onClick={confirm} disabled={!cName}>
            Ajouter à {meal}
          </Btn>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color = "text-white" }: { label: string; value: number; color?: string }) {
  return (
    <div className="rounded-xl bg-panel border border-line py-2">
      <div className={`text-lg font-bold ${color}`}>{value}</div>
      <div className="text-[10px] text-white/40">{label}</div>
    </div>
  );
}

function LabeledNum({ label, value, set }: { label: string; value: number; set: (n: number) => void }) {
  return (
    <div>
      <label className="text-xs text-white/60">{label}</label>
      <Input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => set(Number(e.target.value))}
      />
    </div>
  );
}

function MealSelect({ meal, setMeal }: { meal: string; setMeal: (m: string) => void }) {
  return (
    <div className="flex gap-2">
      {MEALS.map((m) => (
        <button
          key={m}
          onClick={() => setMeal(m)}
          className={`flex-1 rounded-xl py-2 text-xs border ${
            meal === m ? "bg-brand text-ink border-brand font-semibold" : "bg-panel2 border-line text-white/60"
          }`}
        >
          {m}
        </button>
      ))}
    </div>
  );
}

export { MEALS };
export const ALL_FOODS = FOODS;
