"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { Card, Input, Btn, Spinner } from "@/components/ui";
import type { BudgetItem } from "@/lib/types";

const CATS = ["Courses", "Compléments", "Salle", "Équipement", "Autre"];

export default function BudgetPage() {
  const { userId } = useAuth();
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [cat, setCat] = useState(CATS[0]);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from("p90_budget_items")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });
    setItems((data as BudgetItem[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    if (!name.trim() || !userId) return;
    const row = {
      user_id: userId,
      name: name.trim(),
      price: Number(price) || 0,
      category: cat,
      bought: false,
    };
    const { data } = await supabase.from("p90_budget_items").insert(row).select().single();
    if (data) setItems((x) => [...x, data as BudgetItem]);
    setName("");
    setPrice("");
  }

  async function toggle(it: BudgetItem) {
    setItems((x) => x.map((i) => (i.id === it.id ? { ...i, bought: !i.bought } : i)));
    await supabase.from("p90_budget_items").update({ bought: !it.bought }).eq("id", it.id);
  }

  async function del(id: string) {
    setItems((x) => x.filter((i) => i.id !== id));
    await supabase.from("p90_budget_items").delete().eq("id", id);
  }

  const total = items.reduce((s, i) => s + Number(i.price), 0);
  const spent = items.filter((i) => i.bought).reduce((s, i) => s + Number(i.price), 0);
  const remaining = total - spent;

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="text-2xl font-extrabold">{total.toFixed(2)}€</div>
            <div className="text-[10px] text-white/40">Total prévu</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-brand">{spent.toFixed(2)}€</div>
            <div className="text-[10px] text-white/40">Acheté</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-lip">{remaining.toFixed(2)}€</div>
            <div className="text-[10px] text-white/40">Reste</div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex gap-2">
          <Input
            placeholder="Article"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <Input
            placeholder="Prix €"
            type="number"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-24"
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
        <Btn className="w-full mt-3" onClick={add}>
          + Ajouter
        </Btn>
      </Card>

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="text-center text-white/30 text-sm py-10">Aucun article</p>
      ) : (
        <div className="space-y-1.5">
          {items.map((it) => (
            <div
              key={it.id}
              className="rounded-xl bg-panel border border-line px-3 py-2.5 flex items-center gap-3"
            >
              <button
                onClick={() => toggle(it)}
                className={`h-6 w-6 rounded-md border flex items-center justify-center ${
                  it.bought ? "bg-brand border-brand text-ink" : "border-white/30"
                }`}
              >
                {it.bought && "✓"}
              </button>
              <div className={`flex-1 ${it.bought ? "text-white/30 line-through" : ""}`}>
                <span className="text-sm">{it.name}</span>
                {it.category && <span className="ml-2 text-[10px] text-brand2">{it.category}</span>}
              </div>
              <div className="text-sm font-semibold">{Number(it.price).toFixed(2)}€</div>
              <button onClick={() => del(it.id)} className="text-white/25 text-lg">×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
