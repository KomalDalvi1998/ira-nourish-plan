export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProfileRow = {
  id: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
};

export type BabyProfileRow = {
  id: string;
  user_id: string;
  name: string;
  birth_date: string;
  gender: string | null;
  weight_kg: number | string | null;
  feeding_stage: string | null;
  allergies: Json;
  dietary_restrictions: Json;
  created_at: string;
  updated_at: string;
};

export type FoodNutrition = {
  basis: "per_100g";
  energy_kcal: number;
  protein_g: number;
  carbohydrate_g: number;
  fat_g: number;
  fiber_g: number;
  iron_mg: number;
  calcium_mg: number;
  source: string;
  source_id: string;
  form?: string;
  form_note?: string;
  energy_kj?: number;
  carbohydrate_kind?: "available" | "by_difference";
};

export type FoodRow = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  benefits: Json;
  nutrition: Json;
  age_min_months: number | null;
  age_max_months: number | null;
  texture_guidance: string | null;
  allergen: boolean;
  allergen_type: string | null;
  is_active: boolean;
  created_at: string;
};

export type FoodMeasureRow = {
  id: string;
  food_id: string;
  label: string;
  grams: number | string;
  source: string;
  notes: string | null;
  created_at: string;
};

export type MealLogIngredientRow = {
  id: string;
  user_id: string;
  baby_id: string;
  meal_log_id: string;
  food_id: string | null;
  name: string;
  quantity: number | string | null;
  unit: string | null;
  grams: number | string | null;
  sort_order: number;
  created_at: string;
};

export type FoodIntroductionRow = {
  id: string;
  user_id: string;
  baby_id: string;
  food_id: string;
  introduced_at: string | null;
  status: string | null;
  notes: string | null;
};

export type PantryItemRow = {
  id: string;
  user_id: string;
  baby_id: string;
  food_id: string | null;
  name: string;
  category: string | null;
  quantity: number | string | null;
  unit: string | null;
  expires_at: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

export type ShoppingItemRow = {
  id: string;
  user_id: string;
  baby_id: string;
  food_id: string | null;
  name: string;
  quantity: number | string | null;
  unit: string | null;
  checked: boolean;
  created_at: string;
  updated_at: string;
};

export type MealLogRow = {
  id: string;
  user_id: string;
  baby_id: string;
  meal_id: string | null;
  meal_plan_item_id: string | null;
  logged_at: string;
  amount_eaten: string | null;
  acceptance: string | null;
  notes: string | null;
  nutrition_snapshot: Json;
  created_at: string;
  updated_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: { id: string; full_name?: string | null };
        Update: { full_name?: string | null; updated_at?: string };
        Relationships: [];
      };
      baby_profiles: {
        Row: BabyProfileRow;
        Insert: {
          user_id: string;
          name: string;
          birth_date: string;
          gender?: string | null;
          weight_kg?: number | null;
          feeding_stage?: string | null;
          allergies?: Json;
          dietary_restrictions?: Json;
        };
        Update: {
          name?: string;
          birth_date?: string;
          gender?: string | null;
          weight_kg?: number | null;
          feeding_stage?: string | null;
          allergies?: Json;
          dietary_restrictions?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      foods: {
        Row: FoodRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      food_measures: {
        Row: FoodMeasureRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      food_introductions: {
        Row: FoodIntroductionRow;
        Insert: {
          user_id: string;
          baby_id: string;
          food_id: string;
          introduced_at?: string | null;
          status?: string | null;
          notes?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      pantry_items: {
        Row: PantryItemRow;
        Insert: {
          user_id: string;
          baby_id: string;
          food_id?: string | null;
          name: string;
          category?: string | null;
          quantity?: number | null;
          unit?: string | null;
          status?: string;
        };
        Update: never;
        Relationships: [];
      };
      shopping_items: {
        Row: ShoppingItemRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      meal_logs: {
        Row: MealLogRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      meal_log_ingredients: {
        Row: MealLogIngredientRow;
        Insert: {
          user_id: string;
          baby_id: string;
          meal_log_id: string;
          food_id?: string | null;
          name: string;
          quantity?: number | null;
          unit?: string | null;
          grams?: number | null;
          sort_order?: number;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
