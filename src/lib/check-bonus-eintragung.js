/**
 * Eintragung auf /check/bonus (08.12.2026, angebunden 09.12.2026).
 *
 * Schalter VITE_FUNNEL_EINTRAGUNG_AKTIV (Standard: aus).
 *
 * Aus: Das Formular speichert und sendet nichts. Nach gültiger Eingabe geht es
 * direkt auf die Dankeseite, ohne Lead-Zählung.
 *
 * An: Das Formular schickt Vorname, Adresse, Häkchen, Fassung der Einwilligung,
 * utm-Herkunft und die drei Beträge aus dem Rechner an /api/check-bonus. Der
 * Server antwortet immer gleich, egal ob die Adresse neu ist. Danach kommt die
 * Bestätigungsmail; erst nach dem Klick darauf geht Mail 1 hinaus. Server und
 * Datenbank: api/check-bonus.js, docs/supabase/2026-12-09_check_bonus_eintragungen.sql.
 */

import { isValidKurzcheckEmail } from '../../shared/kurzcheck.js';
import { CHECK_BONUS_FASSUNG } from '../../shared/check-bonus-einwilligung.js';

export const FUNNEL_EINTRAGUNG_AKTIV = import.meta.env.VITE_FUNNEL_EINTRAGUNG_AKTIV === 'true';
export const CHECK_BONUS_API = '/api/check-bonus';

const VORNAME_MUSTER = /^[\p{L}][\p{L}\s'-]{0,39}$/u;

export const pruefeVorname = (wert) => VORNAME_MUSTER.test(String(wert || '').trim());
export const pruefeEmail = (wert) => isValidKurzcheckEmail(String(wert || '').trim());

const zahl = (wert) => (Number.isFinite(Number(wert)) ? Math.round(Number(wert) * 100) / 100 : 0);

/**
 * Schickt die Eintragung. Übertragen werden nur die drei Beträge, nie die
 * angekreuzten Aktivitäten. Wirft bei jedem Fehler, damit die Seite den
 * Fehlerhinweis zeigt statt einer falschen Erfolgsmeldung.
 */
export const sendeBonusEintragung = async ({ vorname, email, serie, utm, ergebnis, website = '', elapsedMs = 0 }) => {
  const antwort = await fetch(`${CHECK_BONUS_API}?schritt=eintragen`, {
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      first_name: String(vorname || '').trim(),
      email: String(email || '').trim(),
      serie: serie === true,
      einwilligung_fassung: CHECK_BONUS_FASSUNG,
      ergebnis: {
        zuschuss: zahl(ergebnis?.zuschuss),
        jahresbeitrag: zahl(ergebnis?.jahresbeitrag),
        geldbonus: zahl(ergebnis?.geldbonus),
      },
      utm: utm || undefined,
      website,
      elapsed_ms: Math.max(0, Math.round(elapsedMs)),
    }),
  });
  if (antwort.status !== 202) throw new Error('eintragung_fehlgeschlagen');
};

/** Bestätigungs- und Abmeldeseite: Schlüssel aus der Mail an den Server. */
export const sendeSchluessel = async (schritt, k) => {
  const antwort = await fetch(`${CHECK_BONUS_API}?schritt=${schritt}`, {
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ k }),
  });
  const daten = await antwort.json().catch(() => null);
  if (!antwort.ok) return { ok: false, fehler: true };
  return { ok: daten?.ok === true, abgelaufen: daten?.abgelaufen === true, schon: daten?.schon === true };
};
