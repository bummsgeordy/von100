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
  // jsdom does not implement native modal dialogs or focus restoration.
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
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
    expect(screen.getByText('NNTB ≈ 9')).toBeTruthy();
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
    expect(screen.getByText('NNTH ≈ 15')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Art des Ereignisses'), { target: { value: 'wanted' } });
    expect(download()).toContain('Mehr ist günstiger');
    expect(screen.getByText('NNTB ≈ 15')).toBeTruthy();
    expect(download()).toContain('NNTB ≈ 15');
    fill('Mit Behandlung', '0');
    expect(screen.getByText('Keine endliche NNT')).toBeTruthy();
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
    expect(download()).toContain('NNTH ≈ 100');
    expect(document.querySelectorAll('.nnt')).toHaveLength(2);
    fireEvent.click(screen.getByLabelText('NNT für Nutzen und Schaden ergänzen'));
    expect(document.querySelector('.nnt')).toBeNull();
    expect(download()).not.toContain('NNTH');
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
    expect(screen.getByText('NNTB ≈ 92')).toBeTruthy();
    expect(document.querySelector('.nnt')?.textContent).toContain('ASS gegenüber Placebo');
    press('Blutungen');
    expect(screen.getByText('NNTH ≈ 113')).toBeTruthy();
    expect(screen.getByRole('figure', { name: /ASS 41 von 1.000/ })).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByText(/314 mit ASS/).textContent).toContain('1,29 (1,09 bis 1,52)');
    expect(screen.getByText(/658 mit ASS/).textContent).toContain('0,88 (0,79 bis 0,97)');
  });
});

describe('Mobile Rechner', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }));
  });

  it('startet mit dem Ergebnis und führt nach Korrektur zurück zur aktualisierten Grafik', () => {
    visit('/risk-builder');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getAllByRole('figure')).toHaveLength(2);
    button('Zahlen ändern').focus();
    press('Zahlen ändern');
    fill('Mit Behandlung', '');
    press('Angaben prüfen');
    expect(document.activeElement).toBe(field('Mit Behandlung'));
    expect(screen.queryByRole('figure')).toBeNull();
    fill('Mit Behandlung', '5');
    press('Zum Ergebnis');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(button('Zahlen ändern'));
    expect(screen.getByRole('figure', { name: /Mit Behandlung 5 von 100/ })).toBeTruthy();
    expect(screen.getByText('NNTB ≈ 20')).toBeTruthy();
  });

  it('behält Ereignis und Option beim Ändern der Gruppengröße und im Gespräch bei', () => {
    visit('/compare');
    const active = () => document.querySelector('.outcome-result[data-active=true]')!;
    expect(active().compareDocumentPosition(screen.getByRole('table')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    press('Behandlung B');
    press('Gesprächsansicht');
    press('Übelkeit 1 Person mehr je 100');
    expect(active().textContent).toContain('NNTH ≈ 100');
    press('Zurück');
    press('Zahlen ändern');
    press('1.000');
    press('Zum Ergebnis');
    expect(button('Übelkeit 10 Personen mehr je 1.000').getAttribute('aria-pressed')).toBe('true');
    expect(active().textContent).toContain('Behandlung B 30 von 1.000');
    expect(active().textContent).toContain('NNTH ≈ 100');
    expect(download()).toContain('Krankenhausaufnahme');
    expect(download()).toContain('Übelkeit');
  });
});

describe('Studien in der Sprechstunde', () => {
  const dialog = () => within(screen.getByRole('dialog'));

  it('öffnet die neue Themenauswahl auch auf kleinen Bildschirmen mit der passenden Teilgruppe', () => {
    visit('/studien');
    expect(screen.queryByRole('combobox')).toBeNull();
    press('Studie wählen');
    fireEvent.click(dialog().getByRole('button', { name: /Nebenschilddrüsen/ }));
    fireEvent.click(dialog().getByRole('button', { name: /Milder primärer Hyperparathyreoidismus/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.querySelector('.nnt')?.textContent).toContain('128 Personen');
    expect(download()).toContain('21 von 64');
    expect(download()).not.toContain('Teplizumab');
  });

  it('findet eine Untergruppe direkt und behält die Auswahl beim Schließen', () => {
    visit('/studien?thema=nach-denosumab');
    button('Studie wählen').focus();
    press('Studie wählen');
    const search = dialog().getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'xyz123' } });
    expect(dialog().getByRole('status').textContent).toContain('Keine passenden Studien');
    fireEvent.change(search, { target: { value: 'huftbruch ab 75' } });
    fireEvent.click(dialog().getByRole('button', { name: /FREEDOM · Hüftbruch · ab 75/ }));
    expect(document.activeElement).toBe(button('Studie wählen'));
    expect(download()).toContain('NNTB ≈ 72');
    press('Ergebnisse (7)');
    expect(dialog().getByRole('button', { name: 'Hüftbruch · ab 75 Jahren' }).getAttribute('aria-pressed')).toBe('true');
    press('Schließen');
    expect(document.querySelector('.nnt')?.textContent).toContain('2.471 Frauen');
  });

  it('verwechselt die Dosis nicht mit einer Studiennummer oder 15 mg', () => {
    visit('/studien');
    press('Studie wählen');
    fireEvent.change(dialog().getByRole('searchbox'), { target: { value: 'tirzepatid 5 mg' } });
    expect(dialog().getByText(/Tirzepatid 5 mg oder Placebo/)).toBeTruthy();
    expect(dialog().queryByText(/Tirzepatid 15 mg oder Placebo/)).toBeNull();
    expect(dialog().queryByText(/SURMOUNT-5/)).toBeNull();
  });

  it('wechselt zwischen Gewichtsplateau und Sicherheitsgruppe ohne veraltete Nenner', () => {
    visit('/studien?thema=gewicht-halten&beispiel=maintain-5');
    expect(document.querySelector('.nnt')?.textContent).toContain('Nur bei Gewichtsplateau');
    press('Übelkeit');
    expect(document.querySelector('.nnt')?.textContent).toContain('auch ohne Gewichtsplateau');
    expect(screen.getByText(/6 von 142/)).toBeTruthy();
    press('Tirzepatid: bei 10 oder 15 mg bleiben oder absetzen SURMOUNT-MAINTAIN');
    expect(screen.getByText(/8 von 139/)).toBeTruthy();
    expect(download()).toContain('## Übelkeit');
  });

  it('trennt nicht randomisierte Vergleiche von der Operationsfrage', () => {
    visit('/studien?thema=mikrokarzinom');
    press('Lymphknotenbefall oder Rückfall · 20 Jahre');
    expect(screen.getByRole('figure', { name: /Erst überwachen 17 von/ })).toBeTruthy();
    expect(download()).not.toMatch(/NNT[BH] ≈/);
    expect(document.querySelector('.nnt')?.textContent).toContain('wählten ihre Behandlung selbst');
    press('Bei Operation: zusätzlich Lymphknoten entfernen? Kim et al. · 2020');
    expect(download()).toContain('NNTH ≈ 41');
    expect(download()).not.toContain('Kuma Hospital');
    press('Nebenschilddrüsen');
    expect(download()).toContain('21 von 64');
    press('Tod jeglicher Ursache');
    expect(document.querySelector('.nnt')?.textContent).toContain('NNTH ≈ 89');
    press('Nierensteine mit oder ohne Operation Seib et al. · 2021');
    expect(download()).not.toMatch(/NNT[BH] ≈/);
  });

  it('erläutert nicht gesicherte Ergebnisse und ungleiche Beobachtungszeiten', () => {
    visit('/studien');
    press('TSH erhöht');
    expect(document.querySelector('.nnt')?.textContent).toContain('33 von 111');
    press('Nach Denosumab');
    expect(download()).toContain('3 von 76');
    press('Mehrere Wirbelbrüche nach dem Absetzen FREEDOM · Nachanalyse 2022');
    expect(download()).toContain('34 von 475');
    expect(screen.queryByRole('figure')).toBeNull();
    expect(download()).not.toMatch(/NNT[BH] ≈/);
  });

  it('kopiert nur die gewählte Studie und behält bei Themenwechsel das Ergebnis', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const params = 'thema=knochen&beispiel=active&ziel=andere';
    visit('/studien?' + params + '&name=Test');
    press('Osteoporose');
    press('Studienlink kopieren');
    await screen.findByText('Studienlink in die Zwischenablage kopiert.');
    expect(writeText).toHaveBeenCalledWith(window.location.origin + window.location.pathname + '#/studien?' + params);
    press('Morbus Basedow');
    expect(screen.queryByText('Studienlink in die Zwischenablage kopiert.')).toBeNull();
    press('Osteoporose');
    expect(download()).toContain('In 19 Monaten');
    expect(download()).toContain('25 von 600');
    expect(screen.getByText('Der Unterschied ist statistisch nicht gesichert.')).toBeTruthy();
  });

  it('bietet bei blockierter Zwischenablage einen Link ohne fremde Parameter', async () => {
    vi.stubGlobal('navigator', {});
    visit('/studien?thema=basedow&beispiel=milder-verlauf&extra=fremd');
    press('Studienlink kopieren');
    const box = await screen.findByRole('textbox', { name: 'Studienlink zum Kopieren' }) as HTMLTextAreaElement;
    expect(box.value).toBe(window.location.origin + window.location.pathname + '#/studien?thema=basedow&beispiel=milder-verlauf');
    expect(download()).toContain('15 von 87');
    expect(download()).not.toContain('Prozentpunkte');
  });

  it('zeigt beim Drucken auch die Grenzen und behält den vorherigen Lesestatus', () => {
    visit('/studien?thema=knochen&beispiel=arch&ziel=herz');
    const note = screen.getByText('Wie sicher sind die Zahlen?').closest('details')!;
    expect(note.open).toBe(false);
    for (const open of [false, true]) {
      note.open = open;
      window.dispatchEvent(new Event('beforeprint'));
      expect(note.open).toBe(true);
      expect(note.textContent).toContain('0,85 bis 2,00');
      window.dispatchEvent(new Event('afterprint'));
      expect(note.open).toBe(open);
    }
  });

  it('zeigt auf der Startseite einen eigenen Weg zu realen Studien und wechselt den Sicherheitszeitraum', () => {
    visit('/');
    follow('Studienbeispiele aus der Endokrinologie');
    expect(screen.getByText(/14 von 32/)).toBeTruthy();
    expect(screen.getByText(/27,3 Monaten mit Placebo und 52,2/)).toBeTruthy();
    expect(download()).toContain('17,8 bzw. 27,5 Monate');
    expect(download()).toContain('26 von 44');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('combobox', { name: 'Beispiel' })).toBeNull();
    const outcome = button('Ergebnisse (3)');
    outcome.focus();
    fireEvent.click(outcome);
    fireEvent.click(dialog().getByRole('button', { name: 'Hautausschlag' }));
    expect(document.activeElement).toBe(outcome);
    expect(screen.getByRole('figure', { name: /Placebo 0 von 100/ })).toBeTruthy();
    expect(download()).toContain('28 Tage nach der letzten Infusion');
    expect(download()).toContain('DailyMed');
    expect(download()).toContain('keine Therapieentscheidung begründen');
  });

  it('erhält den Endpunkt beim Dosiswechsel und wechselt die Grafik über die Ergebnistabelle', () => {
    visit('/studien?thema=gewicht&beispiel=surmount-1-5&ziel=uebelkeit');
    expect(screen.getByText(/155 von 630/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Tirzepatid 10 mg oder Placebo/ }));
    expect(screen.getByText(/212 von 636/)).toBeTruthy();
    expect(download()).toContain('## Übelkeit');
    press('Semaglutid 2,4 mg oder Placebo STEP 1');
    expect(screen.getByText(/612 von 1.212/)).toBeTruthy();
    press('Übelkeit');
    expect(screen.getByText(/577 von 1.306/)).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Semaglutid 2,4 mg oder Placebo');
  });

  it('bleibt auch im Gespräch bei der gewählten Studie und zeigt die Grenzen', () => {
    visit('/studien?thema=gewicht');
    press('Gesprächsansicht');
    expect(screen.getByText(/Hobbyprojekt/)).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Erkrankung' })).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Grafiken' }));
    expect(document.querySelector('.population')).toBeNull();
    expect(screen.getByText('Ziel nicht erreicht: 35')).toBeTruthy();
    expect(screen.getByText(/−13,7 %/)).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(button('Gesprächsansicht'));
    expect(document.querySelectorAll('.population')).toHaveLength(2);
  });

  it('unterscheidet Diabetesgruppen und weist Registerfenster getrennt aus', () => {
    visit('/studien?thema=gewicht&beispiel=surmount-1-15&ziel=ziel-15');
    press('Mit Typ-2-Diabetes');
    expect(screen.getByText('SURMOUNT-2 · Randomisierte Studie')).toBeTruthy();
    expect(download()).toContain('Typ-2-Diabetes');
    expect(download()).toContain('Tirzepatid 15 mg');
    expect(download()).toContain('## Mindestens 15 % Gewichtsabnahme');
    expect(download()).toContain('Tabelle 2, Studie 2');
    press('Übelkeit · nicht schwerwiegend');
    expect(screen.getByText(/68 von 311/)).toBeTruthy();
    expect(download()).toContain('Bis Woche 76');
    expect(download()).toContain('NCT04657003');
    press('Ohne Diabetes');
    expect(screen.getByText('SURMOUNT-1 · Randomisierte Studie')).toBeTruthy();
    expect(download()).not.toContain('NCT04657003');
  });

  it('macht alle Knochengruppen erreichbar, ohne bei Einzelstudien eine leere Auswahl anzubieten', () => {
    visit('/studien?thema=knochen');
    const drugs = within(screen.getByRole('group', { name: 'Wirkstoff' }));
    expect(drugs.getAllByRole('button')).toHaveLength(6);
    press('Zoledronat');
    expect(within(screen.getByRole('group', { name: 'Beispiel wählen' })).getAllByRole('button')).toHaveLength(3);
    press('Zoledronat · Männer mit Osteoporose Boonen · 2012');
    expect(download()).toContain('28 von 574');
    press('Denosumab');
    expect(screen.queryByRole('combobox', { name: 'Beispiel' })).toBeNull();
    expect(download()).toContain('FREEDOM');
    expect(download()).not.toContain('28 von 574');
    press('Hüftbruch · ab 75 Jahren');
    expect(download()).toContain('## Hüftbruch · ab 75 Jahren');
    expect(screen.getByText('Teilgruppe: 2.471 Frauen ab 75 Jahren.')).toBeTruthy();
    const note = document.querySelector('.nnt')!;
    expect(note.textContent).toContain('NNTB ≈ 72');
    expect(note.textContent).toContain('2.471 Frauen ab 75 Jahren');
    expect(note.textContent).toContain('2,3 %');
    expect(note.textContent).toContain('In 3 Jahren');
    press('Hüftbruch · alle');
    expect(note.textContent).toContain('NNTB ≈ 200');
    expect(note.textContent).not.toContain('2.471 Frauen');
    press('Hüftbruch · T-Wert bis −2,5');
    expect(screen.getByText(/^Teilgruppe: 2.790 Frauen/)).toBeTruthy();
    expect(download()).toContain('Teilgruppe: 2.790 Frauen');
    expect(screen.queryByText('Teilgruppe: 2.471 Frauen ab 75 Jahren.')).toBeNull();
  });

  it('zeigt den historischen Verlauf ohne Scheinvergleich und stellt Absetzen getrennt dar', () => {
    visit('/studien?thema=basedow');
    expect(screen.queryByRole('figure')).toBeNull();
    expect(screen.queryByRole('table')).toBeNull();
    expect(download()).toContain('8 von 26');
    expect(screen.getByText(/Keine NNT berechenbar/)).toBeTruthy();
    expect(download()).toContain('Propranolol');
    expect(download()).not.toContain('Prozentpunkte');
    press('Thiamazol · fortsetzen oder absetzen Lertwattanarak · 2022');
    expect(screen.getByRole('figure', { name: /Absetzen 41 von 100/ })).toBeTruthy();
    expect(download()).toContain('Vorbehandlung');
    expect(download()).not.toContain('8 von 26');
  });

  it('verhindert die Ausgabe eines anderen Beispiels bei ungültigem Link', () => {
    visit('/studien?thema=knochen&beispiel=tn10');
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('figure')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Markdown' })).toBeNull();
    press('Erstes Beispiel zu Osteoporose');
    expect(screen.getByRole('figure', { name: /Alendronat 136 von 1.000/ })).toBeTruthy();
  });
});

describe('Nebenwirkungen im Gespräch', () => {
  it('wechselt aus der Startseite über die Suche zu Dosis, Ereignis und Population', () => {
    visit('/');
    fireEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Medikamentennebenwirkungen' }));
    expect(document.title).toBe('Medikamentennebenwirkungen · von100');
    expect(screen.getByRole('figure', { name: /Mit Metformin 7,7 von 100/ })).toBeTruthy();
    expect(screen.getByRole('figure', { name: /Ohne \(Placebo\) 4 von 100/ })).toBeTruthy();
    expect(screen.getByText('NNTH ≈ 27')).toBeTruthy();
    expect(screen.getByText(/397 Laien/)).toBeTruthy();
    const list = screen.getByRole('complementary', { name: 'Wirkstoffe' });
    expect(within(list).getAllByRole('button')).toHaveLength(27);
    expect(button('Metformin').getAttribute('aria-pressed')).toBe('true');
    const search = screen.getByRole('searchbox', { name: 'Wirkstoff suchen' });
    const type = (value: string) => fireEvent.change(search, { target: { value } });
    type('unbekannt');
    expect(screen.getByText('Kein passender Wirkstoff.')).toBeTruthy();
    type('Carbergolin');
    expect(button('Cabergolin')).toBeTruthy();
    type('levothyroxin');
    expect(button('L-Thyroxin')).toBeTruthy();
    type('TIRZE');
    press('Tirzepatid');
    expect(within(list).getAllByRole('button')).toHaveLength(27);
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Tirzepatid' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    press('Tabelle (5)');
    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Nebenwirkungen im Vergleich' }));
    press('Durchfall');
    press('15 mg');
    expect(screen.getByRole('heading', { name: 'Durchfall' })).toBeTruthy();
    expect(download()).toContain('Tirzepatid 145 von 630, Placebo 47 von 643');
    expect(download()).toContain('NNTH ≈ 7');
    expect(download()).toContain('SURMOUNT-1');
    press('Typ-2-Diabetes');
    expect(button('15 mg').getAttribute('aria-pressed')).toBe('true');
    expect(download()).toContain('Tirzepatid 14 von 121, Placebo 9 von 115');
    expect(download()).toContain('SURPASS-1');
    expect(download()).not.toContain('SURMOUNT-1');
  });

  it('öffnet die mobile Liste im Seitenfluss und schließt sie mit Escape oder der Auswahl', () => {
    visit('/nebenwirkungen');
    const toggle = button('Wirkstoffe');
    const list = screen.getByRole('complementary', { name: 'Wirkstoffe' });
    expect(toggle.getAttribute('aria-controls')).toBe(list.id);
    press('Wirkstoffe');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(list, { key: 'Escape' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    press('Wirkstoffe');
    press('Empagliflozin');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(button('Empagliflozin').getAttribute('aria-pressed')).toBe('true');
    expect(download()).toContain('443 mit Wirkstoff');
    press('Genitalinfektion bei Männern');
    press('25 mg');
    expect(download()).toContain('557 mit Wirkstoff');
    expect(download()).toContain('1,6 %, Placebo 0,4 %');
    press('Langzeit');
    expect(download()).toContain('301 von 4.687');
    press('Gesprächsansicht');
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.getAllByRole('figure')).toHaveLength(2);
  });

  it('zeigt beide aktiven Gruppen und verwechselt die Kohorte nicht mit einem Dosisversuch', () => {
    visit('/nebenwirkungen?mittel=carbimazol');
    expect(screen.getByRole('figure', { name: /Mit T4 14,3 von 100/ })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Angepasst' })).toBeTruthy();
    expect(document.body.textContent).not.toContain('Placebo');
    press('Kinder und Jugendliche');
    expect(download()).toContain('6 von 40, Angepasst 9 von 41');
    press('Thiamazol');
    expect(download()).toContain('30 mg 29 von 130, 15 mg 9 von 137');
    expect(screen.getByText('NNTH ≈ 7')).toBeTruthy();
    press('Agranulozytose');
    expect(screen.getByText('Keine kausale NNT')).toBeTruthy();
    expect(document.body.textContent).not.toContain('Placebo');
    expect(download()).toContain('10 von 2.117, 15 mg 27 von 13.225');
    expect(download()).not.toContain('NNTH');
  });

  it('zeigt für seltene Ereignisse keine scheinbare Null', () => {
    visit('/nebenwirkungen?mittel=denosumab&ereignis=haut-schwer');
    expect(screen.getByRole('figure', { name: /Ohne .*0,026 von 100/ })).toBeTruthy();
    expect(download()).toContain('Placebo 1 von 3.876');
    expect(download()).toContain('Anschlussbehandlung');
  });

  it('übernimmt die Skala für Teilkreise, Tabelle, Auswahl, Export und Link, aber nicht für die NNT', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const { container } = visit('/nebenwirkungen?mittel=ramipril');
    expect(button('je 100').getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelectorAll('figure .population-100 > path')).toHaveLength(2);
    expect(screen.getByText('NNTH ≈ 19')).toBeTruthy();
    press('je 1.000');
    expect(container.querySelectorAll('figure .population-1000 > path')).toHaveLength(2);
    expect(screen.getByText('NNTH ≈ 19')).toBeTruthy();
    press('Metformin');
    press('Vitamin B12');
    expect(screen.getByRole('table', { name: /je 1.000 Personen/ })).toBeTruthy();
    expect(download()).toContain('23 bis 121 je 1.000');
    press('Studienlink kopieren');
    await screen.findByText('Studienlink in die Zwischenablage kopiert.');
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/mittel=metformin&gruppe=home&ereignis=.+&je=1000$/));
    press('je 100');
    expect(download()).toContain('2,3 bis 12,1 je 100');
  });

  it('trennt Mini- und Kombipillen, Schätzbereiche und Raten auch in der Gesprächsansicht', () => {
    const { container } = visit('/nebenwirkungen');
    press('Pille');
    expect(screen.queryByRole('button', { name: 'Metformin' })).toBeNull();
    expect(button('Minipille Drospirenon')).toBeTruthy();
    press('Kombipille Drospirenon + EE');
    press('Gefäße');
    expect(screen.getByRole('figure', { name: /Kombipille 0,09–0,12 von 100/ })).toBeTruthy();
    expect(container.querySelectorAll('.magnified .population-1')).toHaveLength(2);
    expect(download()).toContain('0,07–0,1 mehr');
    press('Minipille Drospirenon');
    expect(screen.getByText(/Keine belastbare Einzelrate/)).toBeTruthy();
    expect(screen.getByRole('figure', { name: /Minipillen 0,036 je 100 Frauenjahre/ })).toBeTruthy();
    expect(download()).toContain('je 100 Frauenjahre unter Minipillen');
    expect(screen.getByRole('table', { name: /100 Frauenjahre/ })).toBeTruthy();
    expect(download()).not.toContain('Placebo');
    press('Krebs');
    expect(download()).toContain('0,0084 mehr');
    expect(screen.queryByRole('button', { name: 'Gebärmutterhals' })).toBeNull();
    press('Gesprächsansicht');
    press('je 1.000');
    expect(screen.getByRole('figure', { name: /Mit Pille 0,925 von 1.000/ })).toBeTruthy();
    expect(screen.getByText('Keine kausale NNT')).toBeTruthy();
  });

  it('gibt nur passende Dosen frei und blendet auf Wunsch nur die Bilder aus', () => {
    const { container } = visit('/nebenwirkungen?mittel=semaglutid&ereignis=durchfall');
    expect(download()).toContain('412 von 1.306');
    press('Typ-2-Diabetes');
    expect(screen.queryByRole('button', { name: '2,4 mg' })).toBeNull();
    expect(download()).toContain('16 von 128');
    press('1 mg');
    expect(download()).toContain('14 von 130');
    press('Gesprächsansicht');
    fireEvent.click(screen.getByLabelText('Grafiken'));
    expect(container.querySelector('.population')).toBeNull();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByRole('figure', { name: /Mit Semaglutid 10,8 von 100/ })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(button('Gesprächsansicht'));
    expect(container.querySelectorAll('.population')).toHaveLength(2);
  });

  it('teilt nur die geprüften Parameter und exportiert die gewählte Studie', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const params = 'mittel=ramipril&gruppe=hope&ereignis=husten';
    visit('/nebenwirkungen?' + params + '&name=fremd');
    press('Studienlink kopieren');
    await screen.findByText('Studienlink in die Zwischenablage kopiert.');
    expect(writeText).toHaveBeenCalledWith(window.location.origin + window.location.pathname + '#/nebenwirkungen?' + params);
    expect(download()).toContain('Pause oder Abbruch wegen Husten');
    expect(download()).toContain('112 rufen');
    expect(download()).not.toContain('fremd');
  });

  it('zeigt bei fehlerhafter Zuordnung keine Ersatzdaten und ermöglicht eine neue Auswahl', () => {
    visit('/nebenwirkungen?mittel=metformin&gruppe=hope');
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('figure')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Markdown' })).toBeNull();
    press('Losartan');
    expect(screen.getByText('Keine zeitbezogene NNT')).toBeTruthy();
    press('Diabetische Nierenerkrankung');
    expect(download()).toContain('RENAAL');
    expect(download()).toContain('NNTH ≈ 25');
  });
});

describe('Zugängliche Seitenstruktur', () => {
  it.each(['/', '/risk-builder', '/compare', '/studien', '/studien?thema=gewicht', '/studien?thema=basedow',
    '/studien?thema=knochen&beispiel=active&ziel=andere',
    '/studien?thema=gewicht-halten', '/studien?thema=nach-denosumab', '/studien?thema=unterfunktion',
    '/studien?thema=phpt', '/studien?thema=mikrokarzinom',
    '/nebenwirkungen', '/nebenwirkungen?mittel=tirzepatid', '/nebenwirkungen?mittel=ramipril',
    '/nebenwirkungen?mittel=carbimazol', '/nebenwirkungen?mittel=thiamazol&gruppe=agranulozytose',
    '/nebenwirkungen?mittel=empagliflozin', '/nebenwirkungen?mittel=denosumab&ereignis=haut-schwer',
    '/nebenwirkungen?mittel=levonorgestrel-ee&gruppe=venen', '/nebenwirkungen?mittel=desogestrel&gruppe=brust&je=1000',
    '/evidence', '/evidence?thema=studie', '/about'])(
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
