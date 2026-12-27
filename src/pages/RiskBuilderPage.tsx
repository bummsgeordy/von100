import FormField, { ContextFields, DirectionField, GroupSize } from '../components/FormField';
import IconArray, { Legend } from '../components/IconArray';
import Workspace, { type Draft } from '../components/Workspace';
import ExportTools from '../components/ExportTools';
import { Context, Difference, Question, SourceNote } from '../components/Results';
import { clinicalText, relativeText, validateScenario } from '../lib/riskMath';
import { buildMarkdownExport, buildPlainLanguageText, clinicalCaveat, directionLabel, teachBack } from '../lib/riskText';
import { convertScenario } from '../lib/rescale';
import type { RiskScenario, RiskTone } from '../types/risk';

export default function RiskBuilderPage({ draft }: { draft: Draft<RiskScenario> }) {
  const { current: s, change, demo } = draft;
  const { errors, metrics: m } = validateScenario(s);
  const editor = (
    <>
      <FormField label="Ereignis" value={s.event} error={errors.event} placeholder="z. B. Krankenhausaufnahme"
        onChange={event => change({ event })} />
      <DirectionField value={s.direction} onChange={direction => change({ direction })} />
      <GroupSize value={s} convert={convertScenario} change={change} />
      <div className="count-fields">
        <FormField label={s.baselineLabel.trim() || 'Erste Gruppe'} value={s.baselineEvents} count
          error={errors.baselineEvents} onChange={baselineEvents => change({ baselineEvents })} />
        <FormField label={s.interventionLabel.trim() || 'Zweite Gruppe'} value={s.interventionEvents} count
          error={errors.interventionEvents} onChange={interventionEvents => change({ interventionEvents })} />
      </div>
      <details>
        <summary>Gruppen benennen</summary>
        <div className="fields">
          <FormField label="Erste Gruppe" value={s.baselineLabel} error={errors.baselineLabel}
            onChange={baselineLabel => change({ baselineLabel })} />
          <FormField label="Zweite Gruppe" value={s.interventionLabel} error={errors.interventionLabel}
            onChange={interventionLabel => change({ interventionLabel })} />
        </div>
      </details>
      <ContextFields value={s} change={change} demo={demo} errors={errors} />
      <label className="field">Formulierung
        <select value={s.tone} onChange={e => change({ tone: e.target.value as RiskTone })}>
          <option value="neutral">Sachlich</option>
          <option value="kurz">Kurz</option>
          <option value="gespraech">Im Gespräch</option>
        </select>
      </label>
      <label className="check"><input type="checkbox" checked={s.showRelativeRisk}
        onChange={e => change({ showRelativeRisk: e.target.checked })} />Relatives Risiko ergänzen</label>
    </>
  );

  return (
    <Workspace title="Risiko erklären" intro="Wie häufig tritt ein Ereignis in zwei vergleichbaren Gruppen im selben Zeitraum auf?"
      draft={draft} editor={editor} errors={errors}>
      {m && (
        <>
          <h2>{s.event} <small className="direction">{directionLabel(s.direction)}</small></h2>
          <Context value={s} />
          <div className="pair">
            <IconArray label={s.baselineLabel} events={m.baseline} denominator={s.denominator} />
            <IconArray label={s.interventionLabel} events={m.intervention} denominator={s.denominator} />
          </div>
          <Legend denominator={s.denominator} />
          <div role="status" aria-atomic="true">
            <Difference metrics={m} />
            <p>{buildPlainLanguageText(s)}</p>
          </div>
          {s.showRelativeRisk && <p className="relative-note"><strong>Relatives Risiko</strong> · {relativeText(m)}</p>}
          <Question text={teachBack} />
          <SourceNote value={s} />
          {m.nntOrNnh !== null && (
            <details className="no-print">
              <summary>Für die Praxis · NNT für {m.effect === 'benefit' ? 'zusätzlichen Nutzen' : 'zusätzlichen Schaden'}</summary>
              <p><strong>{clinicalText(m)}</strong> · {s.timeframe}</p>
              <p>{clinicalCaveat}</p>
            </details>
          )}
          <ExportTools markdown={buildMarkdownExport(s)} name="risiko" />
        </>
      )}
    </Workspace>
  );
}
