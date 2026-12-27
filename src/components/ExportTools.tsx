import { useRef, useState } from 'react';
import { Check, Copy, Download, Link2, Printer } from 'lucide-react';

interface Props {
  markdown: string;
  name: string;
  studyUrl?: string;
}

export default function ExportTools({ markdown, name, studyUrl }: Props) {
  const [status, setStatus] = useState<{ text: string; success: boolean }>();
  const manual = useRef<HTMLTextAreaElement>(null);
  const current = status && (status.text === markdown || status.text === studyUrl) ? status : undefined;
  const format = current?.text === markdown ? 'Markdown' : 'Studienlink';

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus({ text, success: true });
    } catch {
      setStatus({ text, success: false });
      requestAnimationFrame(() => { manual.current?.focus(); manual.current?.select(); });
    }
  }

  return (
    <div className="export no-print">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn outline-btn" onClick={() => window.print()}>
          <Printer />Drucken
        </button>
        <button type="button" className="btn outline-btn" onClick={() => copy(markdown)}>
          {current?.success && current.text === markdown ? <><Check /> Kopiert</> : <><Copy /> Kopieren</>}
        </button>
        <a className="btn outline-btn" download={`von100-${name}.md`}
          href={`data:text/markdown;charset=utf-8,${encodeURIComponent(markdown)}`}>
          <Download />Markdown
        </a>
        {studyUrl && (
          <button type="button" className="btn outline-btn" onClick={() => copy(studyUrl)}>
            {current?.success && current.text === studyUrl ? <Check /> : <Link2 />} Studienlink kopieren
          </button>
        )}
      </div>
      <div role="status" className="text-sm">
        {current?.success ? format + ' in die Zwischenablage kopiert.' :
          current ? 'Automatisches Kopieren ist blockiert. Der Text kann hier manuell kopiert werden.' : null}
      </div>
      {current && !current.success && (
        <textarea readOnly aria-label={format + ' zum Kopieren'} rows={current.text === markdown ? 8 : 3} ref={manual} value={current.text} />
      )}
    </div>
  );
}
