import {
  Suspense, createContext, createElement, lazy, useContext, useEffect,
} from 'react';

// Einziger fest geladener Teil der Hilfe im Antrag (02.12.2026): Kontext und zwei kleine Platzhalter. Alles andere
// (Rahmen mit Zustand, Knöpfe, Kasten, Fenster, Rückruf, Nita) wird nur nachgeladen, wenn der Schalter an ist.
// Ohne Schalter gibt es keinen Kontext: useHilfe() liefert null, HilfeTeil zeigt seine Kinder unverändert.

export const HilfeKontext = createContext(null);
export const useHilfe = () => useContext(HilfeKontext);

// Die Maske meldet Schritt, Lage und Eingaben (bei jedem Rendern, ohne Speicher). aktiv: false, solange ein anderer Teil meldet.
export function useHilfeMelden(hilfe, info, aktiv = true) {
  useEffect(() => { if (hilfe && aktiv) hilfe.melde(info); });
}

const Teile = lazy(() => import('./HilfeTeile'));
export const HilfeRahmen = lazy(() => import('./HilfeRahmen'));

// teil: kopf, kasten, karte, zeile, statt, sendefehler. Ohne Hilfe: die Kinder (bisheriger Inhalt) oder nichts.
export function HilfeTeil({ teil, children = null, ...props }) {
  if (!useHilfe()) return children;
  return createElement(Suspense, { fallback: null }, createElement(Teile, { teil, ...props }, children));
}
