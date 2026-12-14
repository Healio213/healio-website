import React, { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  bekanntesDomainErgebnis, emailDomain, istPlatzhalterEmail, pruefeEmailDomain, vorschlagFuerEmail,
} from '@/lib/emailCheck';

/**
 * Gemeinsame Prüfung für E-Mail-Felder (Auftrag 14.12.2026, Bounce-Rate).
 *
 * Ablauf je Formular:
 *   const mailPruefung = useEmailPruefung({ id: 'kontakt-email', anrede: 'du' });
 *   <input id="kontakt-email" {...mailPruefung.feld} ... />
 *   <EmailHinweis pruefung={mailPruefung} onUebernehmen={(neu) => setEmail(neu)} />
 *   // im Absenden, nach der eigenen Prüfung:
 *   const { weiter, unsicher } = await mailPruefung.vorAbsenden(email, { telefon });
 *   // oder ohne Warten (Fenster im selben Klick): mailPruefung.vorAbsendenSofort(email)
 *   if (!weiter) return;
 *
 * - Platzhalter (test@test.de, max.mustermann@example.com): immer anhalten,
 *   auch mit Telefonnummer, bis eine echte Adresse dasteht.
 * - Tippfehler-Vorschlag: einmal anhalten. Wer erneut absendet, behält die Eingabe.
 * - Domain gibt es nicht: anhalten bis zur Korrektur. Steht eine Telefonnummer
 *   im Formular, darf nach einem zweiten Klick trotzdem gesendet werden, dann
 *   mit unsicher = true (die Zentrale weiß, dass sie anrufen muss).
 * - Fällt die Prüfung aus, geht alles normal durch.
 */
const TELEFON_MIN_ZIFFERN = 6;

export const useEmailPruefung = ({ id, anrede = 'sie' }) => {
  const [hinweis, setHinweis] = useState(null);
  const bestaetigt = useRef(new Set());
  const aktuell = useRef('');
  const hinweisId = `${id}-pruefung`;

  // Kurz verzögert: Manche Formulare sperren ihre Felder während des Absendens,
  // ein gesperrtes Feld nimmt keinen Fokus an.
  const fokus = useCallback(() => {
    if (typeof document === 'undefined') return;
    setTimeout(() => document.getElementById(id)?.focus(), 30);
  }, [id]);

  const pruefeFeld = useCallback(async (roh) => {
    const wert = String(roh ?? '').trim();
    aktuell.current = wert;
    if (!wert) { setHinweis(null); return; }
    if (istPlatzhalterEmail(wert)) { setHinweis({ art: 'platzhalter', wert }); return; }
    const vorschlag = vorschlagFuerEmail(wert);
    if (vorschlag && !istPlatzhalterEmail(vorschlag)) { setHinweis({ art: 'vorschlag', wert, vorschlag }); return; }
    const domain = emailDomain(wert);
    if (!domain) { setHinweis(null); return; }
    const ok = await pruefeEmailDomain(domain);
    if (aktuell.current !== wert) return;
    setHinweis(ok ? null : { art: 'unbekannt', wert, telefon: false });
  }, []);

  // Gemeinsamer Teil von vorAbsenden und vorAbsendenSofort. domainOk ist eine
  // Funktion, die true/false liefert, oder ein Versprechen darauf.
  const entscheide = useCallback((roh, telefon, domainOk) => {
    const wert = String(roh ?? '').trim();
    aktuell.current = wert;
    const halt = { weiter: false, unsicher: false };
    const frei = { weiter: true, unsicher: false };
    if (!wert) { setHinweis(null); return frei; }

    const roherVorschlag = vorschlagFuerEmail(wert);
    if (istPlatzhalterEmail(wert) || (roherVorschlag && istPlatzhalterEmail(roherVorschlag))) {
      setHinweis({ art: 'platzhalter', wert });
      fokus();
      return halt;
    }
    if (roherVorschlag && !bestaetigt.current.has(`v:${wert}`)) {
      bestaetigt.current.add(`v:${wert}`);
      setHinweis({ art: 'vorschlag', wert, vorschlag: roherVorschlag });
      fokus();
      return halt;
    }

    const domain = emailDomain(wert);
    if (!domain) return frei;
    const nachDomain = (ok) => {
      if (ok) { setHinweis(null); return frei; }
      const mitTelefon = String(telefon ?? '').replace(/\D/g, '').length >= TELEFON_MIN_ZIFFERN;
      setHinweis({ art: 'unbekannt', wert, telefon: mitTelefon });
      if (mitTelefon && bestaetigt.current.has(`u:${wert}`)) return { weiter: true, unsicher: true };
      if (mitTelefon) bestaetigt.current.add(`u:${wert}`);
      fokus();
      return halt;
    };
    const ergebnis = domainOk(domain);
    return ergebnis && typeof ergebnis.then === 'function' ? ergebnis.then(nachDomain) : nachDomain(ergebnis);
  }, [fokus]);

  /** Vor dem Absenden, mit Domainprüfung (wartet höchstens rund 3 Sekunden). */
  const vorAbsenden = useCallback(async (roh, { telefon = '' } = {}) => (
    entscheide(roh, telefon, (domain) => pruefeEmailDomain(domain))
  ), [entscheide]);

  /**
   * Ohne Warten, für Formulare, die im selben Klick ein Fenster öffnen müssen.
   * Es zählt nur ein Ergebnis, das beim Verlassen des Feldes schon kam; sonst
   * geht die Anfrage normal durch (keine zusätzliche Abfrage im Klick).
   */
  const vorAbsendenSofort = useCallback((roh, { telefon = '' } = {}) => (
    entscheide(roh, telefon, (domain) => bekanntesDomainErgebnis(domain) !== false)
  ), [entscheide]);

  const uebernehmen = useCallback((setzen) => {
    if (hinweis?.art !== 'vorschlag') return;
    const neu = hinweis.vorschlag;
    setzen(neu);
    setHinweis(null);
    fokus();
    pruefeFeld(neu);
  }, [hinweis, fokus, pruefeFeld]);

  const feld = {
    onBlur: (event) => { pruefeFeld(event.target.value); },
    onInput: (event) => {
      if (hinweis && event.target.value.trim() !== hinweis.wert) setHinweis(null);
    },
    'aria-describedby': hinweis ? hinweisId : undefined,
  };

  return { id, anrede, hinweis, hinweisId, feld, vorAbsenden, vorAbsendenSofort, uebernehmen, pruefeFeld };
};

/** Verbindet die eigene aria-describedby eines Feldes mit der des Hinweises. */
export const beschreibtDurch = (...ids) => ids.filter(Boolean).join(' ') || undefined;

const VARIANTEN = {
  hell: {
    vorschlag: 'mt-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-slate-800',
    unbekannt: 'mt-2 rounded-xl border border-[#f3c6bb] bg-[#fff1ed] px-4 py-3 text-sm leading-6 text-[#934638]',
    knopf: 'mt-2 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#25c990] px-4 text-sm font-bold text-[#07111f] transition hover:bg-[#1db37f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7a5a]',
    klein: 'mt-1 block text-slate-600',
  },
  dunkel: {
    vorschlag: 'mt-2 rounded-xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-sm leading-6 text-amber-100',
    unbekannt: 'mt-2 rounded-xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-100',
    knopf: 'mt-2 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#25c990] px-4 text-sm font-bold text-[#07111f] transition hover:bg-[#1db37f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25c990]',
    klein: 'mt-1 block text-slate-300',
  },
};

const MARKE = '\u0000';

/**
 * Hinweis unter dem Feld. Der Bereich ist immer da (leer, solange alles passt),
 * damit Bildschirmleser die Meldung über aria-live sicher ansagen.
 */
export const EmailHinweis = ({ pruefung, onUebernehmen, variante = 'hell', className = '' }) => {
  const { t } = useTranslation('common');
  const { hinweis, hinweisId, anrede } = pruefung;
  const stil = VARIANTEN[variante] || VARIANTEN.hell;
  const text = (schluessel, werte) => t(`emailCheck.${anrede === 'du' ? 'du' : 'sie'}.${schluessel}`, werte);

  let inhalt = null;
  if (hinweis?.art === 'vorschlag') {
    const [vorher, nachher = ''] = text('vorschlag', { email: MARKE }).split(MARKE);
    inhalt = (
      <div className={stil.vorschlag} data-email-hinweis="vorschlag">
        <p>{vorher}<strong className="font-bold">{hinweis.vorschlag}</strong>{nachher}</p>
        <button type="button" className={stil.knopf} onClick={() => pruefung.uebernehmen(onUebernehmen)}>
          {text('uebernehmen')}
        </button>
        <span className={stil.klein}>{text('behalten')}</span>
      </div>
    );
  } else if (hinweis?.art === 'platzhalter') {
    inhalt = (
      <div className={stil.unbekannt} data-email-hinweis="platzhalter">
        <p className="font-semibold">{text('platzhalter')}</p>
      </div>
    );
  } else if (hinweis?.art === 'unbekannt') {
    inhalt = (
      <div className={stil.unbekannt} data-email-hinweis="unbekannt">
        <p className="font-semibold">{text('unbekannt')}</p>
        {hinweis.telefon ? <p className="mt-1">{text('unbekanntTelefon')}</p> : null}
      </div>
    );
  }

  return (
    <div id={hinweisId} aria-live="polite" className={className}>
      {inhalt}
    </div>
  );
};

export default EmailHinweis;
