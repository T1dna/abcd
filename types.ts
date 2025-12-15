export enum EntryType {
  FOOD = 'FOOD',
  INSULIN = 'INSULIN',
}

export enum InsulinType {
  RAPID = 'Rapid Acting',
  SHORT = 'Short Acting',
  INTERMEDIATE = 'Intermediate',
  LONG = 'Long Acting',
}

export interface FoodEntry {
  id: string;
  type: EntryType.FOOD;
  timestamp: number; // Unix timestamp
  name: string;
  calories: number;
  carbs: number; // grams
  protein: number; // grams
  fat: number; // grams
  notes?: string;
}

export interface InsulinEntry {
  id: string;
  type: EntryType.INSULIN;
  timestamp: number;
  units: number;
  insulinType: InsulinType;
  notes?: string;
}

export type LogEntry = FoodEntry | InsulinEntry;

export interface DailyStats {
  totalCalories: number;
  totalCarbs: number;
  totalInsulin: number;
}

export interface AIAnalysisResult {
  item_name: string;
  calories: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
  description: string;
}