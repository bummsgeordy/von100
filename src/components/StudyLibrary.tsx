import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Activity, ArrowLeft, Bone, CalendarCheck, Check, ChevronRight, Droplet,
  FlaskConical, Microscope, Repeat2, Scale, ScanLine, Search, X } from 'lucide-react';
import { topics } from '../data/studies';
import { boneGroups } from '../data/studies/bones';
import { weightGroups } from '../data/studies/weight';
import type { StudyExample, Topic } from '../types/study';

export const symbols = {
  typ1: Droplet, knochen: Bone, gewicht: Scale, basedow: Activity, 'gewicht-halten': Repeat2,
  'nach-denosumab': CalendarCheck, unterfunktion: FlaskConical, phpt: ScanLine, mikrokarzinom: Microscope,
};

export function StudyDialog({ title, close, children }: {
  title: string; close: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog className="study-dialog no-print" ref={ref} aria-labelledby="dialog-title"
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation(); }}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="dialog-content">
        <div className="dialog-head">
          <h2 id="dialog-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={close} aria-label="Schließen" title="Schließen"><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/(\d)[,.](?=\d)/g, '$1,').replace(/(\d)mg\b/g, '$1 mg')
    .replace(/[^a-z0-9,]+/g, ' ').trim();
}

function groupsFor(topic: Topic) {
  if (topic.id === 'knochen') return boneGroups;
  if (topic.id === 'gewicht') return weightGroups;
  return [{ title: '', examples: topic.examples }];
}

interface LibraryProps {
  current: StudyExample;
  pick: (topic: Topic, example: StudyExample, endpoint?: string) => void;
}

export default function StudyLibrary({ current, pick }: LibraryProps) {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<Topic>();
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const words = normalize(query).split(' ').filter(Boolean);
  const searching = words.length > 0;
  const matches = (text: string) => {
    const normalized = normalize(text);
    const tokens = normalized.split(' ');
    return words.every((word, i) => {
      // Dose searches must not match 15 mg or a study called SURMOUNT-5.
      if (/^\d+(,\d+)?$/.test(word)) {
        return words[i + 1] === 'mg'
          ? tokens.some((token, j) => token === word && tokens[j + 1] === 'mg')
          : tokens.includes(word);
      }
      return normalized.includes(word);
    });
  };

  function browse(topic?: Topic) {
    setSubject(topic);
    setQuery('');
    list.current?.focus({ preventScroll: true });
    if (list.current) list.current.scrollTop = 0;
  }

  const visibleTopics = searching ? topics : subject ? [subject] : [];
  const sections = visibleTopics.flatMap(topic =>
    groupsFor(topic).flatMap(group => {
      const rows = group.examples.flatMap(example => {
        const base = [topic.title, group.title, example.study, example.name,
          example.design !== 'observation' ? example.control + ' ' + example.treatment : ''].join(' ');
        const direct = !searching || matches(base);
        const results = !direct && example.design !== 'observation'
          ? example.endpoints.filter(e => matches([base, e.label, e.subgroup].join(' '))) : [];
        return (direct ? [undefined] : results).map(endpoint => (
          <button type="button" key={example.id + ':' + endpoint?.id}
            onClick={() => pick(topic, example, endpoint?.id)}>
            <span>{example.name}<small>{example.study}{endpoint && ' · ' + endpoint.label}</small></span>
            {current === example && !endpoint ? <Check aria-label="Aktuell" /> : <ChevronRight />}
          </button>
        ));
      });
      if (!rows.length) return [];
      const name = [topic.title, group.title].filter(Boolean).join(' · ');
      return [<section className="study-list" key={name}><h3>{name}</h3>{rows}</section>];
    }));

  return (
    <>
      <div className="library-search">
        <Search />
        <input ref={input} type="search" aria-label="Studien durchsuchen" placeholder="Wirkstoff, Studie, Untergruppe …"
          value={query} onChange={event => {
            setQuery(event.target.value);
            if (list.current) list.current.scrollTop = 0;
          }} />
        {query && <button type="button" aria-label="Suche löschen" title="Suche löschen"
          onClick={() => { setQuery(''); input.current?.focus(); }}><X /></button>}
      </div>
      {subject && !searching && <button className="library-back" type="button" onClick={() => browse()}>
        <ArrowLeft />Alle Themen</button>}
      <div className="dialog-scroll" tabIndex={-1} ref={list}>
        {searching || subject ? sections.length ? sections : (
          <p role="status">Keine passenden Studien gefunden.</p>
        ) : (
          <div className="library-topics">
            {topics.map(topic => {
              const Icon = symbols[topic.id];
              const count = topic.examples.length;
              return <button type="button" key={topic.id}
                onClick={() => count === 1 ? pick(topic, topic.examples[0]) : browse(topic)}>
                <Icon /><span>{topic.title}</span><small>{count}<span className="sr-only"> {count === 1 ? 'Beispiel' : 'Beispiele'}</span></small><ChevronRight />
              </button>;
            })}
          </div>
        )}
      </div>
    </>
  );
}
