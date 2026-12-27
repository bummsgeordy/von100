import { useRef, useState } from 'react';
import { Check, Copy, Download, Printer } from 'lucide-react';

export default function ExportTools({ markdown, name }: { markdown: string; name: string }) {
  const [status, setStatus] = useState<{ text: string; success: boolean }>();
  const manual = useRef<HTMLTextAreaElement>(null);
  const current = status?.text === markdown ? status : undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setStatus({ text: markdown, success: true });
    } catch {
      setStatus({ text: markdown, success: false });
      requestAnimationFrame(() => { manual.current?.focus(); manual.current?.select(); });
    }
  }

  return (
    <div className="export no-print">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn outline-btn" onClick={() => window.print()}>
          <Printer />Drucken
        </button>
        <button type="button" className="btn outline-btn" onClick={copy}>
          {current?.success ? <Check /> : <Copy />} {current?.success ? 'Kopiert' : 'Kopieren'}
        </button>
        <a className="btn outline-btn" download={`von100-${name}.md`}
          href={`data:text/markdown;charset=utf-8,${encodeURIComponent(markdown)}`}>
          <Download />Markdown
        </a>
      </div>
      <div role="status" className="text-sm">
        {current?.success ? 'Markdown in die Zwischenablage kopiert.' :
          current ? 'Automatisches Kopieren ist blockiert. Der Text kann hier manuell kopiert werden.' : null}
      </div>
      {current && !current.success && (
        <textarea readOnly aria-label="Markdown zum Kopieren" rows={8} ref={manual} value={markdown} />
      )}
    </div>
  );
}
