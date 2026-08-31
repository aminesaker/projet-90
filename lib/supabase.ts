"use client";

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, IS_CONFIGURED } from "./config";

// Si non configuré (build sans clés), on utilise une URL factice valide
// pour éviter que createClient ne lève une erreur au build.
const url = IS_CONFIGURED ? SUPABASE_URL : "https://placeholder.supabase.co";
const key = IS_CONFIGURED ? SUPABASE_ANON_KEY : "placeholder-anon-key-placeholder";

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
