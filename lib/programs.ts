"use client";

import { supabase } from "./supabase";
import type { Program, ProgramDay, ProgramExercise } from "./types";

export const WEEKDAYS_FR = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

/** Programme complet (jours + exercices) d'un utilisateur donné. */
export async function fetchProgram(programId: string): Promise<ProgramDay[]> {
  const { data: days } = await supabase
    .from("p90_program_days")
    .select("*")
    .eq("program_id", programId)
    .order("position");

  if (!days?.length) return [];

  const { data: exos } = await supabase
    .from("p90_program_exercises")
    .select("*")
    .in(
      "day_id",
      days.map((d: any) => d.id)
    )
    .order("position");

  return (days as ProgramDay[]).map((d) => ({
    ...d,
    exercises: ((exos as ProgramExercise[]) ?? []).filter((e) => e.day_id === d.id),
  }));
}

/** Programmes appartenant à un utilisateur. */
export async function fetchUserPrograms(userId: string): Promise<Program[]> {
  const { data } = await supabase
    .from("p90_programs")
    .select("*")
    .eq("user_id", userId)
    .eq("is_template", false)
    .order("created_at");
  return (data as Program[]) ?? [];
}

/** Modèles publics proposés au démarrage. */
export async function fetchTemplates(): Promise<Program[]> {
  const { data } = await supabase
    .from("p90_programs")
    .select("*")
    .eq("is_template", true)
    .order("created_at");
  return (data as Program[]) ?? [];
}

/** Crée un programme vide et le rend actif. */
export async function createProgram(userId: string, name: string): Promise<Program | null> {
  const { data } = await supabase
    .from("p90_programs")
    .insert({ user_id: userId, name })
    .select()
    .single();
  if (data) await setActiveProgram(userId, (data as Program).id);
  return (data as Program) ?? null;
}

/** Duplique un modèle (ou un programme lisible) dans le compte de l'utilisateur. */
export async function copyProgram(
  userId: string,
  sourceId: string,
  name?: string
): Promise<Program | null> {
  const { data: src } = await supabase
    .from("p90_programs")
    .select("*")
    .eq("id", sourceId)
    .maybeSingle();
  if (!src) return null;

  const { data: created } = await supabase
    .from("p90_programs")
    .insert({
      user_id: userId,
      name: name ?? (src as Program).name,
      description: (src as Program).description,
    })
    .select()
    .single();
  if (!created) return null;

  const days = await fetchProgram(sourceId);
  for (const d of days) {
    const { data: nd } = await supabase
      .from("p90_program_days")
      .insert({
        program_id: (created as Program).id,
        weekday: d.weekday,
        label: d.label,
        title: d.title,
        focus: d.focus,
        position: d.position,
      })
      .select()
      .single();
    if (!nd || !d.exercises?.length) continue;
    await supabase.from("p90_program_exercises").insert(
      d.exercises.map((e) => ({
        day_id: (nd as ProgramDay).id,
        name: e.name,
        sets: e.sets,
        reps: e.reps,
        rest: e.rest,
        note: e.note,
        position: e.position,
      }))
    );
  }

  await setActiveProgram(userId, (created as Program).id);
  return created as Program;
}

export async function setActiveProgram(userId: string, programId: string) {
  await supabase
    .from("p90_profiles")
    .update({ active_program_id: programId })
    .eq("id", userId);
}

export async function deleteProgram(programId: string) {
  await supabase.from("p90_programs").delete().eq("id", programId);
}

export async function addDay(
  programId: string,
  weekday: number,
  title: string,
  position: number
) {
  const { data } = await supabase
    .from("p90_program_days")
    .insert({
      program_id: programId,
      weekday,
      label: WEEKDAYS_FR[weekday],
      title,
      position,
    })
    .select()
    .single();
  return (data as ProgramDay) ?? null;
}

export async function updateDay(dayId: string, patch: Partial<ProgramDay>) {
  await supabase.from("p90_program_days").update(patch).eq("id", dayId);
}

export async function deleteDay(dayId: string) {
  await supabase.from("p90_program_days").delete().eq("id", dayId);
}

export async function addExercise(dayId: string, position: number) {
  const { data } = await supabase
    .from("p90_program_exercises")
    .insert({ day_id: dayId, name: "Nouvel exercice", sets: 3, reps: "10", rest: 90, position })
    .select()
    .single();
  return (data as ProgramExercise) ?? null;
}

export async function updateExercise(id: string, patch: Partial<ProgramExercise>) {
  await supabase.from("p90_program_exercises").update(patch).eq("id", id);
}

export async function deleteExercise(id: string) {
  await supabase.from("p90_program_exercises").delete().eq("id", id);
}
