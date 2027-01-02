import ExternalLink from './components/ExternalLink';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { useDraft } from './components/Workspace';
import { comparisonExample, emptyComparison, emptyScenario, example } from './data/demo';
import { effectsTitle } from './data/medicines';
import { disclaimer } from './lib/riskText';
import AboutPage from './pages/AboutPage';
import CompareOptionsPage from './pages/CompareOptionsPage';
import EvidencePage from './pages/EvidencePage';
import HomePage from './pages/HomePage';
import RiskBuilderPage from './pages/RiskBuilderPage';
import SideEffectsPage from './pages/SideEffectsPage';
import StudiesPage from './pages/StudiesPage';

const navItems = [
  { to: '/', label: 'Startseite' },
  { to: '/risk-builder', label: 'Risiko erklären' },
  { to: '/compare', label: 'Optionen vergleichen' },
  { to: '/studien', label: 'Studien' },
  { to: '/nebenwirkungen', label: effectsTitle },
  { to: '/evidence', label: 'Wissen & Quellen' },
  { to: '/about', label: 'Über von100' },
];
const firstExample = example();

function Header() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  return (
    <header className="site-header" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        event.stopPropagation();
        setOpen(false);
        menu.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="wrap header-inner">
        <Link className="brand" to="/" aria-label="von100 – Startseite" onClick={() => setOpen(false)}>
          <img width="44" height="44" alt="" src={import.meta.env.BASE_URL + 'von100.svg'} />
          <span>von100<small lang="en">Let’s talk about risk</small></span>
        </Link>
        <button className="icon-btn menu-btn" aria-controls="main-nav" aria-expanded={open}
          onClick={() => setOpen(!open)} aria-label={open ? 'Menü schließen' : 'Menü öffnen'} ref={menu}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className={open ? 'is-open' : ''} aria-label="Hauptnavigation">
          {navItems.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/'} className={to === '/nebenwirkungen' ? 'effects-link' : undefined}
              onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <ExternalLink className="parent-link" href="https://engert.me/#praxis">engert.me <ArrowUpRight /></ExternalLink>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  const scenario = useDraft(firstExample, emptyScenario);
  const comparison = useDraft(comparisonExample, emptyComparison);
  const [base, setBase] = useState(10);
  const main = useRef<HTMLElement>(null);
  const { pathname, search, key } = useLocation();
  const previousEntry = useRef({ key, pathname });

  useEffect(() => {
    const title = pathname === '/evidence' && new URLSearchParams(search).get('thema') === 'studie'
      ? 'ASCEND-Studie' : navItems.find(item => item.to === pathname)?.label ?? 'Startseite';
    document.title = title + ' · von100';
    // Keep the skip link first in the tab order on initial load.
    const previous = previousEntry.current;
    previousEntry.current = { key, pathname };
    if (previous.key === key || (['/studien', '/nebenwirkungen'].includes(pathname) && previous.pathname === pathname)) return;
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname, search, key]);

  return (
    <>
      <a href="#main" className="skip" onClick={event => {
        event.preventDefault();
        main.current?.focus();
      }}>Zum Inhalt</a>
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage base={base} setBase={setBase}
            resumeRisk={scenario.hasCustom ? () => scenario.setDemo(false) : undefined}
            resumeComparison={comparison.hasCustom ? () => comparison.setDemo(false) : undefined}
            onExample={() => scenario.loadExample(example(base))} />} />
          <Route path="/risk-builder" element={<RiskBuilderPage draft={scenario} />} />
          <Route path="/compare" element={<CompareOptionsPage draft={comparison} />} />
          <Route path="/studien" element={<StudiesPage />} />
          <Route path="/nebenwirkungen" element={<SideEffectsPage />} />
          <Route path="/evidence" element={<EvidencePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="wrap site-footer">
        {pathname !== '/studien' && !(pathname === '/evidence' && new URLSearchParams(search).get('thema') === 'studie')
          && <span>{disclaimer}</span>}
        <nav aria-label="Mehr zum Projekt">
          <Link to="/about">Projekt & Datenschutz</Link>
          <ExternalLink href="https://github.com/bummsgeordy/von100">GitHub <ArrowUpRight /></ExternalLink>
        </nav>
      </footer>
    </>
  );
}
