import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import Nnt from '../components/Nnt';
import { inputNnt } from '../lib/nnt';
import FormField, { ContextFields, DirectionField, GroupSize } from '../components/FormField';
import IconArray, { Legend } from '../components/IconArray';
import { Context, Difference, Question, SourceNote } from '../components/Results';
import Workspace, { useCompactLayout, type Draft } from '../components/Workspace';
import ExportTools from '../components/ExportTools';
import { clinicalText, differenceText, formatCount, validateComparison } from '../lib/riskMath';
import { buildComparisonExport, clinicalCaveat, directionLabel, noBalance, preferenceQuestion } from '../lib/riskText';
import { convertComparison } from '../lib/rescale';
import { outcomeKeys, type OutcomeKey, type RiskComparison,
  type RiskComparisonOption, type RiskOutcome } from '../types/risk';

export default function CompareOptionsPage({ draft }: { draft: Draft<RiskComparison> }) {
  const { current: c, change, demo } = draft;
  const { errors, results } = validateComparison(c);
  const compact = useCompactLayout();
  const [outcome, setOutcome] = useState<OutcomeKey>('primary');
  const active = c.options.find(option => option.id === c.selectedId)?.id ?? c.options[0]?.id;

  function editOutcome(key: OutcomeKey, update: Partial<RiskOutcome>) {
    change({ outcomes: { ...c.outcomes, [key]: { ...c.outcomes[key], ...update } } });
  }

  function editOption(id: number, patch: Partial<RiskComparisonOption>) {
    change({ options: c.options.map(option => option.id === id ? { ...option, ...patch } : option) });
  }

  function addOption() {
    const id = Math.max(...c.options.map(option => option.id)) + 1;
    change({
      options: [...c.options, { id, name: `Option ${id}`, events: { primary: '', secondary: '' } }],
      selectedId: id,
    });
  }

  function removeOption(id: number) {
    const options = c.options.filter(option => option.id !== id);
    if (options.length >= 2) change({ options, selectedId: active === id ? options[0]!.id : active });
  }

  const editor = (
    <>
      <GroupSize value={c} convert={convertComparison} change={change} />
      <FormField label="Gemeinsame Vergleichsgruppe" value={c.baselineLabel} error={errors.baselineLabel}
        onChange={baselineLabel => change({ baselineLabel })} />
      {outcomeKeys.map((key, index) => {
        const row = c.outcomes[key];
        return (
          <fieldset className="outcome-editor" key={key}>
            <legend>Ereignis {index + 1} · {c.baselineLabel.trim() || 'Vergleichsgruppe'}</legend>
            <div className="event-fields">
              <FormField label="Bezeichnung" value={row.event} error={errors[key]}
                placeholder={index ? 'z. B. Übelkeit' : 'z. B. Krankenhausaufnahme'}
                onChange={event => editOutcome(key, { event })} />
              <FormField label="Anzahl" count value={row.baselineEvents} error={errors[`base-${key}`]}
                onChange={baselineEvents => editOutcome(key, { baselineEvents })} />
            </div>
            <DirectionField value={row.direction} onChange={direction => editOutcome(key, { direction })} />
          </fieldset>
        );
      })}
      {c.options.map((option, index) => (
        <fieldset key={option.id} className="outcome-editor">
          <legend>Option {index + 1}</legend>
          <div className="option-title">
            <FormField label="Name" value={option.name} error={errors[`name-${option.id}`]}
              onChange={name => editOption(option.id, { name })} />
            {c.options.length > 2 && (
              <button type="button" className="icon-btn" title="Option entfernen" aria-label={`Option ${index + 1} entfernen`}
                onClick={() => removeOption(option.id)}>
                <Trash2 />
              </button>
            )}
          </div>
          <div className="count-fields">
            {outcomeKeys.map((key, i) => (
              <FormField key={key} label={c.outcomes[key].event.trim() || `Ereignis ${i + 1}`}
                count value={option.events[key]} error={errors[`${key}-${option.id}`]}
                onChange={value => editOption(option.id, { events: { ...option.events, [key]: value } })} />
            ))}
          </div>
        </fieldset>
      ))}
      <button type="button" className="btn outline-btn" onClick={addOption}><Plus />Option hinzufügen</button>
      <ContextFields value={c} change={change} demo={demo} errors={errors} />
      <label className="check"><input type="checkbox" checked={c.showClinical}
        onChange={e => change({ showClinical: e.target.checked })} />NNT für Nutzen und Schaden ergänzen</label>
    </>
  );

  const summary = results && (
    <>
      <div className="summary">
        <table>
          <caption>Personen mit Ereignis je {formatCount(c.denominator)} · {c.timeframe}</caption>
          <thead>
            <tr>
              <th scope="col">Gruppe</th>
              {results.map(row => <th key={row.key} scope="col">
                {row.event} <small className="direction">{directionLabel(row.direction)}</small>
              </th>)}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{c.baselineLabel}</th>
              {results.map(row => <td key={row.key}>{formatCount(row.options[0]!.metrics.baseline)}</td>)}
            </tr>
            {c.options.map((option, i) => (
              <tr key={option.id}>
                <th scope="row">{option.name}</th>
                {results.map(row => {
                  const m = row.options[i]!.metrics;
                  return (
                    <td key={row.key}>
                      {formatCount(m.intervention)}{' '}
                      <span className={m.effect}>{differenceText(m.absoluteDifference)}</span>
                      {c.showClinical && clinicalText(m) && <small> {clinicalText(m)}</small>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted text-sm">{noBalance}</p>
      {c.showClinical && <p className="muted text-sm">{clinicalCaveat}</p>}
    </>
  );

  return (
    <Workspace title="Optionen vergleichen" draft={draft} editor={editor} errors={errors}
      intro="Welche Vorteile und Nachteile haben die Optionen gegenüber derselben Vergleichsgruppe?">
      {results && (
        <>
          <h2 className="comparison-title">Nutzen und Schaden</h2>
          <Context value={c} />
          {!compact && summary}
          <div className="option-picker no-print" role="group" aria-label="Grafik für">
            {c.options.map(option => (
              <button type="button" key={option.id} aria-pressed={option.id === active}
                onClick={() => change({ selectedId: option.id })}>{option.name}</button>
            ))}
          </div>
          <div className="outcome-picker no-print" role="group" aria-label="Ereignis für die Grafik">
            {results.map(row => {
              const { metrics } = row.options.find(option => option.id === active)!;
              const delta = metrics.absoluteDifference;
              return (
                <button key={row.key} type="button" aria-pressed={outcome === row.key}
                  onClick={() => setOutcome(row.key)}>
                  <Check aria-hidden="true" />
                  <span>{row.event}</span>{' '}
                  <span className={metrics.effect}>
                    <span aria-hidden="true">{delta > 0 ? '+' : ''}{formatCount(delta)}</span>
                    <span className="sr-only">{differenceText(delta)}</span> je {formatCount(c.denominator)}
                  </span>
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {results.map(row => {
              const { name, metrics: m } = row.options.find(option => option.id === active)!;
              return (
                <section key={row.key} className="outcome-result" data-active={row.key === outcome}>
                  <h3><span>{row.event}</span> <small className="direction">{directionLabel(row.direction)}</small></h3>
                  <div className="pair">
                    <IconArray label={c.baselineLabel} events={m.baseline} denominator={c.denominator} />
                    <IconArray label={name} events={m.intervention} denominator={c.denominator} />
                  </div>
                  <Legend denominator={c.denominator} />
                  <Difference metrics={m} />
                  {c.showClinical && <Nnt note={inputNnt(c, m, name)} />}
                </section>
              );
            })}
          </div>
          {compact && summary}
          <Question text={preferenceQuestion} />
          <SourceNote value={c} />
          <ExportTools markdown={buildComparisonExport(c)} name="vergleich" />
        </>
      )}
    </Workspace>
  );
}
