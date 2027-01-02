import type { Citation, Values } from '../../types/study';
import { counts, rates } from '../studies/sources';

export interface Symptom {
  id: string;
  label: string;
  values: Values;
  subgroup?: string;
  published?: { range: string; note: string };
}

export interface Setting {
  id: string;
  label: string;
  cohort?: 'Ohne Diabetes' | 'Typ-2-Diabetes';
  study: string;
  dose: string;
  population: string;
  shortPopulation?: string;
  period: string | null;
  per: 100 | 1000;
  context: string;
  // A dose or regimen comparison must never be shown as a placebo comparison.
  arms?: { treatment: string; control: string; note: string };
  observational?: boolean;
  sources: Citation[];
  symptoms: Symptom[];
}

export interface Medicine {
  id: string;
  name: string;
  aliases?: string;
  warning?: string;
  settings: Setting[];
}

export const doi = (title: string, id: string): Citation => ({ title, url: 'https://doi.org/' + id });
export const dailyMed = (title: string, id: string): Citation => ({
  title: 'DailyMed · ' + title, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + id,
});

// All values follow von100's control-first convention, including when a source prints drug first.
type Row = [id: string, label: string, control: number, treatment: number];
export const observed = (controlN: number, treatmentN: number, rows: Row[]): Symptom[] =>
  rows.map(([id, label, a, b]) => ({ id, label, values: counts([a, controlN], [b, treatmentN]) }));
export const percentages = (rows: Row[]): Symptom[] =>
  rows.map(([id, label, a, b]) => ({ id, label, values: rates(a, b) }));
