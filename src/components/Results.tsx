import { ArrowDown, ArrowUp, Equal, MessagesSquare } from 'lucide-react';
import type { RiskContext, RiskMetrics } from '../types/risk';
import { differenceText, formatCount, percentagePoints } from '../lib/riskMath';
import { sourceDetail, sourceURL } from '../lib/riskText';
import ExternalLink from './ExternalLink';

export function Difference({ metrics }: { metrics: RiskMetrics }) {
  const Icon = metrics.absoluteDifference === 0 ? Equal : metrics.absoluteDifference < 0 ? ArrowDown : ArrowUp;
  return (
    <div className={`difference ${metrics.effect}`}>
      <Icon aria-hidden="true" />
      <span>{differenceText(metrics.absoluteDifference)} <span className="unit">je {formatCount(metrics.denominator)}</span></span>
      <span className="points">{percentagePoints(metrics)}</span>
    </div>
  );
}

export function Context({ value }: { value: RiskContext }) {
  return (
    <p className="context">
      {value.source.example && <strong>Fiktives Beispiel · </strong>}
      {value.targetGroup} · {value.timeframe}
    </p>
  );
}

export function SourceNote({ value }: { value: RiskContext }) {
  const note = sourceDetail(value.source);
  const url = sourceURL(value.source.title);
  return (
    <div className="source-note">
      <p><strong>Quelle</strong> · {url
        ? <ExternalLink className="text-link" href={url}>{url}</ExternalLink>
        : value.source.title}</p>
      {note && <p>{note}</p>}
      <p>Die Zahlen beschreiben Gruppen. Sie sagen nicht voraus, wen es trifft.</p>
    </div>
  );
}

export function Question({ text }: { text: string }) {
  return <p className="question"><MessagesSquare aria-hidden="true" />{text}</p>;
}
