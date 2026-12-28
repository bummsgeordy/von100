import type { StudyExample, Topic } from '../../types/study';
import { bones } from './bones';
import { diabetes } from './diabetes';
import { graves } from './graves';
import { maintenance } from './maintenance';
import { afterDenosumab, parathyroid } from './mineral';
import { hypothyroid, microcarcinoma } from './thyroid';
import { weight } from './weight';

export const topics: Topic[] = [
  diabetes, weight, maintenance,
  bones, afterDenosumab, parathyroid,
  graves, hypothyroid, microcarcinoma,
];
export const reviewed = '27.12.2026';

export function resolveStudy(params: URLSearchParams) {
  const subject = params.get('thema');
  const id = params.get('beispiel');
  const outcome = params.get('ziel');
  const topic = topics.find(item => item.id === subject) ?? diabetes;
  const example = topic.examples.find(item => item.id === id) ?? topic.examples[0];
  const endpoint = example.design !== 'observation'
    ? example.endpoints.find(item => item.id === outcome) ?? example.endpoints[0] : undefined;
  const invalid = ['thema', 'beispiel', 'ziel'].some(key => params.getAll(key).length > 1)
    || (subject !== null && subject !== topic.id) || (id !== null && id !== example.id)
    || (outcome !== null && outcome !== endpoint?.id);
  return { topic, example, endpoint, invalid };
}

export function studyParams(topic: Topic, example: StudyExample = topic.examples[0], preferred?: string) {
  const params = new URLSearchParams({ thema: topic.id, beispiel: example.id });
  if (example.design !== 'observation') {
    const endpoint = example.endpoints.find(item => item.id === preferred) ?? example.endpoints[0];
    params.set('ziel', endpoint.id);
  }
  return params;
}
