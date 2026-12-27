import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import axe from 'axe-core';
import App from './App';

function visit(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

const button = (name: string) => screen.getByRole('button', { name });
const press = (name: string) => fireEvent.click(button(name));
const field = (name: string) => screen.getByRole('textbox', { name }) as HTMLInputElement | HTMLTextAreaElement;
const fill = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });
const follow = (name: string) => fireEvent.click(screen.getByRole('link', { name }));
const download = () => decodeURIComponent(screen.getByRole('link', { name: 'Markdown' }).getAttribute('href')!);

beforeEach(() => {
  document.documentElement.lang = 'de';
  vi.stubGlobal('scrollTo', vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Orientierung und Entwürfe', () => {
  it('lässt den ersten Tab-Schritt frei und setzt den Fokus erst beim Sprung zum Inhalt', () => {
    visit('/risk-builder');
    expect(document.activeElement).toBe(document.body);
    follow('Zum Inhalt');
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(document.title).toBe('Risiko erklären · von100');
  });

  it('übernimmt das Beispiel mit dem gewählten Ausgangsrisiko', () => {
    visit('/');
    press('40 von 100');
    expect(screen.getByText('12 von 100 Personen weniger')).toBeTruthy();
    follow('Beispiel anpassen');
    expect(field('Ohne Behandlung').value).toBe('40');
    expect(field('Mit Behandlung').value).toBe('28');
    expect(document.activeElement).toBe(screen.getByRole('main'));
  });

  it('bewahrt eigene Zahlen bei Navigation, Quellenbesuch und Beispielwechsel nur im laufenden Tab', () => {
    const page = visit('/risk-builder');
    press('Eigene Zahlen');
    for (const [label, value] of Object.entries({
      Ereignis: 'Testereignis', 'Ohne Behandlung': '9', 'Mit Behandlung': '2',
      Personengruppe: 'Testgruppe', Zeitraum: '3 Jahre', Quelle: 'Eigene Annahme',
      'Unsicherheit oder Hinweis (optional)': 'Keine Studiendaten',
    })) fill(label, value);
    expect(download()).toContain('Keine Studiendaten');
    follow('Wissen & Quellen');
    follow('Startseite');
    follow('Beispiel anpassen');
    expect(field('Ereignis').value).toBe('Krankenhausaufnahme');
    follow('Startseite');
    follow('Eigene Risikozahlen');
    expect(field('Ereignis').value).toBe('Testereignis');
    expect(download()).toContain('7 Personen weniger');
    press('Zurücksetzen');
    press('Abbrechen');
    expect(field('Ereignis').value).toBe('Testereignis');
    page.unmount();
    visit('/risk-builder');
    press('Eigene Zahlen');
    expect(field('Ereignis').value).toBe('');
  });

  it('zeigt die Gesprächsansicht ohne Formular und kehrt mit Escape zurück', () => {
    visit('/risk-builder');
    press('Gesprächsansicht');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Ergebnis' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(button('Gesprächsansicht'));
    expect(field('Mit Behandlung').value).toBe('7');
  });

  it('bewahrt Häufigkeiten und Gegenereignisse auch ohne Grafiken', () => {
    const { container } = visit('/risk-builder');
    press('Gesprächsansicht');
    fireEvent.click(screen.getByLabelText('Grafiken'));
    expect(container.querySelector('.population')).toBeNull();
    expect(screen.getByRole('figure', { name: /Ohne Behandlung 10 von 100/ })).toBeTruthy();
    expect(screen.getByRole('figure', { name: /Mit Behandlung 7 von 100/ })).toBeTruthy();
    expect(screen.getByText('93 ohne Ereignis')).toBeTruthy();
    press('Zur Eingabe');
    expect(container.querySelectorAll('.population')).toHaveLength(2);
  });

  it('löscht erst nach Bestätigung und nur im ausgewählten Entwurf', () => {
    visit('/risk-builder');
    fill('Mit Behandlung', '6');
    press('Eigene Zahlen');
    fill('Ereignis', 'Entwurf');
    press('Zurücksetzen');
    expect(field('Ereignis').value).toBe('Entwurf');
    press('Eingaben löschen');
    expect(field('Ereignis').value).toBe('');
    expect(document.activeElement).toBe(button('Eigene Zahlen'));
    press('Beispiel');
    expect(field('Mit Behandlung').value).toBe('6');
    follow('Startseite');
    expect(screen.queryByRole('link', { name: 'Eigene Risikozahlen' })).toBeNull();
  });

  it('behält beim Nachschlagen der Definitionen die gewählte Vergleichsoption bei', () => {
    visit('/compare');
    press('Behandlung B');
    follow('Wissen & Quellen');
    follow('Optionen vergleichen');
    expect(button('Behandlung B').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('figure', { name: /Behandlung B 8 von 100/ })).toBeTruthy();
  });
});

describe('Validierung, Darstellungen und Export', () => {
  it('interpretiert ein gelöschtes Feld nicht als Null und verhindert falsche Ergebnisse', () => {
    visit('/risk-builder');
    fill('Ohne Behandlung', '');
    expect(screen.queryByRole('figure')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Markdown' })).toBeNull();
    expect(button('Gesprächsansicht').hasAttribute('disabled')).toBe(true);
    press('Angaben prüfen');
    expect(document.activeElement).toBe(field('Ohne Behandlung'));
    fill('Ohne Behandlung', '0');
    fireEvent.click(screen.getByLabelText('Relatives Risiko ergänzen'));
    expect(download()).toContain('Nicht berechenbar');
    expect(screen.getByText('Für die Praxis · NNT für zusätzlichen Schaden')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Art des Ereignisses'), { target: { value: 'wanted' } });
    expect(download()).toContain('Mehr ist günstiger');
    expect(screen.getByText('Für die Praxis · NNT für zusätzlichen Nutzen')).toBeTruthy();
    fill('Mit Behandlung', '0');
    expect(screen.queryByText(/Für die Praxis/)).toBeNull();
  });

  it('rechnet nur exakt um und zeichnet vollständige Zeilen und den Rest getrennt', () => {
    const { container } = visit('/risk-builder');
    press('1.000');
    expect(field('Mit Behandlung').value).toBe('70');
    fill('Mit Behandlung', '43');
    press('100');
    expect(screen.getByRole('alert').textContent).toContain('nicht exakt');
    expect(field('Mit Behandlung').value).toBe('43');
    const rects = container.querySelectorAll('svg[data-count="43"] clipPath rect');
    expect(rects[0]?.getAttribute('height')).toBe('10');
    expect(rects[1]?.getAttribute('width')).toBe('30');
    expect(screen.getByText('957 ohne Ereignis')).toBeTruthy();
    fill('Mit Behandlung', '40');
    expect(screen.queryByRole('alert')).toBeNull();
    press('100');
    expect(field('Mit Behandlung').value).toBe('4');
    expect(download()).toContain('4 von 100');
  });

  it('bietet bei verweigertem Zwischenablagezugriff den aktuellen Text an', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('Verweigert')) } });
    visit('/risk-builder');
    press('Kopieren');
    const text = await screen.findByRole('textbox', { name: 'Markdown zum Kopieren' }) as HTMLTextAreaElement;
    expect(download()).toContain(text.value);
    fill('Mit Behandlung', '1');
    expect(screen.queryByRole('textbox', { name: 'Markdown zum Kopieren' })).toBeNull();
  });

  it('kopiert nur den angezeigten Export und bestätigt keine veralteten Eingaben', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    visit('/risk-builder');
    press('Kopieren');
    await screen.findByText('Markdown in die Zwischenablage kopiert.');
    expect(writeText).toHaveBeenCalledWith(download().split('charset=utf-8,')[1]);
    fill('Mit Behandlung', '4');
    expect(screen.queryByText('Markdown in die Zwischenablage kopiert.')).toBeNull();
  });

  it('verknüpft die Prüfung eines noch leeren Formulars mit dem ersten fehlenden Feld', () => {
    visit('/risk-builder');
    press('Eigene Zahlen');
    expect(field('Ereignis').getAttribute('aria-invalid')).toBe('false');
    press('Angaben prüfen');
    const event = field('Ereignis');
    expect(document.activeElement).toBe(event);
    expect(event.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(event.getAttribute('aria-describedby')!)?.textContent).toBe('Ereignis benennen.');
  });

  it('hält alle Optionen mit denselben beiden Ausgangsrisiken vergleichbar', () => {
    visit('/compare');
    expect(screen.getAllByRole('row')).toHaveLength(4);
    press('Behandlung B');
    expect(screen.getByRole('figure', { name: /Behandlung B 8 von 100/ })).toBeTruthy();
    fireEvent.click(screen.getByLabelText('NNT für Nutzen und Schaden ergänzen'));
    expect(download()).toContain('NNTH ≈ 100');
    press('Option hinzufügen');
    expect(screen.queryByRole('table')).toBeNull();
    const third = within(screen.getByRole('group', { name: 'Option 3' }));
    fireEvent.change(third.getByLabelText('Krankenhausaufnahme'), { target: { value: '6' } });
    fireEvent.change(third.getByLabelText('Übelkeit'), { target: { value: '2' } });
    expect(screen.getAllByRole('row')).toHaveLength(5);
    expect(download()).toContain('Option 3');
    expect(screen.getByRole('figure', { name: /Option 3 6 von 100/ })).toBeTruthy();
    press('Option 3 entfernen');
    expect(download()).not.toContain('Option 3');
    expect(screen.getAllByRole('row')).toHaveLength(4);
  });

  it('bindet veröffentlichte ASCEND-Werte an die richtige Gruppe, ohne editierbare Eingaben', () => {
    visit('/evidence?thema=studie');
    const cells = screen.getAllByRole('cell').map(cell => cell.textContent);
    expect(cells).toEqual(['96', '32', '85', '41', '11 Personen weniger', '9 Personen mehr']);
    expect(screen.getByRole('figure', { name: /Placebo 96 von 1.000/ })).toBeTruthy();
    press('Blutungen');
    expect(screen.getByRole('figure', { name: /ASS 41 von 1.000/ })).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByText(/314 mit ASS/).textContent).toContain('1,29 (1,09 bis 1,52)');
    expect(screen.getByText(/658 mit ASS/).textContent).toContain('0,88 (0,79 bis 0,97)');
  });
});

describe('Zugängliche Seitenstruktur', () => {
  it.each(['/', '/risk-builder', '/compare', '/evidence', '/evidence?thema=studie', '/about'])(
    'prüft Beschriftungen, ARIA und Struktur auf %s', async path => {
      visit(path);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(document.querySelectorAll('nav a[aria-current="page"]')).toHaveLength(1);
      // jsdom has no layout or paint engine. Contrast is checked separately.
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
      const audit = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(audit.violations.map(v => [v.id, v.nodes.map(node => node.target)])).toEqual([]);
    },
  );
});
