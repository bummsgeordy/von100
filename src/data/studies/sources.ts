import type { Citation, Count, Values } from '../../types/study';

export const pubmed = (id: number, title: string): Citation => ({
  title, url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
});

export const ema = (name: string): Citation => ({
  title: 'EMA · ' + name, url: 'https://www.ema.europa.eu/en/medicines/human/EPAR/' + name.toLowerCase(),
});

export const counts = (control: Count, treatment: Count): Values => ({ type: 'counts', control, treatment });
export const rates = (control: number, treatment: number): Values => ({ type: 'rates', control, treatment });
export const estimates = (control: number, treatment: number): Values => ({ type: 'estimate', control, treatment });

export const harmUncertainty = 'Beschreibender Vergleich. Die Zahlen allein zeigen nicht, wodurch ein einzelnes Ereignis ausgelöst wurde. Auch die Art der Erfassung beeinflusst die Häufigkeit.';
