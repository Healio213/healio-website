import {
  Component, Suspense, createContext, createElement, lazy, useContext, useEffect, useState,
} from 'react';

// Fest geladener, dünner Teil der Hilfe im Antrag (02.12.2026, dritte Fassung). Die Maske wartet nie auf die Hilfe und
// wird beim Nachladen nicht neu aufgebaut: Die Hülle ist fest geladen und bleibt immer dieselbe; Zustand und Abläufe
// (HilfeRahmen) kommen nachgeladen daneben und reichen ihr die Hilfe herauf. Bis dahin, und wenn das Nachladen
// scheitert, ist die Maske genau wie ohne Hilfe. Um jedes nachgeladene Teil liegt eine eigene Fehlergrenze.

export const HilfeKontext = createContext(null);
export const useHilfe = () => useContext(HilfeKontext);

// Die Maske meldet Schritt, Lage und Eingaben (bei jedem Rendern, ohne Speicher). aktiv: false, solange ein anderer Teil meldet.
export function useHilfeMelden(hilfe, info, aktiv = true) {
  useEffect(() => { if (hilfe && aktiv) hilfe.melde(info); });
}

// Nachladen mit Wiederholung. Der Browser merkt sich einen gescheiterten Abruf derselben Adresse, darum holt die
// Wiederholung die Datei unter der Adresse aus der Fehlermeldung mit einem Zusatz neu. Nach einem Fehler beginnt der
// nächste Versuch (nächster Klick) wieder von vorn; React.lazy merkt sich Fehler, darum ein neues lazy je Versuch.
const nochmal = (fehler) => {
  const url = /(https?:\/\/[^\s'"]+)/.exec(String(fehler?.message || ''))?.[1];
  // Nur Dateien der eigenen Seite neu holen.
  let eigen = false;
  try { eigen = Boolean(url) && new URL(url).origin === window.location.origin; } catch { eigen = false; }
  if (!eigen) throw fehler;
  return import(/* @vite-ignore */ `${url}${url.includes('?') ? '&' : '?'}neu=${Date.now()}`);
};
export function nachladbar(laden) {
  let zusage = null;
  const teil = {
    hole: () => {
      if (!zusage) zusage = laden().catch(nochmal).catch((fehler) => { zusage = null; throw fehler; });
      return zusage;
    },
    neu: () => { teil.Komp = lazy(teil.hole); },
  };
  teil.neu();
  return teil;
}

// Fehlergrenze: zeigt bei einem Fehler den Ersatz (Standard: nichts) und meldet ihn; die Maske bleibt stehen.
export class HilfeGrenze extends Component {
  constructor(props) { super(props); this.state = { fehler: false }; }

  static getDerivedStateFromError() { return { fehler: true }; }

  componentDidCatch() { this.props.teil?.neu(); this.props.onFehler?.(); }

  render() { return this.state.fehler ? (this.props.ersatz ?? null) : this.props.children; }
}

export const TEILE = nachladbar(() => import('./HilfeTeile'));
const RAHMEN = nachladbar(() => import('./HilfeRahmen'));

// Hülle um die Seite (nur mit Schalter). Der Rahmen hängt daneben, nie um die Maske.
export function HilfeHuelle({ sparte, children }) {
  const [hilfe, setzeHilfe] = useState(null);
  return createElement(HilfeKontext.Provider, { value: hilfe }, children,
    createElement(HilfeGrenze, { teil: RAHMEN, onFehler: () => setzeHilfe(null) },
      createElement(Suspense, { fallback: null }, createElement(RAHMEN.Komp, { sparte, setzeHilfe }))));
}

// teil: kopf, kasten, karte, zeile, leiste, statt, sendefehler. Ohne Hilfe, nach dem Absenden oder wenn das Nachladen
// scheitert: die Kinder (bisheriger Inhalt) oder nichts.
export function HilfeTeil({ teil, children = null, ...props }) {
  const hilfe = useHilfe();
  if (!hilfe || hilfe.abgeschickt) return children;
  return createElement(HilfeGrenze, { teil: TEILE, ersatz: children },
    createElement(Suspense, { fallback: teil === 'statt' || teil === 'kopf' ? children : null }, createElement(TEILE.Komp, { teil, ...props }, children)));
}

// Sätze, die auf Termin oder Telefon verweisen, enden mit Hilfe auf „Wir klären das gern mit dir zusammen.“ (Knopf: Hilfe holen).
const SCHLUSS = 'Wir klären das gern mit dir zusammen.';
export function hilfeSatz(text) {
  return String(text)
    .replace(/Vereinbare (?:einfach einen Termin, dann machen wir den Rest gemeinsam|dafür bitte einen Termin)\./, SCHLUSS)
    .replace(/ oder (?:vereinbare einen Termin mit uns|mach den Antrag zusammen mit uns am Telefon)\./, `. ${SCHLUSS}`);
}
export function HilfeText({ children }) {
  const hilfe = useHilfe();
  return hilfe && !hilfe.abgeschickt && typeof children === 'string' ? hilfeSatz(children) : children;
}
