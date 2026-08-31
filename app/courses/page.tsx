"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { Card, Input, Btn, Spinner } from "@/components/ui";
import type { ShoppingItem } from "@/lib/types";

const CATS = ["Protéines", "Féculents", "Légumes", "Fruits", "Laitages", "Épicerie", "Autre"];
const SUGGEST = [
  "Blanc de poulet", "Œufs", "Thon", "Saumon", "Fromage blanc", "Skyr",
  "Lentilles", "Haricots verts", "Pois chiches", "Riz", "Flocons d'avoine",
  "Patate douce", "Brocoli", "Banane", "Pomme", "Amandes", "Huile d'olive",
];

export default function CoursesPage() {
  const { userId } = useAuth();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [cat, setCat] = useState(CATS[0]);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from("p90_shopping_items")
      .select("*")
      .eq("user_id", userId)
      .order("checked", { ascending: true })
      .order("created_at", { ascending: true });
    setItems((data as ShoppingItem[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  async function add(n?: string) {
    const nm = (n ?? name).trim();
    if (!nm || !userId) return;
    const row = { user_id: userId, name: nm, qty: qty || null, category: cat, checked: false };
    const { data } = await supabase.from("p90_shopping_items").insert(row).select().single();
    if (data) setItems((x) => [...x, data as ShoppingItem]);
    setName("");
    setQty("");
  }

  async function toggle(it: ShoppingItem) {
    setItems((x) => x.map((i) => (i.id === it.id ? { ...i, checked: !i.checked } : i)));
    await supabase.from("p90_shopping_items").update({ checked: !it.checked }).eq("id", it.id);
  }

  async function del(id: string) {
    setItems((x) => x.filter((i) => i.id !== id));
    await supabase.from("p90_shopping_items").delete().eq("id", id);
  }

  async function clearChecked() {
    const ids = items.filter((i) => i.checked).map((i) => i.id);
    if (ids.length === 0) return;
    setItems((x) => x.filter((i) => !i.checked));
    await supabase.from("p90_shopping_items").delete().in("id", ids);
  }

  const remaining = items.filter((i) => !i.checked).length;

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex gap-2">
          <Input
            placeholder="Article (ex : Lentilles)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <Input
            placeholder="Qté"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-20"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs border ${
                cat === c ? "bg-brand text-ink border-brand" : "bg-panel2 border-line text-white/50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <Btn className="w-full mt-3" onClick={() => add()}>
          + Ajouter à la liste
        </Btn>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {SUGGEST.map((s) => (
            <button
              key={s}
              onClick={() => add(s)}
              className="text-xs rounded-full bg-panel2 border border-line px-2.5 py-1 text-white/60"
            >
              + {s}
            </button>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/70">
          Ma liste <span className="text-white/30">· {remaining} à acheter</span>
        </h2>
        {items.some((i) => i.checked) && (
          <button onClick={clearChecked} className="text-xs text-danger">
            Vider les cochés
          </button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="text-center text-white/30 text-sm py-10">Liste vide</p>
      ) : (
        <div className="space-y-1.5">
          {items.map((it) => (
            <div
              key={it.id}
              className={`rounded-xl border px-3 py-2.5 flex items-center gap-3 ${
                it.checked ? "bg-panel/50 border-line/50" : "bg-panel border-line"
              }`}
            >
              <button
                onClick={() => toggle(it)}
                className={`h-6 w-6 rounded-md border flex items-center justify-center ${
                  it.checked ? "bg-brand border-brand text-ink" : "border-white/30"
                }`}
              >
                {it.checked && "✓"}
              </button>
              <div className={`flex-1 ${it.checked ? "line-through text-white/30" : ""}`}>
                <span className="text-sm">{it.name}</span>
                {it.qty && <span className="text-xs text-white/40"> · {it.qty}</span>}
                {it.category && (
                  <span className="ml-2 text-[10px] text-brand2">{it.category}</span>
                )}
              </div>
              <button onClick={() => del(it.id)} className="text-white/25 text-lg">×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
