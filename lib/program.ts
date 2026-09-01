// Programme PROJET 90 — 4 jours d'entraînement : lundi / mardi / mercredi / samedi.
// Séances : A = poussée · B = tirage · C = jambes & hanches ·
// D = poids de corps & kickboxing · E = cardio léger & mobilité.
// Ordre voulu : Lundi = B, Mardi = A, Mercredi = C, Samedi = D + E.
// Objectif : recomposition, physique athlétique, priorité bras + tractions + poids de corps.
// rest = temps de repos en secondes. Tout est modifiable dans l'app.

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: number; // secondes
  note?: string;
};

export type WorkoutDay = {
  id: string;
  weekday: number; // 1 = lundi ... 6 = samedi, 0 = dimanche
  label: string; // "Lundi"
  title: string;
  focus: string;
  exercises: Exercise[];
};

export const PROGRAM: WorkoutDay[] = [
  {
    id: "lundi",
    weekday: 1,
    label: "Lundi",
    title: "Dos / Biceps / Tractions",
    focus: "Séance B · Tirage",
    exercises: [
      { id: "b1", name: "Tractions pronation", sets: 4, reps: "max (RPE 8)", rest: 120, note: "Priorité — test départ : 5 reps strictes" },
      { id: "b2", name: "Rowing barre / haltère", sets: 4, reps: "8-10", rest: 120 },
      { id: "b3", name: "Tirage vertical (poulie haute)", sets: 3, reps: "10-12", rest: 90 },
      { id: "b4", name: "Tirage horizontal (poulie basse)", sets: 3, reps: "10-12", rest: 90 },
      { id: "b5", name: "Curl haltères", sets: 4, reps: "10-12", rest: 60, note: "Bras — priorité" },
      { id: "b6", name: "Curl marteau", sets: 3, reps: "10-12", rest: 60, note: "Bras — priorité" },
      { id: "b7", name: "Face pull", sets: 3, reps: "15-20", rest: 45, note: "Épaules / posture" },
    ],
  },
  {
    id: "mardi",
    weekday: 2,
    label: "Mardi",
    title: "Pecs / Épaules / Triceps",
    focus: "Séance A · Poussée",
    exercises: [
      { id: "a1", name: "Développé couché haltères", sets: 4, reps: "8-10", rest: 120 },
      { id: "a2", name: "Développé militaire (barre/haltères)", sets: 4, reps: "8-10", rest: 120 },
      { id: "a3", name: "Développé incliné haltères", sets: 3, reps: "10-12", rest: 90 },
      { id: "a4", name: "Élévations latérales", sets: 4, reps: "12-15", rest: 60 },
      { id: "a5", name: "Dips (lestés si possible)", sets: 3, reps: "8-12", rest: 90, note: "Triceps" },
      { id: "a6", name: "Extension triceps à la poulie", sets: 3, reps: "12-15", rest: 60, note: "Bras — priorité" },
      { id: "a7", name: "Gainage planche", sets: 3, reps: "45 s", rest: 45 },
    ],
  },
  {
    id: "mercredi",
    weekday: 3,
    label: "Mercredi",
    title: "Jambes & Hanches",
    focus: "Séance C · Bas du corps",
    exercises: [
      { id: "c1", name: "Squat (barre ou goblet)", sets: 4, reps: "8-10", rest: 150 },
      { id: "c2", name: "Soulevé de terre roumain", sets: 4, reps: "8-10", rest: 120, note: "Ischios / fessiers" },
      { id: "c3", name: "Hip thrust", sets: 3, reps: "10-12", rest: 90, note: "Hanches / fessiers" },
      { id: "c4", name: "Fentes marchées haltères", sets: 3, reps: "10-12 /jambe", rest: 90 },
      { id: "c5", name: "Presse à cuisses", sets: 3, reps: "12-15", rest: 90 },
      { id: "c6", name: "Mollets debout", sets: 4, reps: "15-20", rest: 45 },
      { id: "c7", name: "Mobilité hanches", sets: 2, reps: "8-10 min", rest: 30, note: "Souplesse articulaire" },
    ],
  },
  {
    id: "samedi",
    weekday: 6,
    label: "Samedi",
    title: "Poids de corps · Kickboxing · Mobilité",
    focus: "Séances D + E",
    exercises: [
      { id: "d1", name: "Tractions (variées)", sets: 3, reps: "max", rest: 90, note: "Poids de corps" },
      { id: "d2", name: "Pompes lestées / déclinées", sets: 3, reps: "12-15", rest: 60 },
      { id: "d3", name: "Dips + gainage (superset)", sets: 3, reps: "12 + 45 s", rest: 60 },
      { id: "d4", name: "Superset Curl + Extension triceps", sets: 3, reps: "12 + 12", rest: 75, note: "Bras — priorité" },
      { id: "d5", name: "Kickboxing / sac", sets: 1, reps: "20-30 min", rest: 0, note: "Extérieur si possible (D)" },
      { id: "e1", name: "Cardio léger", sets: 1, reps: "15-20 min", rest: 0, note: "E — footing / vélo / corde" },
      { id: "e2", name: "Mobilité hanches / épaules", sets: 1, reps: "10 min", rest: 0, note: "E — souplesse, articulations" },
    ],
  },
];

export const WEEKDAYS_FR = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export function dayForWeekday(weekday: number): WorkoutDay | undefined {
  return PROGRAM.find((d) => d.weekday === weekday);
}
