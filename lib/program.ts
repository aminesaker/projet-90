// Programme PROJET 90 — split 4 jours (lun / mar / mer / sam), séances ~1h10.
// Objectif : recomposition (perte ~7 kg en gardant le muscle), physique athlétique
// type Henry Cavill, priorité bras + tractions + travail au poids de corps, mobilité.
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
  id: string; // ex "lundi"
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
    title: "Push — Pecs / Épaules / Triceps",
    focus: "Poussée haut du corps",
    exercises: [
      { id: "l1", name: "Développé couché haltères", sets: 4, reps: "8-10", rest: 120 },
      { id: "l2", name: "Développé militaire (barre/haltères)", sets: 4, reps: "8-10", rest: 120 },
      { id: "l3", name: "Développé incliné haltères", sets: 3, reps: "10-12", rest: 90 },
      { id: "l4", name: "Élévations latérales", sets: 4, reps: "12-15", rest: 60 },
      { id: "l5", name: "Dips (lestés si possible)", sets: 3, reps: "8-12", rest: 90, note: "Priorité triceps" },
      { id: "l6", name: "Extension triceps à la poulie", sets: 3, reps: "12-15", rest: 60, note: "Bras — point faible" },
      { id: "l7", name: "Gainage planche", sets: 3, reps: "45 s", rest: 45 },
    ],
  },
  {
    id: "mardi",
    weekday: 2,
    label: "Mardi",
    title: "Jambes / Fessiers / Gainage",
    focus: "Bas du corps",
    exercises: [
      { id: "m1", name: "Squat (barre ou goblet)", sets: 4, reps: "8-10", rest: 150 },
      { id: "m2", name: "Fentes marchées haltères", sets: 3, reps: "10-12 /jambe", rest: 90 },
      { id: "m3", name: "Soulevé de terre roumain", sets: 4, reps: "8-10", rest: 120, note: "Ischios/fessiers" },
      { id: "m4", name: "Presse à cuisses", sets: 3, reps: "12-15", rest: 90 },
      { id: "m5", name: "Mollets debout", sets: 4, reps: "15-20", rest: 45 },
      { id: "m6", name: "Relevés de jambes suspendu", sets: 3, reps: "12-15", rest: 60, note: "Abdos" },
    ],
  },
  {
    id: "mercredi",
    weekday: 3,
    label: "Mercredi",
    title: "Pull — Dos / Biceps / Tractions",
    focus: "Tirage + priorité bras",
    exercises: [
      { id: "w1", name: "Tractions pronation", sets: 4, reps: "max (RPE 8)", rest: 120, note: "Test départ : 5 reps strictes" },
      { id: "w2", name: "Rowing barre / haltère", sets: 4, reps: "8-10", rest: 120 },
      { id: "w3", name: "Tirage horizontal à la poulie", sets: 3, reps: "10-12", rest: 90 },
      { id: "w4", name: "Curl haltères", sets: 4, reps: "10-12", rest: 60, note: "Bras — priorité" },
      { id: "w5", name: "Curl marteau", sets: 3, reps: "10-12", rest: 60, note: "Bras — priorité" },
      { id: "w6", name: "Face pull", sets: 3, reps: "15-20", rest: 45, note: "Épaules/posture" },
    ],
  },
  {
    id: "samedi",
    weekday: 6,
    label: "Samedi",
    title: "Full body + Bras + Mobilité",
    focus: "Corps entier, bras, mobilité (+ kickboxing)",
    exercises: [
      { id: "s1", name: "Tractions (variées)", sets: 3, reps: "max", rest: 90, note: "Poids de corps" },
      { id: "s2", name: "Pompes lestées / déclinées", sets: 3, reps: "12-15", rest: 60 },
      { id: "s3", name: "Développé haltères assis", sets: 3, reps: "10-12", rest: 90 },
      { id: "s4", name: "Superset Curl + Extension triceps", sets: 3, reps: "12+12", rest: 75, note: "Bras — priorité" },
      { id: "s5", name: "Gainage + mobilité hanches/épaules", sets: 3, reps: "8-10 min", rest: 30, note: "Souplesse, articulations" },
      { id: "s6", name: "Kickboxing / cardio", sets: 1, reps: "20-30 min", rest: 0, note: "Extérieur si possible" },
    ],
  },
];

export const WEEKDAYS_FR = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export function dayForWeekday(weekday: number): WorkoutDay | undefined {
  return PROGRAM.find((d) => d.weekday === weekday);
}
