import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Bone, Check, ChevronLeft, ChevronRight, Droplet, Info,
  Monitor, Scale, Activity, CalendarCheck, Repeat2, FlaskConical, Microscope, ScanLine } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import ExportTools from '../components/ExportTools';
import ExternalLink from '../components/ExternalLink';
import IconArray, { Legend, ShowGraphics } from '../components/IconArray';
import { Question } from '../components/Results';
import Nnt from '../components/Nnt';
import { noComparison } from '../lib/nnt';
import { resolveStudy, reviewed, studyParams, topics } from '../data/studies';
import { boneGroups } from '../data/studies/bones';
import { weightGroups } from '../data/studies/weight';
import { formatCount } from '../lib/riskMath';
import { disclaimer, teachBack } from '../lib/riskText';
import { drugNote, methodNote, overlap, rounding, sourcesFor, studyFigures, studyMarkdown, terms, weightText } from '../lib/studyText';
import type { Citation, Endpoint, StudyComparison, StudyExample, Topic } from '../types/study';

const symbols = {
  typ1: Droplet, knochen: Bone, gewicht: Scale, basedow: Activity, 'gewicht-halten': Repeat2,
  'nach-denosumab': CalendarCheck, unterfunktion: FlaskConical, phpt: ScanLine, mikrokarzinom: Microscope,
};

function SourceLink({ source }: { source: Citation }) {
  return <ExternalLink className="text-link" href={source.url}>{source.title} <ArrowUpRight /></ExternalLink>;
}

interface TrialProps {
  trial: StudyComparison;
  endpoint: Endpoint;
  select: (id: string) => void;
}

function OutcomeTable({ trial, endpoint, select }: TrialProps) {
  const groups = new Map<string, Endpoint[]>();
  for (const row of trial.endpoints) {
    const period = row.period ?? trial.period;
    const group = groups.get(period);
    if (group) group.push(row);
    else groups.set(period, [row]);
  }
  return (
    <section className="trial-table">
      <h3>Alle Ergebnisse im Vergleich</h3>
      <table>
        <caption>Je {formatCount(trial.per)} Personen, gerundet{groups.size === 1 && ' · ' + trial.period}</caption>
        <thead>
          <tr><th scope="col">Ergebnis</th><th scope="col">{trial.control}</th><th scope="col">{trial.treatment}</th></tr>
        </thead>
        {Array.from(groups, ([period, rows]) => (
          <tbody key={period}>
            {groups.size > 1 && <tr><th scope="rowgroup" colSpan={3}>{period}</th></tr>}
            {rows.map(row => {
              const f = studyFigures(trial, row);
              return (
                <tr key={row.id} className={row === endpoint ? 'chosen' : ''}>
                  <th scope="row">
                    <button type="button" aria-pressed={row === endpoint} onClick={() => select(row.id)}>
                      {row.label}{row === endpoint ? <Check /> : <ChevronRight />}
                    </button>
                    {row.inconclusive && <small>Unterschied unsicher</small>}
                  </th>
                  <td>{f.a}</td><td>{f.b}{trial.design === 'trial' && <small>{f.nnt.label}</small>}</td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
      {trial.design === 'trial'
        ? <p className="small-note">NNTB: zusätzlicher Nutzen. NNTH: zusätzlicher Schaden. Rechnerische Schätzwerte für die jeweilige Gruppe und Zeit, kein Wirkungsnachweis. Teilgruppen und Unsicherheit stehen beim gewählten Ergebnis.</p>
        : <p className="small-note">Keine belastbare NNT. {trial.noNntReason}</p>}
      <p className="small-note">{overlap} {rounding}</p>
    </section>
  );
}

function TrialResult({ trial, endpoint, select }: TrialProps) {
  const values = studyFigures(trial, endpoint);
  const goal = endpoint.kind === 'goal';
  const details = useRef<HTMLDetailsElement>(null);

  // Include methods even if the uncertainty disclosure was closed on screen.
  useEffect(() => {
    const node = details.current;
    if (!node) return;
    let open = false;
    const expand = () => { open = node.open; node.open = true; };
    const restore = () => { node.open = open; };
    window.addEventListener('beforeprint', expand);
    window.addEventListener('afterprint', restore);
    return () => {
      window.removeEventListener('beforeprint', expand);
      window.removeEventListener('afterprint', restore);
    };
  }, []);
  return (
    <>
      <div className="visual-result">
        {trial.endpoints.length > 1 ? (
          <label className="picker outcome-select">
            <span aria-hidden="true">{endpoint.label}</span>
            <select aria-label="Ergebnis" value={endpoint.id} onChange={event => select(event.target.value)}>
              {trial.endpoints.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        ) : <h3>{endpoint.label}</h3>}
        {endpoint.subgroup && <p className="subgroup">Teilgruppe: {endpoint.subgroup}</p>}
        <p className="when">{values.period} · {endpoint.values.type === 'estimate' ? 'geschätzt und gerundet' : 'gerundet'}</p>
        <div className={'difference ' + values.effect}>
          <div>
            <small>{trial.treatment} gegenüber {trial.control}</small>
            <span>{values.change} je {formatCount(trial.per)}</span>
          </div>
          <span className="points">{values.points}</span>
        </div>
        {endpoint.inconclusive && <p className="limit"><Info />Der Unterschied ist statistisch nicht gesichert.</p>}
        {trial.design === 'cohort' && <p className="limit"><Info />Beobachtung, kein Nachweis einer Wirkung.</p>}
        <div className="pair">
          <IconArray label={trial.control} denominator={trial.per} events={values.a} goal={goal} />
          <IconArray label={trial.treatment} denominator={trial.per} events={values.b} goal={goal} />
        </div>
        <Legend denominator={trial.per} goal={goal} />
        {values.warning && <p className="small-note">{values.warning}</p>}
        {!values.warning && values.roundedApart && <p className="small-note">{rounding}</p>}
        {endpoint.kind === 'harm' && <p className="small-note">Unerwünschtes Ereignis. Ein zeitlicher Zusammenhang beweist keine Ursache.</p>}
        <p className="original-values">{values.original}</p>
        <Nnt note={values.nnt} />
        <SourceLink source={endpoint.source ?? trial.source} />
      </div>
      {trial.followUp?.map(note => (
        <section key={note.title} className="follow-up">
          <h3>{note.title}</h3>
          <p>{note.text}</p>
          <SourceLink source={note.source} />
        </section>
      ))}
      {trial.meanWeight && (
        <div className="mean-weight">
          <h3>Mittlere Gewichtsänderung · {trial.period}</h3>
          <p>{weightText(trial)}</p>
          <small>Geschätzte Änderung des Körpergewichts, kein Anteil von Personen. {trial.meanWeight.population}</small>
        </div>
      )}
      <details className="design-note" ref={details}>
        <summary>Wie sicher sind die Zahlen?</summary>
        <p>{endpoint.method}</p>
        <p>{endpoint.uncertainty}</p>
        {trial.meanWeight && <p>Unterschied der mittleren Gewichtsänderung: {trial.meanWeight.difference}.</p>}
        <p>{terms}</p>
        {(!values.roundedApart || values.warning) && <p>{rounding}</p>}
      </details>
    </>
  );
}

function ExamplePicker({ topic, selected, pick }: {
  topic: Topic;
  selected: StudyExample;
  pick: (example: StudyExample) => void;
}) {
  if (topic.examples.length < 2) return null;
  const bone = topic.id === 'knochen';
  const groups = bone ? boneGroups : topic.id === 'gewicht' ? weightGroups : [];
  const active = selected.design === 'trial' ? groups.find(group => group.examples.includes(selected)) : undefined;
  const choices = active?.examples ?? topic.examples;
  return (
    <div className="no-print">
      {active && (
        <div className={bone ? 'drug-switch' : 'segments population-switch'} role="group"
          aria-label={bone ? 'Wirkstoff' : 'Studiengruppe'}>
          {groups.map(group => (
            <button type="button" key={group.title} aria-pressed={group === active} onClick={() => {
              if (group === active || selected.design !== 'trial') return;
              const exact = group.examples.find(item => item.treatment === selected.treatment);
              const sameDrug = group.examples.find(item => item.treatment.split(' ')[0] === selected.treatment.split(' ')[0]);
              pick(exact ?? sameDrug ?? group.examples[0]!);
            }}>{group.title}</button>
          ))}
        </div>
      )}
      {choices.length > 1 && (
        <>
          <div className="study-list" role="group" aria-label="Beispiel wählen">
            <h2>Beispiele</h2>
            {choices.map(e => (
              <button type="button" key={e.id} aria-pressed={e === selected} onClick={() => pick(e)}>
                <span>{e.name}{' '}<small>{e.study}</small></span>{e === selected ? <Check /> : <ChevronRight />}
              </button>
            ))}
          </div>
          <label className="picker example-select">
            <span aria-hidden="true">{selected.name}</span>
            <select aria-label="Beispiel" value={selected.id} onChange={event => {
              const chosen = choices.find(item => item.id === event.target.value);
              if (chosen) pick(chosen);
            }}>
              {choices.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </label>
        </>
      )}
    </div>
  );
}

function announcement(example: StudyExample, endpoint?: Endpoint) {
  if (example.design === 'observation') return example.result;
  if (!endpoint) return '';
  const row = studyFigures(example, endpoint);
  return `${endpoint.label}. ${endpoint.subgroup ?? ''} ${row.period}, gerundet: ${example.control} ${row.a}, ${example.treatment} ${row.b} von jeweils ${formatCount(example.per)} Personen. ${row.nnt.label}. ${row.nnt.caution}`;
}

export default function StudiesPage() {
  const [params, setParams] = useSearchParams();
  const { topic, example, endpoint, invalid } = resolveStudy(params);
  const [present, setPresent] = useState(false);
  const [graphics, setGraphics] = useState(true);
  const previous = useRef(new Map<string, URLSearchParams>());
  const toggle = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const mainTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!present) return;
    mainTitle.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggle.current?.click();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [present]);

  function select(id: string) {
    if (id === endpoint?.id) return;
    setParams(studyParams(topic, example, id));
  }

  function chooseTopic(item: Topic) {
    if (!invalid) {
      if (topic === item) return;
      previous.current.set(topic.id, studyParams(topic, example, endpoint?.id));
    }
    setParams(previous.current.get(item.id) ?? studyParams(item));
  }

  function showRow(id: string) {
    select(id);
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView?.({ block: 'start' });
  }

  const observation = example.design === 'observation';
  const earlyNote = topic.id === 'typ1' || topic.id === 'basedow' || topic.id === 'nach-denosumab';
  const analysis = !observation && endpoint ? { trial: example, endpoint, select } : null;
  return (
    <article className={present ? 'tool studies presenting' : 'tool studies'}>
      <div className="tool-head">
        <h1 tabIndex={-1} ref={mainTitle}>{present ? topic.title : 'Studien aus der Endokrinologie'}</h1>
        {present && !observation && (
          <label className="check no-print">
            <input type="checkbox" checked={graphics} onChange={event => setGraphics(event.target.checked)} />
            Grafiken
          </label>
        )}
        <button type="button" ref={toggle} className="btn outline-btn" disabled={invalid && !present} onClick={() => {
          if (present) {
            toggle.current?.focus({ preventScroll: true });
            window.scrollTo(0, 0);
          }
          setPresent(!present);
        }}>
          {present ? <><ChevronLeft />Zur Auswahl</> : <><Monitor />Gesprächsansicht</>}
        </button>
      </div>
      <p className="study-disclaimer">{disclaimer}</p>
      {!present && (
        <div className="topics no-print" role="group" aria-label="Erkrankung">
          <label className="picker topic-select">
            <span aria-hidden="true">Thema: {topic.title}</span>
            <select aria-label="Thema" value={topic.id} onChange={event => {
              const chosen = topics.find(item => item.id === event.target.value);
              if (chosen) chooseTopic(chosen);
            }}>
              {topics.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
          </label>
          {topics.map(item => {
            const Symbol = symbols[item.id];
            return (
              <button key={item.id} type="button" aria-pressed={topic === item}
                onClick={() => chooseTopic(item)}>
                <Symbol />{item.title}
              </button>
            );
          })}
        </div>
      )}
      {invalid && (
        <div className="invalid-study" role="alert">
          <p>Der Link enthält eine unbekannte Auswahl. Bitte ein gültiges Beispiel wählen.</p>
          <button type="button" className="text-link" onClick={() => setParams(studyParams(topic), { replace: true })}>
            Erstes Beispiel zu {topic.title} <ArrowRight />
          </button>
        </div>
      )}
      {!invalid && (
        <>
          <p role="status" className="sr-only" aria-atomic="true">{announcement(example, endpoint)}</p>
          <div className="study-layout">
            {!present && (
              <aside className="study-choices" aria-label="Studienauswahl">
                <ExamplePicker topic={topic} selected={example} pick={item => {
                  if (item === example) return;
                  const sameDose = item.design === 'trial' && example.design === 'trial'
                    && item.treatment === example.treatment && topic.id === 'gewicht';
                  const keep = item.study === example.study || sameDose;
                  setParams(studyParams(topic, item, keep ? endpoint?.id : undefined));
                }} />
                <div className={earlyNote ? 'topic-note' : 'topic-note secondary-note'}>
                  <h2>{topic.title}</h2><p>{topic.note}</p>
                </div>
              </aside>
            )}
            <div className="study-body">
              <div className="study-label">{example.study} · {observation ? 'Ohne vergleichbare Kontrolle'
                : example.design === 'cohort' ? 'Beobachtungsstudie' : 'Randomisierte Studie'}</div>
              <h2 tabIndex={-1} ref={result}>{example.name}</h2>
              {present && earlyNote && <p className="present-note">{topic.note}</p>}
              <p className="study-population">{example.population}</p>
              {observation ? (
                <div className="observed">
                  <strong>{example.result}</strong>
                  <p>{example.followUp}</p>
                  <p>{noComparison}</p>
                  <SourceLink source={example.source} />
                </div>
              ) : analysis && (
                <ShowGraphics.Provider value={!present || graphics}>
                  <TrialResult {...analysis} />
                </ShowGraphics.Provider>
              )}
              <section className="clinical-context">
                <h3>Was bedeuten die Zahlen?</h3>
                {!earlyNote && <p className={present ? '' : 'mobile-note'}>{topic.note}</p>}
                <p>{example.context}</p>
                <p>{example.caution}</p>
                {topic.id === 'basedow' && <p>{methodNote}</p>}
                {topic.id !== 'phpt' && topic.id !== 'mikrokarzinom' && <p className="small-note">{drugNote}</p>}
              </section>
              <Question text={observation ? 'Was lässt sich aus dieser Beobachtung ableiten, und was bleibt offen?' : teachBack} />
              {analysis && analysis.trial.endpoints.length > 1 && <OutcomeTable {...analysis} select={showRow} />}
              <section className="study-sources">
                <h3>Quellen und Einordnung · {topic.reviewed ?? reviewed}</h3>
                <div className="reference-list">{sourcesFor(topic, example).map(s => <SourceLink key={s.url} source={s} />)}</div>
              </section>
              <ExportTools markdown={studyMarkdown(topic, example, endpoint)}
                studyUrl={window.location.origin + window.location.pathname + '#/studien?' + studyParams(topic, example, endpoint?.id)}
                name={[example.id, endpoint?.id].filter(Boolean).join('-')} />
            </div>
          </div>
          {!present && (
            <div className="study-more no-print">
              <Link className="text-link" to="/evidence?thema=studie">ASS bei Diabetes · ASCEND <ArrowRight /></Link>
              <Link className="text-link" to="/evidence">Wissen & Quellen <ArrowRight /></Link>
            </div>
          )}
        </>
      )}
    </article>
  );
}
