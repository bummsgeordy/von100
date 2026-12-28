export type TopicId = 'typ1' | 'knochen' | 'gewicht' | 'basedow'
  | 'gewicht-halten' | 'nach-denosumab' | 'unterfunktion' | 'phpt' | 'mikrokarzinom';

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
  interpretation?: string;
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

interface Comparison extends Example {
  control: string;
  treatment: string;
  period: string;
  per: 100 | 1000;
  endpoints: [Endpoint, ...Endpoint[]];
  meanWeight?: { control: number; treatment: number; difference: string; population?: string };
  // Follow-up with different observation times cannot be shown as a fixed-period risk.
  followUp?: { title: string; text: string; source: Citation }[];
}

export interface Trial extends Comparison {
  design: 'trial';
}

export interface Cohort extends Comparison {
  design: 'cohort';
  noNntReason: string;
}

export type StudyComparison = Trial | Cohort;

export interface Observation extends Example {
  design: 'observation';
  result: string;
  followUp: string;
}

export type StudyExample = StudyComparison | Observation;

export interface Topic {
  id: TopicId;
  title: string;
  note: string;
  reviewed?: string;
  examples: [StudyExample, ...StudyExample[]];
  guidance: Citation[];
}
