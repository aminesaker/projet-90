"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { useAuth } from "@/components/AuthProvider";
import type { Profile } from "./types";

export function useProfile() {
  const { userId } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!userId) return;
    const { data } = await supabase
      .from("p90_profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (!data) {
      // filet de sécurité si le trigger n'a pas créé le profil
      await supabase.from("p90_profiles").insert({ id: userId }).select().maybeSingle();
      const { data: d2 } = await supabase
        .from("p90_profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      setProfile(d2 as Profile);
    } else {
      setProfile(data as Profile);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return { profile, loading, reload: load, setProfile };
}
