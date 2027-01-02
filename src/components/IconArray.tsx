import { createContext, memo, useContext, useId } from 'react';
import { formatCount } from '../lib/riskMath';
import type { RiskDenominator } from '../types/risk';

export const ShowGraphics = createContext(true);

interface Props {
  label: string;
  events: number;
  denominator: RiskDenominator;
  goal?: boolean;
  belowOne?: boolean;
}

// Reuse a single row of figures. Clipping is on whole cells, never on a person.
const Population = memo(function Population({ events, denominator }: Omit<Props, 'label'>) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const columns = denominator === 100 ? 10 : denominator === 1000 ? 40 : 100;
  const rows = denominator / columns;
  const h = denominator === 100 ? 13 : 10;
  const width = columns * 10;
  const height = rows * h;
  const filled = Math.floor(events / columns);
  const remainder = events % columns;
  return (
    <svg className={`population population-${denominator}`} viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true" focusable="false" data-count={events}>
      <defs>
        <g id={id + 'person'}>
          {denominator === 100 ? (
            <>
              <circle cx="5" cy="2.35" r="1.85" />
              <path d="M3.3 4.8h3.4a2 2 0 0 1 2 2v2a.8.8 0 0 1-1.6 0V7.2H7v4.3a.95.95 0 0 1-1.9 0V9.3h-.2v2.2a.95.95 0 0 1-1.9 0V7.2h-.1v1.6a.8.8 0 0 1-1.6 0v-2a2 2 0 0 1 2-2Z"/>
            </>
          ) : <circle cx="5" cy="5" r="4" />}
        </g>
        <g id={id + 'row'}>
          {Array.from({ length: columns }, (_, x) => (
            <use key={x} href={`#${id}person`} x={10 * x} />
          ))}
        </g>
        <g id={id + 'all'}>
          {Array.from({ length: rows }, (_, y) => (
            <use key={y} href={`#${id}row`} y={h * y} />
          ))}
        </g>
        <clipPath id={id + 'fill'}>
          <rect width={width} height={filled * h} />
          <rect width={remainder * 10} height={h} y={filled * h} />
        </clipPath>
      </defs>
      <use href={`#${id}all`} fill="var(--inactive)" />
      <use href={`#${id}all`} fill="currentColor" clipPath={`url(#${id}fill)`} />
    </svg>
  );
});

export default function IconArray({ label, events, denominator, goal = false, belowOne = false }: Props) {
  const caption = useId();
  const graphics = useContext(ShowGraphics);
  return (
    <figure className="frequency" aria-labelledby={caption}>
      <figcaption id={caption}>
        <span className="group-name">{label}</span>{' '}
        <span className="frequency-number">
          <strong>{belowOne ? '< 1' : formatCount(events)}</strong> von {formatCount(denominator)}{' '}
          <span className={graphics ? 'sr-only' : 'with-event'}>{goal ? 'Personen erreichten das Ziel' : 'Personen mit Ereignis'}</span>
        </span>
      </figcaption>
      {graphics && <Population events={events} denominator={denominator} />}
      <p className="remaining">{goal ? 'Ziel nicht erreicht: ' : ''}{belowOne ? 'Über ' + formatCount(denominator - 1) : formatCount(denominator - events)}{!goal && ' ohne Ereignis'}</p>
    </figure>
  );
}

export function Legend({ denominator, goal = false, rounded = false }: {
  denominator: RiskDenominator; goal?: boolean; rounded?: boolean;
}) {
  if (!useContext(ShowGraphics)) return null;
  return (
    <div className="legend">
      <span><i />{goal ? 'Ziel erreicht' : 'Mit Ereignis'}</span>
      <span><i />{goal ? 'Ziel nicht erreicht' : 'Ohne Ereignis'}</span>
      <span>1 {denominator === 100 ? 'Figur' : 'Punkt'} = 1 Person{rounded && ' · gerundet'}</span>
    </div>
  );
}
