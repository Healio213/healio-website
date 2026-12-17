import { useEffect, useSyncExternalStore } from 'react';

/**
 * Leistungsziel der offenen Artikelseite für den Kopfknopf (17.12.2026).
 *
 * Ratgeber und Blogartikel kennen ihr Ziel erst, wenn der Artikel geladen ist
 * (src/content/leistungsweg.js). Die Artikelseite meldet es hier an, die
 * Kopfleiste (src/components/Header.jsx) liest es und zeigt am Rechner statt
 * „Beratung starten“ den Knopf zum passenden Angebot. Beim Verlassen der
 * Seite meldet sich der Artikel wieder ab. Nur Zielname und Link, keine
 * Daten über Besucher, nichts wird gespeichert oder gesendet.
 */

// Rückfall für Übersichten und solange der Artikel lädt. Bewusst hier und nicht
// aus leistungsweg.js geholt: Die Zuordnung ist groß und soll nicht im
// Hauptbaustein liegen. Der Vertragstest prüft, dass beides übereinstimmt.
export const KOPF_RUECKFALL = Object.freeze({
  leistungen: Object.freeze({ label: 'Bausteine ansehen', link: '/leistungen' }),
  altersvorsorge: Object.freeze({ label: 'Altersvorsorge ansehen', link: '/altersvorsorgedepot' }),
});

let aktuell = null;
const hoerer = new Set();

const melden = () => hoerer.forEach((hoerer_) => hoerer_());

export const setzeSeitenLeistungsziel = (ziel) => {
  aktuell = ziel || null;
  melden();
};

const abonnieren = (rueckruf) => {
  hoerer.add(rueckruf);
  return () => hoerer.delete(rueckruf);
};

const lesen = () => aktuell;

export const useSeitenLeistungsziel = () => useSyncExternalStore(abonnieren, lesen, lesen);

// Artikelseite: Ziel anmelden, solange sie offen ist.
export const useMeldeSeitenLeistungsziel = (ziel) => {
  useEffect(() => {
    if (!ziel) return undefined;
    setzeSeitenLeistungsziel(ziel);
    return () => {
      if (aktuell === ziel) setzeSeitenLeistungsziel(null);
    };
  }, [ziel]);
};
