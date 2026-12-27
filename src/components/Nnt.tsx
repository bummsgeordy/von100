import type { nntNote } from '../lib/nnt';

export default function Nnt({ note }: { note: ReturnType<typeof nntNote> }) {
  return (
    <div className="nnt">
      <div><strong>{note.label}</strong> {note.meaning}</div>
      <div>{note.comparison}</div>
      <div>{note.population}</div>
      <div>{note.baseline}</div>
      {note.caution && <div className="nnt-limit">{note.caution}</div>}
    </div>
  );
}
