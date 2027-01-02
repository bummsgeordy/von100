import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Monitor, Pill, Search, Table2, X } from 'lucide-react';
import ToolDialog from '../components/ToolDialog';
import ExportTools from '../components/ExportTools';
import ExternalLink from '../components/ExternalLink';
import IconArray, { Legend, ShowGraphics } from '../components/IconArray';
import Nnt from '../components/Nnt';
import { checked, intervalSource, leafletStudy, medicines, medicineParams, resolveMedicine,
  type Medicine, type Setting, type Symptom } from '../data/medicines';
import { background, comparison, effectMarkdown, emergency, intervalNote, leafletSummary,
  limits, noPeriod, scaleNote } from '../lib/sideEffects';
import { formatCount } from '../lib/riskMath';

function DrugPicker({ active, pick }: { active?: Medicine; pick: (item: Medicine) => void }) {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const normalize = (s: string) => s.toLowerCase().replace(/[-\s]/g, '');
  const filtered = medicines.filter(item =>
    [item.name, item.aliases].some(term => term && normalize(term).includes(normalize(query))));
  return (
    <>
      <div className="library-search">
        <Search />
        <input ref={input} type="search" aria-label="Wirkstoff suchen" placeholder="Wirkstoff suchen"
          value={query} onChange={event => setQuery(event.target.value)} />
        {query && <button type="button" aria-label="Suche löschen" title="Suche löschen"
          onClick={() => { setQuery(''); input.current?.focus(); }}><X /></button>}
      </div>
      <div className="dialog-scroll">
        <div className="topics drug-list">
          {filtered.map(item => (
            <button type="button" key={item.id} aria-pressed={item === active} onClick={() => pick(item)}>
              {item.name}{item === active ? <Check /> : <ChevronRight />}
            </button>
          ))}
        </div>
        {!filtered.length && <p role="status">Kein passender Wirkstoff.</p>}
      </div>
    </>
  );
}

interface Selection {
  medicine: Medicine;
  setting: Setting;
  symptom: Symptom;
}

function StudyChoice({ medicine, setting, choose }: Pick<Selection, 'medicine' | 'setting'> & {
  choose: (next: Setting) => void;
}) {
  const options = medicine.settings.filter(item => item.cohort === setting.cohort);
  const groups = [...new Set(medicine.settings.map(item => item.cohort))];
  return (
    <>
      {groups.length > 1 && (
        <div className="segments no-print" role="group" aria-label="Personengruppe">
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

function EffectTable({ medicine, setting, symptom, select }: Selection & { select: (row: Symptom) => void }) {
  return (
    <div className="trial-table">
      <table>
        <caption>{medicine.name} · je {formatCount(setting.per)} Personen, gerundet</caption>
        <thead>
          <tr>
            <th scope="col">Ereignis</th>
            <th scope="col">Mit<span className="sr-only"> {medicine.name}</span></th>
            <th scope="col">Ohne<span className="sr-only"> {medicine.name}, Placebo</span></th>
            <th scope="col">Unterschied</th>
          </tr>
        </thead>
        <tbody>
          {setting.symptoms.map(row => {
            const values = comparison(medicine, setting, row);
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
    if (item !== selected?.medicine) setParams(medicineParams(item));
    window.scrollTo(0, 0);
  }

  function select(row: Symptom) {
    if (!selected) return;
    if (row !== selected.symptom) setParams(medicineParams(selected.medicine, selected.setting, row));
    title.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  const chooser = (
    <button type="button" className="btn primary-btn" aria-haspopup="dialog" onClick={() => setChoosing(true)}>
      <Pill />Wirkstoff wählen
    </button>
  );

  return (
    <article className={'tool studies effects' + (present && selected ? ' presenting' : '')}>
      <div className="tool-head">
        <h1>Nebenwirkungen</h1>
        {present && selected ? (
          <label className="check no-print">
            <input type="checkbox" checked={graphics} onChange={event => setGraphics(event.target.checked)} />
            Grafiken
          </label>
        ) : chooser}
        {selected && (
          <button type="button" ref={toggle} className="btn outline-btn" onClick={() => {
            if (present) toggle.current?.focus({ preventScroll: true });
            setPresent(!present);
            window.scrollTo(0, 0);
          }}>
            {present ? <><ChevronLeft />Zurück</> : <><Monitor />Gesprächsansicht</>}
          </button>
        )}
      </div>
      {choosing && (
        <ToolDialog title="Wirkstoff wählen" close={() => setChoosing(false)}>
          <DrugPicker active={selected?.medicine} pick={pick} />
        </ToolDialog>
      )}
      {!selected ? (
        <p role="alert">Diese Kombination aus Wirkstoff, Gruppe und Ereignis ist nicht verfügbar. Bitte einen Wirkstoff wählen.</p>
      ) : (
        <>
          <div className="effect-intro">
            <h2 tabIndex={-1} ref={title}>{selected.medicine.name}</h2>
            <StudyChoice {...selected} choose={setting => {
              if (setting === selected.setting) return;
              const retained = setting.symptoms.find(item => item.id === selected.symptom.id);
              setParams(medicineParams(selected.medicine, setting, retained));
            }} />
          </div>
          <p className="effect-byline">{selected.setting.dose} · {selected.setting.period ?? noPeriod} · {selected.setting.study}</p>
          <p className="effect-group">{selected.setting.shortPopulation ?? selected.setting.population}</p>
          <div className="effect-layout">
            <ShowGraphics.Provider value={!present || graphics}>
              <Result {...selected} showTable={() => {
                table.current?.focus({ preventScroll: true });
                table.current?.scrollIntoView?.({ block: 'start' });
              }} />
            </ShowGraphics.Provider>
            <section className="effect-overview" ref={table} tabIndex={-1} aria-label="Nebenwirkungen im Vergleich">
              <EffectTable {...selected} select={select} />
              <p>{background}</p>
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
          {!present && <ExportTools markdown={effectMarkdown(selected.medicine, selected.setting, selected.symptom)}
            name={['nebenwirkungen', selected.medicine.id, selected.setting.id].join('-')}
            studyUrl={window.location.origin + window.location.pathname + '#/nebenwirkungen?' +
              medicineParams(selected.medicine, selected.setting, selected.symptom)} />}
        </>
      )}
    </article>
  );
}

function Result({ medicine, setting, symptom, showTable }: Selection & { showTable: () => void }) {
  const f = comparison(medicine, setting, symptom);
  return (
    <section className="study-body effect-result" aria-label="Ausgewähltes Ereignis">
      <div className="outcome-head">
        <h3>{symptom.label}</h3>
        <button type="button" className="results-link no-print" onClick={showTable}>
          <Table2 />Tabelle ({setting.symptoms.length})
        </button>
      </div>
      {symptom.subgroup && <p className="subgroup">{symptom.subgroup}</p>}
      <div className="pair">
        <IconArray label={'Mit ' + medicine.name} denominator={setting.per} events={f.icons.drug} />
        <IconArray label="Ohne (Placebo)" denominator={setting.per} events={f.icons.control} />
      </div>
      <Legend denominator={setting.per} rounded />
      <div className="effect-reading" role="status" aria-atomic="true">
        <span className="sr-only">{setting.study} · {setting.label} · {symptom.label}. </span>
        <strong>{f.difference}</strong>
        <p>{f.description}</p>
        {f.rounding && <p>{f.rounding}</p>}
        <p>{f.nnt.caution}</p>
      </div>
      {medicine.id === 'ramipril' && <p className="emergency">{emergency}</p>}
      <p className="original-values">{f.raw} {f.range}</p>
      <Nnt note={{ ...f.nnt, caution: '' }} />
    </section>
  );
}
