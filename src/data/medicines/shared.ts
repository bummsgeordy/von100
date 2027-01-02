import type { Citation, Values } from '../../types/study';
import { counts, rates } from '../studies/sources';

export type Scale = 100 | 1000;

// Standardised rates and modelled risks are not event counts or trial arms.
export interface Published {
  type: 'published';
  per: 100 | 1000 | 10000 | 100000;
  control: number;
  treatment: number;
  upper?: number;
  difference?: number;
  interval?: [number, number];
}

export interface Symptom {
  id: string;
  label: string;
  values: Values | Published;
  subgroup?: string;
  published?: { range: [number, number]; note: string };
}

export interface Setting {
  id: string;
  label: string;
  cohort?: 'Ohne Diabetes' | 'Typ-2-Diabetes' | 'Beschwerden' | 'Gefäße' | 'Krebs';
  study: string;
  dose: string;
  population: string;
  shortPopulation?: string;
  period: string | null;
  context: string;
  // A dose or regimen comparison must never be shown as a placebo comparison.
  arms?: { treatment: string; control: string; note: string };
  observational?: 'dose' | 'rate' | 'model';
  sources: Citation[];
  symptoms: Symptom[];
}

export interface Medicine {
  id: string;
  name: string;
  pill?: 'Minipille' | 'Kombipille';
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
