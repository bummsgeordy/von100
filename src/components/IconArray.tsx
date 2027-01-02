import { createContext, memo, useContext, useId } from 'react';
import { formatCount } from '../lib/riskMath';
import type { RiskDenominator } from '../types/risk';

export const ShowGraphics = createContext(true);

interface Props {
  label: string;
  events: number;
  denominator: RiskDenominator;
  goal?: boolean;
}

// A circular sector (not a linear clip) makes filled area proportional to the fraction.
function DotLayer({ target, columns, count, color }: {
  target: string; columns: number; count: number; color: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const rows = Math.floor(count / columns);
  const cells = Math.floor(count) % columns;
  const fraction = count - Math.floor(count);
  const angle = 2 * Math.PI * fraction;
  return (
    <>
      <clipPath id={id + 'dots'}>
        <rect width={columns * 10} height={rows * 10} />
        <rect width={cells * 10} height={10} y={rows * 10} />
      </clipPath>
      <use href={'#' + target} fill={color} clipPath={'url(#' + id + 'dots)'} />
      {fraction > 0 && (
        <path fill={color} transform={'translate(' + (cells * 10 + 5) + ' ' + (rows * 10 + 5) + ')'}
          d={`M0 0 V-4 A4 4 0 ${fraction > .5 ? 1 : 0} 1 ${4 * Math.sin(angle)} ${-4 * Math.cos(angle)} Z`} />
      )}
    </>
  );
}

// The general calculators still clip whole figures. Only the medication view uses fractional dots.
export const Population = memo(function Population({ events, denominator, circles, upper }: {
  events: number; denominator: RiskDenominator | 1; circles?: boolean; upper?: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const columns = denominator === 1 ? 1 : denominator === 100 ? 10 : denominator === 1000 ? 40 : 100;
  const rows = denominator / columns;
  const h = denominator === 100 && !circles ? 13 : 10;
  const width = columns * 10;
  const height = rows * h;
  const filled = Math.floor(events / columns);
  const remainder = events % columns;
  return (
    <svg className={`population population-${denominator}`} viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true" focusable="false" data-count={events}>
      <defs>
        <g id={id + 'person'}>
          {denominator === 100 && !circles ? (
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
        {!circles && <clipPath id={id + 'fill'}>
          <rect width={width} height={filled * h} />
          <rect width={remainder * 10} height={h} y={filled * h} />
        </clipPath>}
      </defs>
      <use href={`#${id}all`} fill="var(--inactive)" />
      {upper !== undefined && <DotLayer target={id + 'all'} columns={columns} count={upper} color="var(--range)" />}
      {circles ? <DotLayer target={id + 'all'} columns={columns} count={events} color="currentColor" />
        : <use href={`#${id}all`} fill="currentColor" clipPath={`url(#${id}fill)`} />}
    </svg>
  );
});

export default function IconArray({ label, events, denominator, goal = false }: Props) {
  const caption = useId();
  const graphics = useContext(ShowGraphics);
  return (
    <figure className="frequency" aria-labelledby={caption}>
      <figcaption id={caption}>
        <span className="group-name">{label}</span>{' '}
        <span className="frequency-number">
          <strong>{formatCount(events)}</strong> von {formatCount(denominator)}{' '}
          <span className={graphics ? 'sr-only' : 'with-event'}>{goal ? 'Personen erreichten das Ziel' : 'Personen mit Ereignis'}</span>
        </span>
      </figcaption>
      {graphics && <Population events={events} denominator={denominator} />}
      <p className="remaining">{goal ? 'Ziel nicht erreicht: ' : ''}{formatCount(denominator - events)}{!goal && ' ohne Ereignis'}</p>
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
