import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import CampaignShell from '@/components/campaign/CampaignShell';
import {
  CHECK_BONUS, CHECK_BONUS_DANKE, CHECK_BONUS_DANKE_BESTAETIGEN, CHECK_BONUS_DANKE_BESTAETIGEN_ZUERST, CHECK_BONUS_TERMIN_PFAD,
} from '@/content/check-bonus';
import { antragsmaskeAktiv } from '@/config/contactChannels';
import { consumeCheckLeadPending } from '@/lib/campaign-landing';
import { trackEvent } from '@/lib/analytics';
import { trackMetaLead } from '@/lib/meta-pixel';
import { trackGoogleAdsLead } from '@/lib/google-ads';

const NAME_PATTERN = /^[\p{L}][\p{L}\s'-]{0,39}$/u;
const t = CHECK_BONUS_DANKE;
// „Abschließen“ führt direkt in den Antrag (Gedächtnis feedback_abschliessen_direkt_zum_antrag.md).
const ANTRAG_LINK = antragsmaskeAktiv('ambulant') ? '/antrag/ambulant' : '/ambulant';

const zaehleKlick = (ereignis) => {
  try { trackEvent(ereignis, { component: 'check_bonus', placement: 'danke' }); } catch { /* Messung ist optional. */ }
};

// bestaetigenZuerst: zweite Fassung (nur eine Aufgabe, keine Knöpfe zu Termin und Abschluss), standardmäßig aus.
const CheckBonusDankePage = ({ bestaetigenZuerst = CHECK_BONUS_DANKE_BESTAETIGEN_ZUERST }) => {
  const location = useLocation();
  const counted = useRef(false);
  const rawName = typeof location.state?.firstName === 'string' ? location.state.firstName.trim() : '';
  const firstName = NAME_PATTERN.test(rawName) ? rawName : '';

  // Lead zählt nur hier, nur nach einer echten, angebundenen Eintragung und nur
  // einmal. Die Messfunktionen prüfen Zustimmung und gesperrte Seiten selbst.
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    if (!consumeCheckLeadPending(CHECK_BONUS.key)) return;
    try { trackEvent('generate_lead', { component: 'check_bonus', placement: CHECK_BONUS.key }); } catch { /* Messung ist optional. */ }
    try { trackMetaLead({ content_name: CHECK_BONUS.metaContentName }); } catch { /* Messung ist optional. */ }
    try { trackGoogleAdsLead(); } catch { /* Messung ist optional. */ }
  }, []);

  return (
    <CampaignShell trustNote={null}>
      <SEOHead
        title={bestaetigenZuerst ? CHECK_BONUS_DANKE_BESTAETIGEN.seoTitel : 'Deine Auswertung ist unterwegs | Healio'}
        description="Bestätigung deiner Anfrage aus dem Healio Bonus-Check."
        canonicalUrl={`https://healio.de${CHECK_BONUS.thankYouPath}`}
        robots="noindex, nofollow"
      />

      <section className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto max-w-2xl px-4 pb-10 pt-10 text-center sm:px-6 sm:pb-14 sm:pt-14">
          <img
            src="/images/friendly-icons/document-check.webp"
            alt=""
            width="88"
            height="88"
            className="mx-auto h-20 w-20 sm:h-[88px] sm:w-[88px]"
          />
          <h1 className="mt-5 font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-home-midnight [text-wrap:balance] sm:text-5xl">
            {bestaetigenZuerst ? CHECK_BONUS_DANKE_BESTAETIGEN.titel : (firstName ? t.titelMitName(firstName) : t.titelOhneName)}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-slate-600" data-check-bonus={bestaetigenZuerst ? 'hauptaufgabe' : undefined}>
            {bestaetigenZuerst ? CHECK_BONUS_DANKE_BESTAETIGEN.aufgabe : t.text}
          </p>
        </div>
      </section>

      {bestaetigenZuerst ? null : (
      <div className="bg-home-ice px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-2xl space-y-5">
          <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_24px_60px_rgba(7,17,31,0.08)] sm:p-8">
            <div className="flex items-start gap-4">
              <img
                src="/images/friendly-icons/verified-calendar.webp"
                alt=""
                width="64"
                height="64"
                className="hidden h-16 w-16 shrink-0 sm:block"
              />
              <div className="min-w-0">
                <h2 className="font-display text-xl font-extrabold tracking-tight text-home-midnight sm:text-2xl">{t.schrittTitel}</h2>
                <p className="mt-3 text-base leading-7 text-slate-700">{t.schrittText}</p>
              </div>
            </div>
            <a
              href={CHECK_BONUS_TERMIN_PFAD}
              onClick={() => zaehleKlick('check_bonus_termin')}
              data-check-bonus="termin"
              className="mt-6 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-home-mint px-6 font-display text-lg font-extrabold text-home-midnight transition hover:bg-home-mint-active sm:w-auto sm:min-w-[260px]"
            >
              {t.terminKnopf}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </section>

          <section className="rounded-3xl border border-slate-100 bg-white p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <img
                src="/images/friendly-icons/bonus-medal.webp"
                alt=""
                width="64"
                height="64"
                loading="lazy"
                className="hidden h-16 w-16 shrink-0 sm:block"
              />
              <div className="min-w-0">
                <h2 className="font-display text-xl font-extrabold tracking-tight text-home-midnight sm:text-2xl">{t.aufgabeTitel}</h2>
                <p className="mt-3 text-base leading-7 text-slate-700">{t.aufgabeText}</p>
              </div>
            </div>
          </section>

          <section className="px-2 pt-2 text-center sm:px-0">
            <h2 className="font-display text-lg font-extrabold tracking-tight text-home-midnight">{t.selbstTitel}</h2>
            <p className="mt-2 text-base leading-7 text-slate-600">{t.selbstText}</p>
            <a
              href={ANTRAG_LINK}
              onClick={() => zaehleKlick('check_bonus_abschluss')}
              data-check-bonus="abschliessen"
              className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-home-midnight/15 bg-white px-6 font-display text-base font-extrabold text-home-midnight transition hover:border-home-midnight/40"
            >
              {t.abschliessenKnopf}
            </a>
          </section>
        </div>
      </div>
      )}
    </CampaignShell>
  );
};

export default CheckBonusDankePage;
