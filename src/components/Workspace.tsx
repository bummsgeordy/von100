import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ChevronLeft, Monitor, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ShowValidation } from './FormField';
import ToolDialog from './ToolDialog';
import { ShowGraphics } from './IconArray';

const compactQuery = '(max-width: 880px)';

function watchWidth(notify: () => void) {
  const media = window.matchMedia?.(compactQuery);
  media?.addEventListener('change', notify);
  return () => media?.removeEventListener('change', notify);
}

function isCompact() {
  return window.matchMedia?.(compactQuery).matches ?? false;
}

export function useCompactLayout() {
  return useSyncExternalStore(watchWidth, isCompact);
}

export function useDraft<T>(example: T, empty: T) {
  const [demo, setDemo] = useState(true);
  const [sample, setSample] = useState(example);
  const [custom, setCustom] = useState(empty);
  const current = demo ? sample : custom;
  const setCurrent = demo ? setSample : setCustom;
  return {
    demo, setDemo, current, hasCustom: custom !== empty,
    change: (update: Partial<T>) => setCurrent({ ...current, ...update }),
    reset: () => setCurrent(demo ? example : empty),
    dirty: current !== (demo ? example : empty),
    loadExample: (value: T) => { setDemo(true); setSample(value); },
  };
}

export type Draft<T> = ReturnType<typeof useDraft<T>>;

interface Props<T> {
  title: string;
  intro: string;
  draft: Draft<T>;
  editor: ReactNode;
  children: ReactNode;
  errors: Record<string, string>;
}

export default function Workspace<T>({ title, intro, draft, editor, children, errors }: Props<T>) {
  const { demo, setDemo, reset, dirty } = draft;
  const compact = useCompactLayout();
  const [editing, setEditing] = useState(false);
  const [present, setPresent] = useState(false);
  const [graphics, setGraphics] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [revision, setRevision] = useState(0);
  const toggle = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLElement>(null);
  const sourceToggle = useRef<HTMLButtonElement>(null);
  const valid = Object.keys(errors).length === 0;
  useEffect(() => {
    if (!present) return;
    result.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    const exit = (event: KeyboardEvent) => {
      if (event.key === 'Escape') toggle.current?.click();
    };
    document.addEventListener('keydown', exit);
    return () => document.removeEventListener('keydown', exit);
  }, [present]);
  useEffect(() => {
    if (!compact) setEditing(false);
  }, [compact]);

  function edit() {
    setEditing(true);
    setConfirm(false);
  }

  const fields = (
    <form className="editor" noValidate onSubmit={event => {
      event.preventDefault();
      const field = event.currentTarget.querySelector<HTMLElement>('[data-error]');
      if (field) {
        setSubmitted(true);
        const details = field.closest('details');
        if (details) details.open = true;
        field.focus();
      } else if (compact) {
        setEditing(false);
        window.scrollTo(0, 0);
      } else {
        result.current?.focus({ preventScroll: true });
        result.current?.scrollIntoView?.({ block: 'start' });
      }
    }}>
      <div className="editor-body">
        <div className="flex items-center justify-between gap-2">
          <div className="segments" role="group" aria-label="Datengrundlage">
            {[true, false].map(choice => (
              <button type="button" key={String(choice)} aria-pressed={demo === choice}
                ref={demo === choice ? sourceToggle : undefined}
                onClick={() => { setDemo(choice); setConfirm(false); setSubmitted(false); }}>
                {choice ? 'Beispiel' : 'Eigene Zahlen'}
              </button>
            ))}
          </div>
          <button type="button" className="icon-btn" disabled={!dirty} aria-label="Zurücksetzen"
            title="Zurücksetzen" aria-expanded={confirm} onClick={() => setConfirm(!confirm)}>
            <RotateCcw />
          </button>
        </div>
        {confirm && (
          <div className="confirm">
            <p>{demo ? 'Beispiel zurücksetzen?' : 'Eigene Angaben in diesem Werkzeug löschen?'}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn outline-btn" onClick={() => {
                setConfirm(false); sourceToggle.current?.focus();
              }}>Abbrechen</button>
              <button type="button" className="btn primary-btn" onClick={() => {
                reset(); setConfirm(false); setSubmitted(false); setRevision(revision + 1);
                sourceToggle.current?.focus();
              }}>{demo ? 'Beispiel zurücksetzen' : 'Eingaben löschen'}</button>
            </div>
          </div>
        )}
        <p className="muted text-sm">
          {demo ? 'Fiktive Zahlen zum Ausprobieren. Keine Studiendaten.' : 'Nur Gruppenwerte. Bitte keine persönlichen Daten eingeben.'}
        </p>
        <ShowValidation.Provider value={submitted}>
          <div className="fields" key={String(demo) + revision}>{editor}</div>
        </ShowValidation.Provider>
      </div>
      <button type="submit" className="btn primary-btn jump-result">{valid ? 'Zum Ergebnis' : 'Angaben prüfen'}</button>
    </form>
  );
  return (
    <div className={present ? 'tool calculator presenting' : 'tool calculator'}>
      <div className="tool-head">
        <h1 className={present ? 'max-sm:sr-only' : undefined}>{title}</h1>
        {compact && !present && (
          <button type="button" className="btn primary-btn" aria-haspopup="dialog" onClick={edit}>
            <SlidersHorizontal />Zahlen ändern
          </button>
        )}
        {present && (
          <label className="check no-print">
            <input type="checkbox" checked={graphics} onChange={event => setGraphics(event.target.checked)} />
            Grafiken
          </label>
        )}
        <button ref={toggle} className="btn outline-btn" type="button" disabled={!valid}
          onClick={() => {
            if (present) {
              window.scrollTo(0, 0);
              toggle.current?.focus({ preventScroll: true });
            }
            setPresent(!present);
            setConfirm(false);
          }}>
          {present ? <><ChevronLeft />{compact ? 'Zurück' : 'Zur Eingabe'}</> : <><Monitor />Gesprächsansicht</>}
        </button>
      </div>
      {!present && <p className="intro">{intro}</p>}
      <div className="workspace">
        {!present && (
          compact ? editing && (
            <ToolDialog title={title} close={() => setEditing(false)}>{fields}</ToolDialog>
          ) : fields
        )}
        <section className="result" aria-label="Ergebnis" ref={result} tabIndex={-1}>
          {valid ? (
            <ShowGraphics.Provider value={!present || graphics}>{children}</ShowGraphics.Provider>
          ) : !dirty && !demo ? (
            <div className="empty" role="status">
              <h2>Dein Ergebnis</h2>
              <p>Trage die Anzahl der Personen mit dem Ereignis ein. Vergleiche dabei gleich große Gruppen im selben Zeitraum.</p>
            </div>
          ) : (
            <div className="empty" role="status">
              <h2>Bitte prüfe deine Angaben</h2>
              <p>Für den Vergleich fehlen noch gültige Angaben. Die Auswertung erscheint, sobald alles vollständig ist.</p>
              <ul>{[...new Set(Object.values(errors))].map(message => <li key={message}>{message}</li>)}</ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
