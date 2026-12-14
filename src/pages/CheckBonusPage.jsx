import React, { useCallback, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import CampaignShell from '@/components/campaign/CampaignShell';
import AmbulantBonusCalculator from '@/components/sections/ambulant/AmbulantBonusCalculator';
import FormHoneypot, { isHoneypotFilled } from '@/components/forms/FormHoneypot';
import EmailHinweis, { beschreibtDurch, useEmailPruefung } from '@/components/forms/EmailPruefung';
import { CHECK_BONUS, CHECK_BONUS_TEXT, checkBonusTitel, leseTitelFassung } from '@/content/check-bonus';
import { markCheckLeadPending, readCampaignSearch, readCampaignUtm } from '@/lib/campaign-landing';
import {
  FUNNEL_EINTRAGUNG_AKTIV,
  pruefeEmail,
  pruefeVorname,
  sendeBonusEintragung,
} from '@/lib/check-bonus-eintragung';
import { trackEvent } from '@/lib/analytics';
import { trackMetaRechnerStart } from '@/lib/meta-pixel';
import { BEISPIEL_GRUPPE } from '@/data/sdkAmbulantBeitraege';

const text = CHECK_BONUS_TEXT;
const form = text.eintragung;

const feldKlasse = (fehler) => `mt-2 block min-h-14 w-full rounded-2xl border-2 bg-white px-4 text-base text-home-midnight outline-none transition focus:border-home-mint ${fehler ? 'border-red-400' : 'border-slate-200'}`;

/**
 * Zielseite /check/bonus: ohne Menü, nur Logo, Impressum und Datenschutz.
 * Kernstück ist der Bonusrechner aus /ambulant (schlanke Darstellung),
 * danach die Eintragung für die Auswertung per Mail.
 */
const CheckBonusPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const fassung = leseTitelFassung(location.search);
  const begonnen = useRef(false);
  const formularRef = useRef(null);
  const [vorname, setVorname] = useState('');
  const [email, setEmail] = useState('');
  const [serie, setSerie] = useState(false);
  const [fehler, setFehler] = useState({});
  const [sendet, setSendet] = useState(false);
  const [sendeFehler, setSendeFehler] = useState(false);
  // Ergebnis und Serie kommen per Mail: ohne echte Adresse kommt nichts an.
  const mailPruefung = useEmailPruefung({ id: 'check-bonus-email', anrede: 'du' });
  // Nur die drei Beträge aus dem Rechner, nie die angekreuzten Aktivitäten.
  const ergebnisRef = useRef(null);
  const geladenAm = useRef(Date.now());
  const merkeErgebnis = useCallback((werte) => { ergebnisRef.current = werte; }, []);

  // „Einstieg begonnen“ (Messplan check_bonus_begonnen): erste Bedienung des
  // Rechners, einmal je Seitenaufruf. Beide Funktionen prüfen die Zustimmung selbst.
  const markiereBegonnen = useCallback(() => {
    if (begonnen.current) return;
    begonnen.current = true;
    try { trackEvent('check_bonus_begonnen', { component: 'check_bonus', placement: `titel_${fassung}` }); } catch { /* Messung ist optional. */ }
    try { trackMetaRechnerStart(); } catch { /* Messung ist optional. */ }
  }, [fassung]);

  const absenden = async (event) => {
    event.preventDefault();
    if (sendet) return;
    setSendeFehler(false);
    const neueFehler = {};
    if (!pruefeVorname(vorname)) neueFehler.vorname = form.fehlerVorname;
    if (!pruefeEmail(email)) neueFehler.email = form.fehlerEmail;
    setFehler(neueFehler);
    if (Object.keys(neueFehler).length > 0) return;

    const sauberVorname = vorname.trim();
    const weiter = () => navigate(`${CHECK_BONUS.thankYouPath}${readCampaignSearch(location.search)}`, {
      state: { firstName: sauberVorname },
    });

    // Bot-Eintrag: still auf die Dankeseite, ohne Versand und ohne Zählung.
    const formular = event.currentTarget;
    if (isHoneypotFilled(formular)) { weiter(); return; }

    if (!FUNNEL_EINTRAGUNG_AKTIV) { weiter(); return; }

    setSendet(true);
    const mailCheck = await mailPruefung.vorAbsenden(email);
    if (!mailCheck.weiter) {
      setSendet(false);
      return;
    }
    try {
      await sendeBonusEintragung({
        vorname: sauberVorname,
        email: email.trim(),
        serie,
        utm: readCampaignUtm(location.search),
        ergebnis: ergebnisRef.current,
        elapsedMs: Date.now() - geladenAm.current,
      });
      markCheckLeadPending(CHECK_BONUS.key);
      weiter();
    } catch {
      setSendeFehler(true);
      setSendet(false);
    }
  };

  return (
    <CampaignShell trustNote={null}>
      <SEOHead
        title={CHECK_BONUS.seoTitle}
        description={CHECK_BONUS.seoDescription}
        canonicalUrl={`https://healio.de${CHECK_BONUS.path}`}
        robots="noindex, nofollow"
      />

      <section className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-14">
          <h1 className="font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-home-midnight [text-wrap:balance] sm:text-5xl sm:leading-[1.05]">
            {checkBonusTitel(fassung)}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl sm:leading-9">
            {text.lead}
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base sm:leading-7">
            {text.bonusZusatz}
          </p>
        </div>
      </section>

      <div
        className="bg-home-ice px-3 py-6 sm:px-6 sm:py-12"
        onPointerDownCapture={markiereBegonnen}
        onKeyDownCapture={markiereBegonnen}
      >
        <AmbulantBonusCalculator
          embedded
          schlank
          defaultMonatsbeitrag={BEISPIEL_GRUPPE.AP1}
          ctaOverride={{ href: '#auswertung', label: text.rechnerKnopf }}
          onErgebnis={merkeErgebnis}
        />
      </div>

      <section id="auswertung" className="scroll-mt-4 bg-home-ice px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_24px_60px_rgba(7,17,31,0.08)] sm:p-10">
          <div className="flex items-start gap-4">
            <img
              src="/images/friendly-icons/document-check.webp"
              alt=""
              width="64"
              height="64"
              loading="lazy"
              className="hidden h-16 w-16 shrink-0 sm:block"
            />
            <div>
              <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-home-midnight sm:text-3xl">
                {form.titel}
              </h2>
              <p className="mt-3 text-base leading-7 text-slate-600">{form.text}</p>
            </div>
          </div>

          <form ref={formularRef} method="post" action="/kontakt" noValidate onSubmit={absenden} className="mt-6 space-y-5">
            <FormHoneypot id="check-bonus-website" />
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-base font-bold text-home-midnight" htmlFor="check-bonus-vorname">
                {form.vorname}
                <input
                  id="check-bonus-vorname"
                  name="vorname"
                  type="text"
                  autoComplete="given-name"
                  maxLength={40}
                  value={vorname}
                  onChange={(e) => setVorname(e.target.value)}
                  aria-invalid={Boolean(fehler.vorname)}
                  aria-describedby={fehler.vorname ? 'check-bonus-vorname-fehler' : undefined}
                  className={feldKlasse(fehler.vorname)}
                />
                {fehler.vorname ? <span id="check-bonus-vorname-fehler" className="mt-1.5 block text-sm font-semibold text-red-600">{fehler.vorname}</span> : null}
              </label>
              <label className="block text-base font-bold text-home-midnight" htmlFor="check-bonus-email">
                {form.email}
                <input
                  id="check-bonus-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={mailPruefung.feld.onBlur}
                  onInput={mailPruefung.feld.onInput}
                  aria-invalid={Boolean(fehler.email)}
                  aria-describedby={beschreibtDurch(fehler.email && 'check-bonus-email-fehler', mailPruefung.feld['aria-describedby'])}
                  className={feldKlasse(fehler.email)}
                />
                {fehler.email ? <span id="check-bonus-email-fehler" className="mt-1.5 block text-sm font-semibold text-red-600">{fehler.email}</span> : null}
              </label>
              <EmailHinweis pruefung={mailPruefung} onUebernehmen={setEmail} className="-mt-2" />
            </div>

            <label htmlFor="check-bonus-serie" className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <input
                id="check-bonus-serie"
                name="serie"
                type="checkbox"
                checked={serie}
                onChange={(e) => setSerie(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 accent-[#0b7a5a]"
              />
              <span className="text-base leading-7 text-slate-700">
                {form.serie}
                <span className="mt-1 block text-sm leading-6 text-slate-500">{form.serieHinweis}</span>
              </span>
            </label>

            <button
              type="submit"
              disabled={sendet}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-home-mint px-6 font-display text-lg font-extrabold text-home-midnight transition hover:bg-home-mint-active disabled:opacity-70"
            >
              {sendet ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
              {form.knopf}
              {!sendet ? <ArrowRight className="h-5 w-5" aria-hidden="true" /> : null}
            </button>

            {sendeFehler ? (
              <p role="alert" className="rounded-2xl bg-red-50 p-4 text-base font-semibold leading-7 text-red-700">{form.fehlerSenden}</p>
            ) : null}

            <div className="space-y-2 text-sm leading-6 text-slate-500">
              <p>{form.bestaetigung}</p>
              <p>
                {form.datenschutzVor}
                <a href="/datenschutz#bonus-check" target="_blank" rel="noopener" className="font-semibold text-slate-600 underline underline-offset-2">
                  {form.datenschutzLink}
                </a>
                .
              </p>
            </div>
          </form>
        </div>

        <div className="mx-auto mt-6 max-w-2xl space-y-2 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
          {text.fussnoten.map((note) => <p key={note}>{note}</p>)}
        </div>
      </section>
    </CampaignShell>
  );
};

export default CheckBonusPage;
