import { useContext, useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Monitor, Search, Table2, X } from 'lucide-react';
import ExportTools from '../components/ExportTools';
import ExternalLink from '../components/ExternalLink';
import { Population, ShowGraphics } from '../components/IconArray';
import Nnt from '../components/Nnt';
import { checked, effectsTitle, intervalSource, leafletStudy, medicines, medicineParams, resolveMedicine,
  type Medicine, type Scale, type Setting, type Symptom } from '../data/medicines';
import { background, comparison, effectMarkdown, frequency, groupLabels, intervalNote, leafletSummary,
  limits, noPeriod, scaleNote, unitFor } from '../lib/sideEffects';
import { formatCount } from '../lib/riskMath';

function DrugPicker({ active, pick }: { active?: Medicine; pick: (item: Medicine) => void }) {
  const [query, setQuery] = useState('');
  const [pillsOnly, setPillsOnly] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const current = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const activeButton = current.current;
    const list = activeButton?.parentElement;
    if (query || !activeButton || !list || list.scrollHeight <= list.clientHeight) return;
    // Keep deep links visible in the rail without scrolling the page away from the graphs.
    const top = activeButton.offsetTop;
    const bottom = top + activeButton.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [active, query, pillsOnly]);
  const normalize = (s: string) => s.toLowerCase().replace(/[-\s]/g, '');
  const filtered = medicines.filter(item => (!pillsOnly || item.pill) &&
    [item.name, item.aliases, item.pill].some(term => term && normalize(term).includes(normalize(query))));
  return (
    <>
      <div className="drug-filters">
        <h2>Wirkstoffe <span aria-live="polite">{filtered.length}</span></h2>
        <button type="button" aria-pressed={pillsOnly} onClick={() => { setPillsOnly(!pillsOnly); setQuery(''); }}>
          {pillsOnly && <Check />}Pille
        </button>
      </div>
      <div className="library-search">
        <Search />
        <input ref={input} type="search" aria-label="Wirkstoff suchen" placeholder="Wirkstoff suchen"
          value={query} onChange={event => setQuery(event.target.value)} />
        {query && <button type="button" aria-label="Suche löschen" title="Suche löschen"
          onClick={() => { setQuery(''); input.current?.focus(); }}><X /></button>}
      </div>
      <div className="topics drug-list">
        {filtered.map(item => (
          <button type="button" key={item.id} ref={item === active ? current : undefined} aria-pressed={item === active}
            onClick={() => { setQuery(''); pick(item); }}>
            <span>{item.pill && <><small>{item.pill}</small>{' '}</>}{item.name}</span>
            {item === active ? <Check /> : <ChevronRight />}
          </button>
        ))}
      </div>
      {pillsOnly && filtered.some(item => item.pill === 'Kombipille') && <small className="muted">EE = Ethinylestradiol</small>}
      {!filtered.length && <p role="status">Kein passender Wirkstoff.</p>}
    </>
  );
}

interface Selection {
  medicine: Medicine;
  setting: Setting;
  symptom: Symptom;
  per: Scale;
}

function StudyChoice({ medicine, setting, choose }: Pick<Selection, 'medicine' | 'setting'> & {
  choose: (next: Setting) => void;
}) {
  const options = medicine.settings.filter(item => item.cohort === setting.cohort);
  const groups = [...new Set(medicine.settings.map(item => item.cohort))];
  return (
    <>
      {groups.length > 1 && (
        <div className="segments no-print" role="group" aria-label={medicine.pill ? 'Thema' : 'Personengruppe'}>
          {groups.map(group => (
            <button type="button" key={group} aria-pressed={group === setting.cohort} onClick={() => {
              const matches = medicine.settings.filter(item => item.cohort === group);
              choose(matches.find(item => item.dose === setting.dose) ?? matches[0]!);
            }}>{group}</button>
          ))}
        </div>
      )}
      {options.length > 1 && (
        <div className="segments no-print" role="group" aria-label="Studiengruppe oder Dosis">
          {options.map(item => (
            <button type="button" key={item.id} aria-pressed={item === setting}
              onClick={() => choose(item)}>{item.label}</button>
          ))}
        </div>
      )}
    </>
  );
}

function EffectTable({ medicine, setting, symptom, per, select }: Selection & { select: (row: Symptom) => void }) {
  return (
    <div className="trial-table">
      <table>
        <caption>{medicine.name} · je {formatCount(per)} {unitFor(setting)}, gerundet</caption>
        <thead className={setting.observational ? 'long-values' : undefined}>
          <tr>
            <th scope="col">Ereignis</th>
            <th scope="col">{setting.arms?.treatment ?? <>Mit<span className="sr-only"> {medicine.name}</span></>}</th>
            <th scope="col">{setting.arms?.control ?? <>Ohne<span className="sr-only"> {medicine.name}, Placebo</span></>}</th>
            <th scope="col">Unterschied</th>
          </tr>
        </thead>
        <tbody>
          {setting.symptoms.map(row => {
            const values = comparison(medicine, setting, row, per);
            return (
              <tr className={symptom === row ? 'chosen' : ''} key={row.id}>
                <th scope="row">
                  <button type="button" aria-pressed={symptom === row} onClick={() => select(row)}>
                    {row.label}{symptom === row ? <Check /> : <ChevronRight />}
                  </button>
                </th>
                <td>{values.drug}</td>
                <td>{values.control}</td>
                <td>{values.change}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function SideEffectsPage() {
  const [params, setParams] = useSearchParams();
  const selected = resolveMedicine(params);
  const [choosing, setChoosing] = useState(false);
  const [present, setPresent] = useState(false);
  const [graphics, setGraphics] = useState(true);
  const toggle = useRef<HTMLButtonElement>(null);
  const listToggle = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const table = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!present) return;
    title.current?.focus({ preventScroll: true });
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') toggle.current?.click();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [present]);

  function pick(item: Medicine) {
    setChoosing(false);
    if (item !== selected?.medicine) {
      const keep = item.pill && selected?.medicine.pill
        ? item.settings.find(group => group.id === selected.setting.id) : undefined;
      const row = keep?.symptoms.find(entry => entry.id === selected?.symptom.id);
      setParams(medicineParams(item, keep, row, selected?.per));
    }
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function select(row: Symptom) {
    if (!selected) return;
    if (row !== selected.symptom) setParams(medicineParams(selected.medicine, selected.setting, row, selected.per));
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  return (
    <article className={'tool studies effects' + (present && selected ? ' presenting' : '')}>
      <div className="tool-head">
        <h1>{effectsTitle}</h1>
        {present && selected ? (
          <label className="check no-print">
            <input type="checkbox" checked={graphics} onChange={event => setGraphics(event.target.checked)} />
            Grafiken
          </label>
        ) : selected && (
          <button type="button" className="btn primary-btn drug-toggle no-print" ref={listToggle}
            aria-controls="drug-picker" aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>
            Wirkstoffe {choosing ? <ChevronUp /> : <ChevronDown />}
          </button>
        )}
        {selected && (
          <button type="button" ref={toggle} className="btn outline-btn" onClick={() => {
            if (present) toggle.current?.focus({ preventScroll: true });
            setChoosing(false);
            setPresent(!present);
            window.scrollTo(0, 0);
          }}>
            {present ? <><ChevronLeft />Zurück</> : <><Monitor />Gesprächsansicht</>}
          </button>
        )}
      </div>
      {!selected && <p role="alert">Diese Kombination aus Wirkstoff, Gruppe und Ereignis ist nicht verfügbar. Bitte einen Wirkstoff wählen.</p>}
      <div className="effect-workspace">
        {(!present || !selected) && (
          <aside id="drug-picker" className={'drug-picker no-print' + (choosing || !selected ? ' expanded' : '')}
            aria-label="Wirkstoffe" onKeyDown={event => {
              if (choosing && event.key === 'Escape') {
                setChoosing(false);
                listToggle.current?.focus();
              }
            }}>
            <DrugPicker active={selected?.medicine} pick={pick} />
          </aside>
        )}
        {selected && <div className="effect-content">
          <div className="effect-heading">
            <h2 tabIndex={-1} ref={title}>{selected.medicine.name}</h2>
            <div className="segments effect-scale no-print" role="group" aria-label="Bezugsgröße">
              {([100, 1000] as const).map(per => (
                <button type="button" key={per} aria-pressed={per === selected.per}
                  onClick={() => {
                    if (per !== selected.per) setParams(medicineParams(selected.medicine, selected.setting, selected.symptom, per));
                  }}>je {formatCount(per)}</button>
              ))}
            </div>
          </div>
          <div className="effect-intro">
            <StudyChoice {...selected} choose={setting => {
              if (setting === selected.setting) return;
              const retained = setting.symptoms.find(item => item.id === selected.symptom.id);
              setParams(medicineParams(selected.medicine, setting, retained, selected.per));
            }} />
          </div>
          <p className="effect-byline">{selected.medicine.pill && selected.medicine.pill + ' · '}{selected.setting.dose} · {selected.setting.period ?? noPeriod} · {selected.setting.study}</p>
          <p className="effect-group">{selected.setting.shortPopulation ?? selected.setting.population}</p>
          {selected.setting.arms && <p className="effect-arms">{selected.setting.arms.note}</p>}
          <div className="effect-layout">
            <ShowGraphics.Provider value={!present || graphics}>
              <Result {...selected} showTable={() => {
                table.current?.focus({ preventScroll: true });
                table.current?.scrollIntoView?.({ block: 'start' });
              }} />
            </ShowGraphics.Provider>
            <section className="effect-overview" ref={table} tabIndex={-1} aria-label="Nebenwirkungen im Vergleich">
              <EffectTable {...selected} select={select} />
              <p>{background(selected.setting)}</p>
              <p className="muted">{scaleNote} {limits}</p>
              <h3>Warum dieser Vergleich?</h3>
              <p>{leafletSummary}</p>
              <ExternalLink className="text-link" href={leafletStudy.url}>{leafletStudy.title} <ArrowUpRight /></ExternalLink>
            </section>
          </div>
          <section className="effect-source">
            <h3>Studiengruppe und Quellen · {checked}</h3>
            <p>{selected.setting.context}</p>
            <div className="reference-list">
              {selected.setting.sources.map(source => (
                <ExternalLink key={source.url} className="text-link" href={source.url}>{source.title} <ArrowUpRight /></ExternalLink>
              ))}
            </div>
            {selected.setting.symptoms.some(item => item.values.type === 'counts') && (
              <p className="muted">{intervalNote}{' '}
                <ExternalLink className="text-link" href={intervalSource.url}>{intervalSource.title} <ArrowUpRight /></ExternalLink>
              </p>
            )}
          </section>
          {!present && <ExportTools markdown={effectMarkdown(selected.medicine, selected.setting, selected.symptom, selected.per)}
            name={['nebenwirkungen', selected.medicine.id, selected.setting.id].join('-')}
            studyUrl={window.location.origin + window.location.pathname + '#/nebenwirkungen?' +
              medicineParams(selected.medicine, selected.setting, selected.symptom, selected.per)} />}
        </div>}
      </div>
    </article>
  );
}

function EffectFigure({ label, events, upper, amount, per, rate, magnify }: {
  label: string; events: number; upper?: number; amount: string; per: Scale; rate: boolean; magnify: boolean;
}) {
  const graphics = useContext(ShowGraphics);
  const id = useId();
  return (
    <figure className="frequency" aria-labelledby={id}>
      <figcaption id={id}>
        <span className="group-name">{label}</span>{' '}
        <span className="frequency-number">
          <strong>{amount}</strong> <span className="effect-unit">{rate ? 'je' : 'von'} {formatCount(per)}</span>{rate && ' Frauenjahre'}
          <span className="sr-only">{rate ? ' (Ereignisrate)' : ' Personen mit Ereignis'}</span>
        </span>
      </figcaption>
      {graphics && <Population circles denominator={per} events={events} upper={upper} />}
      {graphics && magnify ? (
        <div className="magnified"><Population circles denominator={1} events={events} upper={upper} />
          <span>Erster Kreis<br />vergrößert</span>
        </div>
      ) : !rate && upper === undefined && (
        <p className="remaining">{events > 0 && frequency(per - events) === formatCount(per)
          ? 'Fast ' + formatCount(per) : frequency(per - events)} ohne Ereignis</p>
      )}
    </figure>
  );
}

function Result({ medicine, setting, symptom, per, showTable }: Selection & { showTable: () => void }) {
  const f = comparison(medicine, setting, symptom, per);
  const labels = groupLabels(medicine, setting);
  const graphics = useContext(ShowGraphics);
  const rate = setting.observational === 'rate';
  const magnify = Math.max(f.icons.upper ?? f.icons.drug, f.icons.control) < 1;
  return (
    <section className="study-body effect-result" aria-label="Ausgewähltes Ereignis">
      <div className="outcome-head">
        <h3>{symptom.label}</h3>
        <button type="button" className="results-link no-print" onClick={showTable}>
          <Table2 />Tabelle{setting.symptoms.length > 1 && ' (' + setting.symptoms.length + ')'}
        </button>
      </div>
      {symptom.subgroup && <p className="subgroup">{symptom.subgroup}</p>}
      <div className="pair">
        <EffectFigure label={labels.treatment} events={f.icons.drug} upper={f.icons.upper} amount={f.drug}
          rate={rate} per={per} magnify={magnify} />
        <EffectFigure label={labels.control} events={f.icons.control} amount={f.control}
          rate={rate} per={per} magnify={magnify} />
      </div>
      {graphics && <div className="legend">
        <span><i />{rate ? 'Ereignisse' : 'Mit Ereignis'}</span>
        {!rate && <span><i />Ohne Ereignis</span>}
        {f.icons.upper !== undefined && <span className="range-key"><i />Bis zur oberen Schätzung</span>}
        <span>{rate ? '1 Kreis = 1 Ereignis' : '1 Kreis = 1 Person'} · Teilfüllung = Anteil</span>
      </div>}
      <div className="effect-reading" role="status" aria-atomic="true">
        <span className="sr-only">{setting.study} · {setting.label} · {symptom.label}. </span>
        <strong>{f.difference}</strong>
        <p>{f.description}</p>
        {f.rounding && <p>{f.rounding}</p>}
        <p>{f.nnt.caution}</p>
      </div>
      {medicine.warning && <p className="emergency">{medicine.warning}</p>}
      <p className="original-values">{f.raw} {f.range}</p>
      <Nnt note={{ ...f.nnt, caution: '' }} />
    </section>
  );
}
