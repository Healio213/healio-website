import React, { useEffect, useState } from 'react';
import useIsDesktop from '@/components/ratgeber/useIsDesktop';

/**
 * Lange und breite Tabellen am Handy (Ratgeber-Analyse 17.12.2026).
 *
 * - Lange Tabellen (ab LANG_AB Zeilen) zeigen am Handy zuerst die ersten
 *   GEKUERZT_AUF Zeilen und darunter „Alle … Zeilen zeigen“. Eine Tabelle mit
 *   45 Kassen füllte sonst rund 40 Bildschirme, und der Weg zum Angebot lag
 *   weit dahinter. Am Rechner und im vorgerenderten HTML stehen alle Zeilen.
 * - Breite Tabellen, die seitlich wischen, bekommen am Handy darüber einen
 *   kurzen Hinweis, sobald sie wirklich breiter als der Bildschirm sind.
 *
 * Keine Messung, nichts wird gespeichert.
 */

export const LANG_AB = 13;
export const GEKUERZT_AUF = 8;

export const useGekuerzteZeilen = (rows = []) => {
  const isDesktop = useIsDesktop();
  const [offen, setOffen] = useState(false);
  const kuerzbar = !isDesktop && rows.length >= LANG_AB;
  const gekuerzt = kuerzbar && !offen;
  return {
    sichtbareZeilen: gekuerzt ? rows.slice(0, GEKUERZT_AUF) : rows,
    gekuerzt,
    alleZeigen: () => setOffen(true),
    anzahl: rows.length,
  };
};

export const AlleZeilenKnopf = ({ anzahl, onClick }) => (
  <div className="mt-3 flex justify-center">
    <button
      type="button"
      onClick={onClick}
      data-ratgeber-tabelle="alle-zeilen"
      className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#25c990]/60 bg-white px-5 font-display text-[0.95rem] font-extrabold text-[#07111f] transition hover:border-[#25c990] hover:bg-[#effdf4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25c990] focus-visible:ring-offset-2"
    >
      Alle {anzahl} Zeilen zeigen
    </button>
  </div>
);

// Hinweis über einer Tabelle, die seitlich wischt. rahmenRef zeigt auf den
// Bildlaufbereich; der Hinweis erscheint nur, wenn dort wirklich etwas
// rechts herausragt.
export const WischHinweis = ({ rahmenRef }) => {
  const isDesktop = useIsDesktop();
  const [breiter, setBreiter] = useState(false);
  useEffect(() => {
    const rahmen = rahmenRef?.current;
    if (isDesktop || !rahmen) {
      setBreiter(false);
      return undefined;
    }
    const pruefen = () => setBreiter(rahmen.scrollWidth > rahmen.clientWidth + 4);
    pruefen();
    window.addEventListener('resize', pruefen);
    return () => window.removeEventListener('resize', pruefen);
  }, [isDesktop, rahmenRef]);
  if (!breiter) return null;
  return (
    <p className="mt-6 mb-[-1rem] text-sm font-semibold leading-5 text-slate-500" data-ratgeber-tabelle="wischen">
      Seitlich wischen, um alle Spalten zu sehen <span className="text-[#25c990]" aria-hidden="true">→</span>
    </p>
  );
};
