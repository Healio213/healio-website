import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import CampaignShell from '@/components/campaign/CampaignShell';
import {
  CHECK_BONUS, CHECK_BONUS_ABGEMELDET, CHECK_BONUS_BESTAETIGT, CHECK_BONUS_TERMIN_PFAD,
} from '@/content/check-bonus';
import { sendeSchluessel } from '@/lib/check-bonus-eintragung';

/**
 * /check/bonus/bestaetigt und /check/bonus/abmelden (09.12.2026).
 *
 * Der Schlüssel aus der Mail geht erst nach einem Klick auf den Knopf an den
 * Server. Programme, die Links in Mails vorab öffnen (auch mit JavaScript),
 * lösen so weder Bestätigung noch Abmeldung aus. Der Schlüssel verschwindet
 * beim Laden sofort aus der Adresszeile. Die Ein-Klick-Abmeldung des
 * Mailprogramms (RFC 8058) läuft direkt über die API. Beide
 * Seiten messen nichts (Sperrlisten in analytics.js, meta-pixel.js, google-ads.js).
 */
const ART = {
  bestaetigen: { text: CHECK_BONUS_BESTAETIGT, seoTitel: null, seoText: 'Bestätigung deiner Adresse für die Auswertung aus dem Healio Bonus-Check.', icon: '/images/friendly-icons/document-check.webp' },
  abmelden: { text: CHECK_BONUS_ABGEMELDET, seoTitel: 'Abgemeldet | Healio', seoText: 'Abmeldung von den Mails zum Healio Bonus-Check.', icon: '/images/friendly-icons/privacy-lock.webp' },
};

const knopfKlasse = 'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-home-mint px-6 font-display text-lg font-extrabold text-home-midnight transition hover:bg-home-mint-active sm:w-auto sm:min-w-[260px]';
const zweitKnopfKlasse = 'inline-flex min-h-12 items-center justify-center rounded-2xl border-2 border-home-midnight/15 bg-white px-6 font-display text-base font-extrabold text-home-midnight transition hover:border-home-midnight/40';

const leseSchluessel = () => {
  if (typeof window === 'undefined') return '';
  const k = new URLSearchParams(window.location.search).get('k') || '';
  // Schlüssel sofort aus Adresszeile und Verlauf nehmen.
  try { window.history.replaceState(window.history.state, '', window.location.pathname); } catch { /* egal */ }
  return k;
};

// Überschrift und Tab-Titel folgen dem Zustand. Der Startzustand (auch im vorgerenderten HTML)
// ist „Adresse bestätigen“, nie „Adresse bestätigt“ und nie „Link gilt nicht mehr“.
export const ueberschriftFuerStand = (text, stand) => ({
  start: text.bereitTitel, bereit: text.bereitTitel, laden: text.ladenTitel, ok: text.titel, schon: text.schonTitel, ungueltig: text.ungueltigTitel, fehler: text.fehlerTitel,
})[stand];

export const seoTitelFuerStand = (text, stand) => ({
  start: text.seoTitelVorher, bereit: text.seoTitelVorher, laden: text.seoTitelVorher, ok: text.seoTitelErfolg, schon: text.seoTitelErfolg, ungueltig: text.seoTitelUngueltig, fehler: text.seoTitelFehler,
})[stand];

const CheckBonusSchluesselPage = ({ art }) => {
  const { text, seoTitel, seoText, icon } = ART[art];
  const schluessel = useRef(null);
  const [stand, setStand] = useState('start');

  useEffect(() => {
    if (schluessel.current !== null) return;
    schluessel.current = leseSchluessel();
    if (!schluessel.current) setStand(art === 'abmelden' ? 'fehler' : 'ungueltig');
    else setStand('bereit');
  }, [art]);

  const absenden = () => {
    if (stand !== 'bereit' || !schluessel.current) return;
    setStand('laden');
    sendeSchluessel(art, schluessel.current)
      .then((ergebnis) => {
        if (ergebnis.ok) setStand(ergebnis.schon && art === 'bestaetigen' ? 'schon' : 'ok');
        else if (ergebnis.fehler) setStand('fehler');
        else setStand(art === 'abmelden' ? 'fehler' : 'ungueltig');
      })
      .catch(() => setStand('fehler'));
  };

  const titel = ueberschriftFuerStand(text, stand);
  const seoTitelJeStand = art === 'bestaetigen' ? seoTitelFuerStand(text, stand) : seoTitel;
  const absatz = {
    start: text.bereitText, bereit: text.bereitText, laden: '', ok: text.text, schon: text.schonText, ungueltig: text.ungueltigText, fehler: text.fehlerText,
  }[stand];

  return (
    <CampaignShell trustNote={null}>
      <SEOHead title={seoTitelJeStand} description={seoText} canonicalUrl={`https://healio.de${text.path}`} robots="noindex, nofollow" />

      <section className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto max-w-2xl px-4 pb-10 pt-10 text-center sm:px-6 sm:pb-14 sm:pt-14" aria-live="polite">
          {stand === 'laden' ? (
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-home-mint" aria-hidden="true" />
          ) : (
            <img src={icon} alt="" width="88" height="88" className="mx-auto h-20 w-20 sm:h-[88px] sm:w-[88px]" />
          )}
          <h1 className="mt-5 font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-home-midnight [text-wrap:balance] sm:text-5xl">
            {titel}
          </h1>
          {absatz ? <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-slate-600">{absatz}</p> : null}
          {stand === 'bereit' || stand === 'start' ? (
            <button type="button" onClick={absenden} disabled={stand !== 'bereit'} data-check-bonus="schluessel-knopf" className={`mt-7 ${knopfKlasse}`}>
              {text.knopf}
            </button>
          ) : null}
          {stand === 'ungueltig' ? (
            <a href={CHECK_BONUS.path} className={`mt-6 ${zweitKnopfKlasse}`}>{text.ungueltigKnopf}</a>
          ) : null}
        </div>
      </section>

      {(stand === 'ok' || stand === 'schon') && art === 'bestaetigen' ? (
        <div className="bg-home-ice px-4 py-8 sm:px-6 sm:py-12">
          <section className="mx-auto max-w-2xl rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_24px_60px_rgba(7,17,31,0.08)] sm:p-8">
            <div className="flex items-start gap-4">
              <img src="/images/friendly-icons/verified-calendar.webp" alt="" width="64" height="64" className="hidden h-16 w-16 shrink-0 sm:block" />
              <div className="min-w-0">
                <h2 className="font-display text-xl font-extrabold tracking-tight text-home-midnight sm:text-2xl">{text.schrittTitel}</h2>
                <p className="mt-3 text-base leading-7 text-slate-700">{text.schrittText}</p>
              </div>
            </div>
            <a href={CHECK_BONUS_TERMIN_PFAD} data-check-bonus="termin" className={`mt-6 ${knopfKlasse}`}>
              {text.terminKnopf}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </section>
        </div>
      ) : null}

      {stand === 'ok' && art === 'abmelden' ? (
        <div className="bg-home-ice px-4 py-8 sm:px-6 sm:py-12">
          <section className="mx-auto max-w-2xl rounded-3xl border border-slate-100 bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-extrabold tracking-tight text-home-midnight sm:text-2xl">{text.rueckmeldungTitel}</h2>
            <p className="mt-3 text-base leading-7 text-slate-700">{text.rueckmeldungText}</p>
            <a href={text.rueckmeldungMail} className={`mt-5 ${zweitKnopfKlasse}`}>{text.rueckmeldungKnopf}</a>
          </section>
        </div>
      ) : null}
    </CampaignShell>
  );
};

export default CheckBonusSchluesselPage;
