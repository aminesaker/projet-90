"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Btn, Input } from "./ui";

export default function Login() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        // Supabase ne révèle pas si un email est déjà inscrit : il renvoie un
        // utilisateur factice avec identities vide, et n'envoie aucun email.
        // Sans ce test, l'écran annonce « compte créé » alors que rien n'a été fait.
        if (data.user && data.user.identities?.length === 0) {
          setMsg(
            "Cet email a déjà un compte. Connecte-toi, ou utilise « mot de passe oublié »."
          );
          setMode("login");
          return;
        }

        if (data.session) {
          return; // connecté directement : la confirmation par email est désactivée
        }

        setMsg(
          "Compte créé. Ouvre le mail de confirmation qu'on vient de t'envoyer, puis connecte-toi."
        );
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      const raw = err?.message ?? "";
      const map: Record<string, string> = {
        "Invalid login credentials": "Email ou mot de passe incorrect.",
        "Email not confirmed":
          "Ton compte n'est pas encore confirmé. Ouvre le mail de confirmation.",
        "User already registered": "Cet email a déjà un compte.",
      };
      const known = Object.keys(map).find((k) => raw.includes(k));
      if (known) {
        setMsg(map[known]);
      } else if (/rate limit|too many/i.test(raw)) {
        setMsg("Trop de tentatives. Réessaie dans quelques minutes.");
      } else {
        setMsg(raw || "Une erreur est survenue.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="text-4xl font-extrabold tracking-tight">
            <span className="text-brand">PROJET</span> 90
          </div>
          <p className="text-white/50 text-sm">
            Entraînement · Nutrition · Objectif physique
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
          />
          <Btn type="submit" className="w-full" disabled={busy}>
            {busy ? "..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
          </Btn>
        </form>

        {msg && <p className="text-center text-sm text-brand px-2">{msg}</p>}

        {mode === "login" && (
          <button
            onClick={async () => {
              if (!email) {
                setMsg("Entre ton email d'abord.");
                return;
              }
              const { error } = await supabase.auth.resetPasswordForEmail(email);
              setMsg(
                error
                  ? "Envoi impossible pour le moment."
                  : "Si un compte existe pour cet email, un lien de réinitialisation vient de partir."
              );
            }}
            className="w-full text-center text-xs text-white/40 underline"
          >
            Mot de passe oublié ?
          </button>
        )}

        <button
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setMsg(null);
          }}
          className="w-full text-center text-sm text-white/50 underline"
        >
          {mode === "login"
            ? "Pas encore de compte ? Créer un compte"
            : "Déjà un compte ? Se connecter"}
        </button>
      </div>
    </div>
  );
}
