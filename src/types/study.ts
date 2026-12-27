export type TopicId = 'typ1' | 'knochen' | 'gewicht' | 'basedow';

export interface Citation {
  title: string;
  url: string;
}

export type Count = readonly [events: number, total: number];

// Do not manufacture patient counts from published rates or imputed estimates.
export type Values =
  | { type: 'counts'; control: Count; treatment: Count }
  | { type: 'rates' | 'estimate'; control: number; treatment: number };

export interface Endpoint {
  id: string;
  label: string;
  kind: 'goal' | 'event' | 'harm';
  values: Values;
  subgroup?: string;
  period?: string;
  method: string;
  uncertainty: string;
  inconclusive?: boolean;
  source?: Citation;
}

interface Example {
  id: string;
  name: string;
  study: string;
  population: string;
  context: string;
  caution: string;
  source: Citation;
  references?: Citation[];
}

export interface Trial extends Example {
  design: 'trial';
  control: string;
  treatment: string;
  period: string;
  per: 100 | 1000;
  endpoints: [Endpoint, ...Endpoint[]];
  meanWeight?: { control: number; treatment: number; difference: string };
  // Follow-up with different observation times cannot be shown as a fixed-period risk.
  followUp?: { title: string; text: string; source: Citation }[];
}

export interface Observation extends Example {
  design: 'observation';
  result: string;
  followUp: string;
}

export type StudyExample = Trial | Observation;

export interface Topic {
  id: TopicId;
  title: string;
  note: string;
  examples: [StudyExample, ...StudyExample[]];
  guidance: Citation[];
}
