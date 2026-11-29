export type MacroTargets = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Profile = {
  id: string;
  height_cm: number | null;
  target_kcal: number;
  target_protein: number;
  target_carbs: number;
  target_fat: number;
  goal_weight: number | null;
  display_name: string | null;
  active_program_id: string | null;
  coach_code: string | null;
};

export type WeightLog = {
  id: string;
  user_id: string;
  date: string;
  weight: number;
  body_fat: number | null;
};

export type FoodLog = {
  id: string;
  user_id: string;
  date: string;
  meal: string; // petit-déj, déjeuner, dîner, collation
  food_id: string | null;
  name: string;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  created_at?: string;
};

export type WorkoutSet = {
  id: string;
  user_id: string;
  date: string;
  day_id: string;
  exercise_id: string;
  exercise_name: string;
  set_index: number;
  done: boolean;
};

export type ShoppingItem = {
  id: string;
  user_id: string;
  name: string;
  qty: string | null;
  category: string | null;
  checked: boolean;
  created_at?: string;
};

export type BudgetItem = {
  id: string;
  user_id: string;
  name: string;
  price: number;
  category: string | null;
  bought: boolean;
  created_at?: string;
};

export type Program = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_template: boolean;
  created_at?: string;
};

export type ProgramExercise = {
  id: string;
  day_id: string;
  name: string;
  sets: number;
  reps: string;
  rest: number;
  note: string | null;
  position: number;
};

export type ProgramDay = {
  id: string;
  program_id: string;
  weekday: number;
  label: string;
  title: string;
  focus: string | null;
  position: number;
  exercises?: ProgramExercise[];
};

export type CoachLink = {
  id: string;
  coach_id: string;
  athlete_id: string;
  status: "accepted" | "revoked";
  created_at?: string;
};
