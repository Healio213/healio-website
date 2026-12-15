
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useReferrer } from '@/hooks/useReferrer';
import { useAmbulantStufe } from '@/lib/ambulant-stufe';
import { buildSdkUrl, trackSdkClick, trackIkkClick, IKK_LINK } from '@/lib/sdk-url';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, ArrowRightLeft, Plus, Minus, Pencil, ChevronDown, HeartHandshake, Check } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { TextHighlight } from '@/components/ui/ScrollAnimation';
import { trackEvent } from '@/lib/analytics';
import { calculateIkkBonus, capActivityCount } from '@/lib/ikkBonusCalculator';
import { IKK_ZUSCHUSS_DECKEL, ikkText } from '@/lib/ikkBonusStand';
import FriendlyIcon from '@/components/ui/FriendlyIcon';
import LeadCaptureLink from '@/components/LeadCaptureLink';
import { BEISPIEL_GRUPPE } from '@/data/sdkAmbulantBeitraege';
import { useLanguage } from '@/hooks/useLanguage';

// IKK classic Bonustabelle ab 2027 (81. Satzungsnachtrag, Healio/IKK-BONUS-UMSTELLUNG-2027.md).
// Stand 15.12.2026 nach Franks Vorgabe 10.12.2026: alle Rechner (/ambulant, /zahn, /stationaer,
// /check/bonus) rechnen ab sofort mit diesen Werten und dem Deckel von 500 EUR.
// Geldbonus und Zuschuss sind Alternativen; der Zuschuss beträgt das Dreifache
// des Geldbonus, höchstens die nachgewiesenen zuschussfähigen Kosten und
// höchstens IKK_ZUSCHUSS_DECKEL im Jahr. Gegenüber 2026 geändert: Zahnvorsorge,
// zahnärztliche Früherkennung und Schutzimpfung 10 statt 5 EUR, vollständige
// Mutterschaftsvorsorge pauschal 100 EUR statt 10 EUR je Untersuchung.
const ACTIVITY_DEFS = [
  // Gesetzliche Vorsorge und Impfungen
  // Bestehende Rechnergrenze für den jährlichen Beispielpfad.
  { id: 'impfung', cash: 10, subsidy: 30, countable: true, max: 8 },
  { id: 'zahn', cash: 10, subsidy: 30, countable: true, max: 2 },
  { id: 'zahnFrueh', cash: 10, subsidy: 30, countable: true, max: 6 },
  { id: 'hautkrebs', cash: 10, subsidy: 30 },
  { id: 'ultraschall', cash: 10, subsidy: 30 },
  { id: 'mammographie', cash: 10, subsidy: 30 },
  // Die vollständige Mutterschaftsvorsorge zählt ab 2027 als ein Posten.
  { id: 'mutterschaft', cash: 100, subsidy: 300 },
  { id: 'kind', cash: 10, subsidy: 30, countable: true, max: 12 },
  { id: 'jugend', cash: 10, subsidy: 30, countable: true, max: 2 },
  { id: 'amblyopie', cash: 10, subsidy: 30, countable: true, max: 2 },
  { id: 'lungenkrebs', cash: 10, subsidy: 30 },
  { id: 'checkup', cash: 10, subsidy: 30 },
  { id: 'krebs', cash: 10, subsidy: 30 },
  { id: 'darmkrebs', cash: 10, subsidy: 30 },
  // Regelmäßige Aktivitäten
  { id: 'outdoorSport', cash: 25, subsidy: 75, category: 'regular' },
  { id: 'rueckbildung', cash: 25, subsidy: 75, category: 'regular' },
  { id: 'kurs', cash: 25, subsidy: 75, category: 'regular', tip: true },
  { id: 'fitness', cash: 25, subsidy: 75, category: 'regular', tip: true },
  { id: 'sport', cash: 25, subsidy: 75, category: 'regular' },
  // Statuswerte zählen nur zusammen mit mindestens einer regelmäßigen Aktivität.
  { id: 'abzeichen', cash: 25, subsidy: 75, category: 'status' },
  { id: 'leistungsabzeichen', cash: 25, subsidy: 75, category: 'status' },
  { id: 'bmi', cash: 25, subsidy: 75, category: 'status' },
  { id: 'blutdruck', cash: 25, subsidy: 75, category: 'status' },
  // Einen Nichtraucherstatus bonifiziert die IKK classic nicht (Infoblatt 04/2026
  // Nr. 50 bis 53, Satzung § 34 Abs. 2 Nr. 4 e bis h); Posten am 16.10.2026 entfernt.
];

// Schalter „Ich bin schwanger“ (Frank 11.10.2026, Korb korrigiert 16.10.2026): derselbe Korb
// wie die IKK-Kachel auf kassenboost.de, jeder Posten steht in Infoblatt 04/2026 und § 34 der
// Satzung: vollständige Mutterschaftsvorsorge, 2 Schutzimpfungen, Check-up,
// Krebsfrüherkennung, 2 Zahnvorsorgen, fünf regelmäßige Aktivitäten, vier Statuswerte.
// Mit den Werten ab 2027 sind das 385 EUR Geldbonus und rechnerisch 1.155 EUR Zuschuss,
// ausgezahlt höchstens 500 EUR. Ultraschall (Nr. 08, Männer ab 65), Z1 bis Z6 (Bonuskonto
// des Kindes) und Nichtraucher (kein Satzungsposten) gehören nicht hinein.
const PREGNANT_SELECTION = {
  mutterschaft: true,
  impfung: 2,
  checkup: true,
  krebs: true,
  zahn: 2,
  kurs: true,
  fitness: true,
  sport: true,
  outdoorSport: true,
  rueckbildung: true,
  abzeichen: true,
  leistungsabzeichen: true,
  bmi: true,
  blutdruck: true,
};

// Schlanke Darstellung (/check/bonus): zuerst nur die häufigsten Aktivitäten.
// Das Beispiel (EXAMPLE_SELECTION) liegt vollständig in dieser Liste.
const SCHLANK_HAEUFIG = ['zahn', 'checkup', 'krebs', 'impfung', 'fitness', 'sport', 'kurs', 'bmi', 'blutdruck'];
const SCHLANK_TEXT = {
  hinweis: 'Ein Beispiel ist vorausgewählt. Passe es an, der Zuschuss im Jahr rechnet sofort mit.',
  weitere: 'Weitere Aktivitäten anzeigen',
  weniger: 'Weniger anzeigen',
  soRechnen: 'So rechnen wir',
  satzGedeckt: (jahr) => `In diesem Beispiel deckt der Zuschuss deinen Jahresbeitrag von ${jahr} € für Ambulant 100.`,
  satzTeil: (zuschuss, jahr) => `Der Zuschuss trägt ${zuschuss} € von deinem Jahresbeitrag (${jahr} €) für Ambulant 100.`,
  // Zur Anzeige ausgewertet, damit ein über Mitternacht offener Tab mitwechselt.
  stand: () => ikkText(
    'Gerechnet mit den Bonuswerten der IKK classic ab 2027, laut Satzung höchstens 500 € Zuschuss im Jahr.',
    'Gerechnet mit den Bonuswerten der IKK classic 2027, laut Satzung höchstens 500 € Zuschuss im Jahr.',
  ),
};

// Offizielle Quelle der Werte ab 2027: 81. Satzungsnachtrag der IKK classic.
const IKK_BONUS_QUELLE = 'https://cdn.ikk-classic.de/exporter/20153-bekanntmachung81.pdf';

// ctaOverride: { href, label } ersetzt den SDK-Abschluss-CTA, z.B. auf /zahn
// (dort soll der Button zur Tarif-Weiche scrollen statt zur SDK-Strecke).
// Seitenspezifische Angaben (Beispielbeitrag, Tarifzeile, "Unterm Strich"-Werte)
// kommen per Props, damit /zahn und /stationaer nicht die Ambulant-Werte zeigen.
const AmbulantBonusCalculator = ({
  ctaOverride,
  secondaryCtaOverride,
  tarifTypes = 'Ambulant',
  defaultMonatsbeitrag = BEISPIEL_GRUPPE.AP1,
  tariffInfoText,
  effectiveLabel,
  effectiveValue,
  effectiveNote,
  bonusPayoutText,
  calculatorHint,
  embedded = false,
  // schlank (08.12.2026, Zielseite /check/bonus): eigene, kurze Darstellung mit
  // derselben Rechnung und denselben Werten. Siehe Block „Schlanke Darstellung“.
  schlank = false,
  // Nur /check/bonus (09.12.2026): meldet die drei Beträge für die Auswertung per
  // Mail. Nie die angekreuzten Aktivitäten, darin stecken Gesundheitsangaben.
  onErgebnis,
}) => {
  const { t, i18n } = useTranslation('ambulant');
  const referrer = useReferrer();
  const gemerkteStufe = useAmbulantStufe();
  const calculatorUrl = buildSdkUrl({ ref: referrer, tarifTypes, stufe: gemerkteStufe });
  const ikkLink = IKK_LINK;

  const handleOverrideClick = (e) => {
    if (ctaOverride && ctaOverride.href.startsWith('#')) {
      e.preventDefault();
      const element = document.getElementById(ctaOverride.href.slice(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const ACTIVITIES = useMemo(() => ACTIVITY_DEFS.map(def => ({
    ...def,
    title: t(`bonusCalculator.activities.${def.id}.title`),
    desc: t(`bonusCalculator.activities.${def.id}.desc`),
    unit: t(`bonusCalculator.activities.${def.id}.unit`, { defaultValue: '' }),
  })), [t]);

  // Seitenspezifischer Orientierungswert; im eingebetteten Ambulant-Funnel
  // wird der aktuell veröffentlichte SDK-Wert explizit übergeben.
  const DEFAULT_MONATSBEITRAG = defaultMonatsbeitrag;

  // Typische Beispiel-Vorauswahl (Conversion-Paket 2, 17.08.2026): Der Rechner
  // begrüßte Besucher vorher mit 0 EUR Bonus und negativem Ergebnis in Warngelb,
  // das exakte Gegenteil des Hero-Versprechens. Das UI kennzeichnet die
  // Vorauswahl ausdrücklich als anpassbares Beispiel.
  // Altersgerecht (Marktanalyse W5, 06.10.2026): Die Beispielbeiträge gelten
  // für 30-Jährige (/stationaer, /ambulant 21 bis 30). Die Hautkrebsvorsorge
  // zählt erst ab 35 und ist deshalb nicht vorausgewählt; sonst wirkte SP2 im
  // Beispiel fast voll gedeckt. Mit den Werten ab 2027 130 EUR Geldbonus, also 390 EUR Zuschuss.
  const EXAMPLE_SELECTION = {
    kurs: true,
    fitness: true,
    checkup: true,
    zahn: 2,
    blutdruck: true,
    bmi: true,
  };

  const { getPath } = useLanguage();
  const [selectedActivities, setSelectedActivities] = useState(EXAMPLE_SELECTION);
  const [pregnant, setPregnant] = useState(false);
  const selectionBeforePregnant = useRef(null);
  // Follow the selected tariff's example until the visitor enters a personal
  // premium. Changing tariff must preserve their activities and own input.
  const [customMonatsbeitrag, setMonatsbeitrag] = useState(null);
  const monatsbeitrag = customMonatsbeitrag ?? DEFAULT_MONATSBEITRAG;
  const [beitragEditing, setBeitragEditing] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [weitereOffen, setWeitereOffen] = useState(false);
  const beitragInputRef = useRef(null);
  const analyticsTimer = useRef(null);
  const usageTracked = useRef(false);

  const handleToggle = (id) => {
    setSelectedActivities((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleCount = (id, delta, max) => {
    setSelectedActivities((prev) => {
      const current = Number(prev[id]);
      const next = capActivityCount((Number.isFinite(current) ? current : 0) + delta, max);
      return { ...prev, [id]: next };
    });
  };

  const handlePregnantToggle = () => {
    if (!pregnant) {
      selectionBeforePregnant.current = selectedActivities;
      setSelectedActivities(PREGNANT_SELECTION);
      setPregnant(true);
      trackEvent('bonus_calculator_pregnant', { component: 'bonus_calculator', interaction_type: 'toggle_on' });
    } else {
      setSelectedActivities(selectionBeforePregnant.current || EXAMPLE_SELECTION);
      setPregnant(false);
    }
  };

  const handleReset = () => {
    setPregnant(false);
    setSelectedActivities({});
    setMonatsbeitrag(null);
  };

  const handleBeitragChange = (e) => {
    const val = e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.');
    // Keep a trailing decimal separator while typing, otherwise "30,50"
    // becomes "3050" when React renders the intermediate number 30 again.
    setMonatsbeitrag(val);
  };

  const handleBeitragBlur = () => {
    setBeitragEditing(false);
    if (monatsbeitrag === '' || !Number.isFinite(Number(monatsbeitrag)) || monatsbeitrag < 0) {
      setMonatsbeitrag(null);
    } else if (customMonatsbeitrag !== null) {
      setMonatsbeitrag(Number(monatsbeitrag));
    }
  };

  const numberLocale = i18n.language?.startsWith('en') ? 'en-US' : 'de-DE';
  const formatEuro = (value) => new Intl.NumberFormat(numberLocale, {
    minimumFractionDigits: Number.isInteger(Number(value)) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

  const jahresbeitrag = Math.round((monatsbeitrag || 0) * 1200) / 100;

  const hasRegularActivity = useMemo(() => ACTIVITY_DEFS.some((activity) => (
    activity.category === 'regular' && Boolean(selectedActivities[activity.id])
  )), [selectedActivities]);

  const hasBlockedStatusValue = useMemo(() => !hasRegularActivity && ACTIVITY_DEFS.some((activity) => (
    activity.category === 'status' && Boolean(selectedActivities[activity.id])
  )), [hasRegularActivity, selectedActivities]);

  // Zuschuss laut Satzung ab 2027 höchstens IKK_ZUSCHUSS_DECKEL im Jahr.
  const { totalCashBonus, totalSubsidyPotential, uncappedSubsidyPotential } = useMemo(() => calculateIkkBonus({
    activityDefs: ACTIVITY_DEFS,
    selectedActivities,
    hasRegularActivity,
    subsidyCap: IKK_ZUSCHUSS_DECKEL,
  }), [hasRegularActivity, selectedActivities]);
  const zuschussGedeckelt = uncappedSubsidyPotential > IKK_ZUSCHUSS_DECKEL;

  const anrechenbarerZuschuss = Math.min(totalSubsidyPotential, jahresbeitrag);
  const effektivKosten = Math.max(0, Math.round((jahresbeitrag - anrechenbarerZuschuss) * 100) / 100);
  const ungenutztesZuschusspotenzial = Math.max(0, Math.round((totalSubsidyPotential - anrechenbarerZuschuss) * 100) / 100);
  // Deckt der Zuschuss im Beispiel den Jahresbeitrag, zeigt der Rechner keine
  // "0 €" als effektive Kosten, sondern einen bedingten Satz. "Effektiv 0 €"
  // hat Frank auf /zahn im Juli gestrichen; die Rote Linie verbietet pauschale
  // 0-EUR-Aussagen (Healio/CONTENT-ROTE-LINIE-B2C.md).
  const bonusDecktBeispiel = effektivKosten === 0 && anrechenbarerZuschuss > 0;

  useEffect(() => {
    if (typeof onErgebnis !== 'function') return;
    onErgebnis({ zuschuss: anrechenbarerZuschuss, jahresbeitrag, geldbonus: totalCashBonus });
  }, [onErgebnis, anrechenbarerZuschuss, jahresbeitrag, totalCashBonus]);

  const trackUsage = useCallback(() => {
    if (totalSubsidyPotential === 0 || usageTracked.current) return;
    const tracked = trackEvent('bonus_calculator_used', {
      component: 'bonus_calculator',
      interaction_type: 'configured',
    });
    if (tracked) usageTracked.current = true;
  }, [totalSubsidyPotential]);

  useEffect(() => {
    if (totalSubsidyPotential === 0) return;
    if (analyticsTimer.current) clearTimeout(analyticsTimer.current);
    analyticsTimer.current = setTimeout(trackUsage, 1500);
    return () => { if (analyticsTimer.current) clearTimeout(analyticsTimer.current); };
  }, [totalSubsidyPotential, trackUsage]);

  useEffect(() => {
    if (beitragEditing && beitragInputRef.current) {
      beitragInputRef.current.focus();
      beitragInputRef.current.select();
    }
  }, [beitragEditing]);

  // Parse title with <highlight> tags
  const rawTitle = t('bonusCalculator.title');
  const titleParts = rawTitle.split(/<highlight>(.*?)<\/highlight>/);

  // ── Schlanke Darstellung (/check/bonus, 08.12.2026) ─────────────────────────
  // Gleiche Auswahl, gleiche Rechnung (calculateIkkBonus), gleiche Werte. Zuerst
  // die häufigsten Aktivitäten, der Rest im Aufklapper; Ergebnis kurz, Rechenweg
  // unter „So rechnen wir“. Das vorausgewählte Beispiel liegt in der kurzen Liste.
  if (schlank) {
    const istHaeufig = (id) => SCHLANK_HAEUFIG.includes(id);
    const haeufige = SCHLANK_HAEUFIG
      .map((id) => ACTIVITIES.find((activity) => activity.id === id))
      .filter(Boolean);
    const weitere = ACTIVITIES.filter((activity) => !istHaeufig(activity.id));
    const weitereGewaehlt = weitere.filter((activity) => Boolean(selectedActivities[activity.id])).length;

    const zeile = (activity) => {
      const isMulti = !!activity.countable;
      const count = isMulti ? capActivityCount(selectedActivities[activity.id], activity.max) : 0;
      const isActive = isMulti ? count > 0 : !!selectedActivities[activity.id];
      const statusBlocked = activity.category === 'status' && isActive && !hasRegularActivity;
      const betrag = (isMulti ? Math.max(count, 1) : 1) * activity.subsidy;
      const rahmen = isActive ? 'border-healio-primary bg-healio-light' : 'border-gray-200 bg-white';
      const text = (
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold leading-snug text-home-midnight">{activity.title}</span>
          <span className={`mt-0.5 block text-sm leading-snug ${statusBlocked ? 'font-semibold text-amber-700' : 'text-gray-500'}`}>
            {statusBlocked ? t('bonusCalculator.notCounted') : activity.desc}
          </span>
        </span>
      );
      if (!isMulti) {
        return (
          <button
            key={activity.id}
            type="button"
            role="checkbox"
            aria-checked={isActive}
            onClick={() => handleToggle(activity.id)}
            data-healio-calculator-zeile={activity.id}
            className={`flex min-h-[60px] w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${rahmen}`}
          >
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${isActive ? 'border-healio-primary bg-healio-primary text-white' : 'border-gray-300 bg-white'}`} aria-hidden="true">
              {isActive ? <Check className="h-4 w-4" strokeWidth={3} /> : null}
            </span>
            {text}
            <span className={`shrink-0 whitespace-nowrap text-base font-extrabold ${statusBlocked ? 'text-amber-700' : 'text-[#0b7a57]'}`}>{betrag} €</span>
          </button>
        );
      }
      return (
        <div key={activity.id} data-healio-calculator-zeile={activity.id} className={`flex min-h-[60px] items-center gap-3 rounded-xl border-2 px-3 py-2 ${rahmen}`}>
          {text}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => handleCount(activity.id, -1, activity.max)}
              aria-label={`${activity.title}: ${t('bonusCalculator.decrease')}`}
              disabled={count <= 0}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-600 disabled:opacity-30"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-6 text-center text-lg font-bold text-home-midnight" aria-live="polite">{count}</span>
            <button
              type="button"
              onClick={() => handleCount(activity.id, 1, activity.max)}
              aria-label={`${activity.title}: ${t('bonusCalculator.increase')}`}
              disabled={count >= activity.max}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-600 disabled:opacity-30"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      );
    };

    const rechenZeile = (label, wert, stark = false) => (
      <div className={`flex justify-between gap-3 py-1 ${stark ? 'font-extrabold text-white' : 'text-white/85'}`}>
        <span>{label}</span>
        <span className="shrink-0 whitespace-nowrap font-bold">{wert}</span>
      </div>
    );

    return (
      <section id="bonus-calculator" className="font-sans">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 lg:flex-row lg:gap-10">
          <div className="w-full rounded-2xl border border-gray-100 bg-white p-4 shadow-lg sm:p-6 lg:w-[58%]">
            <h2 className="text-xl font-extrabold text-home-midnight sm:text-2xl">{t('bonusCalculator.selectActivities')}</h2>
            <p className="mt-1 text-sm leading-6 text-gray-600 sm:text-base">{SCHLANK_TEXT.hinweis}</p>

            <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-1">
              {haeufige.map(zeile)}
            </div>

            <button
              type="button"
              onClick={() => setWeitereOffen((offen) => !offen)}
              aria-expanded={weitereOffen}
              aria-controls="bonus-weitere"
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 px-4 text-base font-bold text-home-midnight hover:border-gray-400"
            >
              {weitereOffen ? SCHLANK_TEXT.weniger : `${SCHLANK_TEXT.weitere} (${weitere.length})`}
              {!weitereOffen && weitereGewaehlt > 0 ? <span className="text-sm font-semibold text-[#0b7a57]">{weitereGewaehlt} gewählt</span> : null}
              <ChevronDown className={`h-5 w-5 transition-transform ${weitereOffen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            {weitereOffen ? (
              <div id="bonus-weitere" className="mt-3">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-1">
                  {weitere.map(zeile)}
                </div>
                <div className="mt-4 rounded-xl border border-home-mint/20 bg-healio-light p-4">
                  <p className="text-base font-bold text-home-midnight">{t('bonusCalculator.trustNote')}</p>
                  <p className="mt-1 text-sm leading-6 text-home-midnight">{t('bonusCalculator.trustNoteDesc')}</p>
                </div>
                <button type="button" onClick={handleReset} className="mt-3 text-sm font-medium text-gray-500 underline">
                  {t('bonusCalculator.resetSelection')}
                </button>
              </div>
            ) : null}

            {hasBlockedStatusValue ? (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900" role="status">
                {t('bonusCalculator.statusCondition')}
              </p>
            ) : null}
          </div>

          <div className="w-full lg:sticky lg:top-6 lg:w-[42%]">
            <div className="rounded-2xl bg-home-midnight p-5 text-white shadow-xl sm:p-7">
              <p className="text-base font-semibold text-white/85">{t('bonusCalculator.yourBonus')}</p>
              <p className="mt-1 text-5xl font-extrabold tracking-tight sm:text-6xl" aria-live="polite" aria-atomic="true">
                {formatEuro(anrechenbarerZuschuss)} €
              </p>
              <p className="mt-3 text-base leading-7 text-white/90">
                {bonusDecktBeispiel
                  ? SCHLANK_TEXT.satzGedeckt(formatEuro(jahresbeitrag))
                  : SCHLANK_TEXT.satzTeil(formatEuro(anrechenbarerZuschuss), formatEuro(jahresbeitrag))}
              </p>
              <p className="mt-2 text-sm leading-6 text-white/70">{t('bonusCalculator.choiceDisclaimer')}</p>
              <p className="mt-1 text-sm leading-6 text-white/70" data-check-bonus="ikk-stand">{SCHLANK_TEXT.stand()}</p>

              <a
                href={ctaOverride?.href || '#auswertung'}
                onClick={handleOverrideClick}
                className="mt-5 inline-flex min-h-14 w-full items-center justify-center rounded-xl bg-home-mint px-5 text-center text-base font-extrabold text-home-midnight transition hover:bg-home-mint-active"
              >
                {ctaOverride?.label || t('bonusCalculator.ctaCalculate')}
              </a>

              <details className="group mt-4 rounded-xl bg-white/10 px-4 py-1 text-sm">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold text-white [&::-webkit-details-marker]:hidden">
                  {SCHLANK_TEXT.soRechnen}
                  <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="pb-3 leading-6">
                  <p className="pb-1 text-white/70">{tariffInfoText || t('bonusCalculator.tariffInfo')}</p>
                  {rechenZeile(t('bonusCalculator.yourMonthly'), `${formatEuro(monatsbeitrag)} ${t('bonusCalculator.perMonth')}`)}
                  {rechenZeile(t('bonusCalculator.yearlyContribution'), `${formatEuro(jahresbeitrag)} €`)}
                  {rechenZeile(t('bonusCalculator.subsidyPotentialLabel'), `${formatEuro(totalSubsidyPotential)} €`)}
                  {rechenZeile(t('bonusCalculator.eligibleSubsidyLabel'), `${formatEuro(anrechenbarerZuschuss)} €`, true)}
                  {/* Keine pauschale „0 €“ (Rote Linie B2C): bei gedecktem Beitrag nur der bedingte Satz oben. */}
                  {!bonusDecktBeispiel ? rechenZeile(t('bonusCalculator.effectiveCosts'), `${formatEuro(effektivKosten)} €`) : null}
                  {rechenZeile(t('bonusCalculator.orCashBonus'), `${formatEuro(totalCashBonus)} €`)}
                  {ungenutztesZuschusspotenzial > 0 ? (
                    <p className="mt-2 text-white/75">{t('bonusCalculator.unusedPotential', { amount: formatEuro(ungenutztesZuschusspotenzial) })}</p>
                  ) : null}
                  <p className="mt-2 text-white/75">{t('bonusCalculator.effectiveNote')}</p>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="bonus-calculator" className={`scroll-mt-24 font-sans ${embedded ? 'bg-transparent py-0' : 'bg-white py-12 md:py-24'}`}>
      <div className={embedded ? 'mx-auto max-w-7xl' : 'container mx-auto px-4 max-w-7xl'}>
        {/* Header Section */}
        {!embedded && <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-controls="bonus-calculator-content"
          className="mb-6 flex w-full items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-white p-5 text-left shadow-lg md:hidden"
        >
          <div>
            <h2 className="text-2xl font-extrabold leading-tight text-healio-dark">
              {titleParts.map((part, i) =>
                i % 2 === 1
                  ? <TextHighlight key={i}>{part}</TextHighlight>
                  : <React.Fragment key={i}>{part}</React.Fragment>
              )}
            </h2>
            <p className="mt-2 text-base font-medium leading-relaxed text-gray-600">
              {t('bonusCalculator.subtitle')}
            </p>
          </div>
          <ChevronDown className={`h-6 w-6 flex-shrink-0 text-healio-primary-dark transition-transform ${mobileOpen ? 'rotate-180' : ''}`} />
        </button>}

        <div className={`${embedded ? 'hidden' : 'hidden md:block'} text-center mb-16`}>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-extrabold text-healio-dark mb-4"
          >
            {titleParts.map((part, i) =>
              i % 2 === 1
                ? <TextHighlight key={i}>{part}</TextHighlight>
                : <React.Fragment key={i}>{part}</React.Fragment>
            )}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto font-medium"
          >
            {t('bonusCalculator.subtitle')}
          </motion.p>
        </div>

        {/* Two Column Layout */}
        <div id="bonus-calculator-content" className={`${embedded || mobileOpen ? 'flex' : 'hidden'} md:flex flex-col lg:flex-row gap-6 lg:gap-12 items-start relative`}>

          {/* Left Column: Checkboxes (60%) */}
          <div className="w-full lg:w-[60%] bg-white rounded-2xl p-3 sm:p-6 lg:p-8 shadow-lg border border-gray-100">
            <button
              type="button"
              role="switch"
              aria-checked={pregnant}
              onClick={handlePregnantToggle}
              data-healio-nita-avoid
              data-healio-calculator="pregnant-switch"
              className={`mb-5 flex min-h-14 w-full items-center justify-between gap-4 rounded-xl border-2 px-4 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-healio-primary ${pregnant ? 'border-healio-primary bg-healio-light' : 'border-gray-200 bg-white hover:border-gray-300'}`}
            >
              <span className="min-w-0">
                <span className="block font-bold text-healio-dark">{t('bonusCalculator.pregnantLabel')}</span>
                <span className="mt-0.5 block text-base leading-snug text-gray-600">{t('bonusCalculator.pregnantHint')}</span>
              </span>
              <span className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors ${pregnant ? 'bg-healio-primary' : 'bg-gray-300'}`} aria-hidden="true">
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${pregnant ? 'left-[1.375rem]' : 'left-0.5'}`} />
              </span>
            </button>
            <h3 className="text-2xl font-bold text-healio-dark mb-2">{t('bonusCalculator.selectActivities')}</h3>
            {!pregnant && <p className="mb-4 text-base md:mb-6 font-medium leading-relaxed text-gray-600">{t('bonusCalculator.exampleNote')}</p>}

            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-4 lg:grid-cols-1 xl:grid-cols-2">
              {ACTIVITIES.map((activity, index) => {
                const def = ACTIVITY_DEFS[index];
                const isMulti = !!def.countable;
                const count = isMulti ? capActivityCount(selectedActivities[def.id], def.max) : 0;
                const isActive = isMulti ? count > 0 : !!selectedActivities[def.id];
                const units = isMulti ? count : 1;
                const displayCash = units * def.cash;
                const displaySubsidy = units * def.subsidy;
                const statusBlocked = def.category === 'status' && isActive && !hasRegularActivity;

                return (
                  <motion.div
                    key={def.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex items-start gap-3 p-3 md:p-4 rounded-xl border-2 transition-all duration-300 select-none
                      ${isActive
                        ? 'border-healio-primary bg-healio-light'
                        : 'border-gray-100 hover:border-gray-200 bg-white hover:shadow-md'
                      } ${!isMulti ? 'cursor-pointer' : ''}`}
                    onClick={!isMulti ? () => handleToggle(def.id) : undefined}
                    onKeyDown={!isMulti ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleToggle(def.id);
                      }
                    } : undefined}
                    role={!isMulti ? 'checkbox' : undefined}
                    aria-checked={!isMulti ? isActive : undefined}
                    aria-label={!isMulti ? `${activity.title}. ${activity.desc}. ${def.cash} ${t('bonusCalculator.cashShort')}, ${def.subsidy} ${t('bonusCalculator.subsidyShort')}.` : undefined}
                    tabIndex={!isMulti ? 0 : undefined}
                  >
                    {!isMulti && (
                      <div className="mt-1">
                        <Checkbox
                          id={def.id}
                          checked={isActive}
                          tabIndex={-1}
                          aria-hidden="true"
                          className="pointer-events-none data-[state=checked]:bg-healio-primary data-[state=checked]:border-healio-primary"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0 hyphens-auto [hyphenate-limit-chars:10_4_4] [overflow-wrap:anywhere]" lang={i18n.language?.startsWith('en') ? 'en' : 'de'}>
                      <div className="font-bold text-healio-dark leading-tight mb-1">
                        {activity.title}
                        {def.tip && <span className="ml-2 inline-block bg-amber-100 text-amber-800 text-xs uppercase font-bold px-1.5 py-0.5 rounded">{t('bonusCalculator.tip')}</span>}
                      </div>
                      <div className={`text-base leading-snug ${def.tip ? 'text-amber-700 font-medium' : 'text-gray-600'}`}>
                        {activity.desc}
                      </div>
                      {isMulti && (
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => handleCount(def.id, -1, def.max)}
                            aria-label={`${activity.title}: ${t('bonusCalculator.decrease')}`}
                            data-healio-nita-avoid
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 text-gray-500 transition-colors hover:border-healio-primary hover:bg-gray-100 hover:text-healio-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-healio-primary focus-visible:ring-offset-2 disabled:opacity-30"
                            disabled={count === 0}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center font-bold text-healio-dark text-lg">{count}</span>
                          <button
                            type="button"
                            onClick={() => handleCount(def.id, 1, def.max)}
                            aria-label={`${activity.title}: ${t('bonusCalculator.increase')}`}
                            data-healio-nita-avoid
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 text-gray-500 transition-colors hover:border-healio-primary hover:bg-gray-100 hover:text-healio-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-healio-primary focus-visible:ring-offset-2 disabled:opacity-30"
                            disabled={count >= def.max}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <span className="ml-1 shrink-0 whitespace-nowrap text-sm text-gray-500">
                            {def.max ? `${t('bonusCalculator.max')} ${def.max}` : activity.unit}
                          </span>
                        </div>
                      )}
                      {/* Beträge unter dem Text statt in einer eigenen rechten Spalte:
                          So bleibt für Titel und Beschreibung in 16 px genug Breite
                          (Frank 30.09.2026: Schrift zu klein). */}
                      <div className={`mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 whitespace-nowrap md:mt-2 ${statusBlocked ? 'text-amber-700' : 'text-[#0b7a57]'}`}>
                        {isMulti && count > 1 && (
                          <span className="text-sm font-normal text-gray-500">{count}×</span>
                        )}
                        <span className="text-sm font-bold">{displayCash} € {t('bonusCalculator.cashShort')}</span>
                        <span className="text-base font-extrabold">{displaySubsidy} € {t('bonusCalculator.subsidyShort')}</span>
                        {statusBlocked && <span className="text-sm font-bold">{t('bonusCalculator.notCounted')}</span>}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {hasBlockedStatusValue && (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-base font-medium leading-relaxed text-amber-900" role="status">
                {t('bonusCalculator.statusCondition')}
              </div>
            )}

            {/* Vertrauens-Hinweis */}
            <div className="mt-4 bg-healio-light border border-home-mint/20 rounded-xl p-3 md:mt-6 md:p-4 flex gap-3 items-start">
              <HeartHandshake className="mt-0.5 h-5 w-5 flex-shrink-0 text-healio-primary-dark" aria-hidden="true" />
              <div className="min-w-0 hyphens-auto [hyphenate-limit-chars:10_4_4]">
                <p className="text-base font-bold text-home-midnight mb-1">{t('bonusCalculator.trustNote')}</p>
                <p className="text-base text-home-midnight leading-relaxed">
                  {t('bonusCalculator.trustNoteDesc')}
                </p>
                <a
                  href={IKK_BONUS_QUELLE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex text-sm font-bold text-home-midnight underline decoration-home-mint underline-offset-2 hover:text-healio-primary-dark"
                >
                  {t('bonusCalculator.officialSource')}
                </a>
              </div>
            </div>

            <div className="mt-4 text-center md:text-left">
              <button
                onClick={handleReset}
                className="text-gray-500 hover:text-healio-dark underline text-base font-medium transition-colors"
              >
                {t('bonusCalculator.resetSelection')}
              </button>
            </div>
          </div>

          {/* Right Column: Sticky Result Box (40%) */}
          <div className="w-full lg:w-[40%] lg:sticky lg:top-24">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#081f2b] via-[#064b3d] to-[#03362f] p-4 shadow-xl sm:p-8 xl:p-10"
            >
              <div className="relative z-10 text-center">
                <h3 className="text-xl lg:text-2xl font-semibold text-white mb-2 md:mb-4">
                  {t('bonusCalculator.yourBonus')}
                </h3>

                <div className="flex justify-center items-center h-20 mb-3 md:h-32 md:mb-6" aria-live="polite" aria-atomic="true">
                  <AnimatePresence mode="popLayout">
                    <motion.div
                      key={anrechenbarerZuschuss}
                      initial={{ scale: 0.8, opacity: 0, y: 20 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 1.2, opacity: 0, y: -20 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-white"
                    >
                      {formatEuro(anrechenbarerZuschuss)} €
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Netto-Vergleich mit editierbarem Beitrag */}
                <div className="bg-white/15 rounded-xl p-3 mb-4 md:p-4 md:mb-6 backdrop-blur-sm">
                  <p className="text-white/85 text-base font-medium mb-3">{tariffInfoText || t('bonusCalculator.tariffInfo')}</p>

                  {/* Editierbarer Monatsbeitrag */}
                  <div className="flex flex-wrap justify-between items-center gap-x-3 gap-y-1 text-left text-white text-base mb-2">
                    <span>{t('bonusCalculator.yourMonthly')}</span>
                    {beitragEditing ? (
                      <div className="ml-auto flex shrink-0 items-center gap-1">
                        <input
                          ref={beitragInputRef}
                          type="text"
                          inputMode="decimal"
                          aria-label={t('bonusCalculator.monthlyInputLabel')}
                          value={monatsbeitrag}
                          onChange={handleBeitragChange}
                          onBlur={handleBeitragBlur}
                          onKeyDown={(e) => e.key === 'Enter' && handleBeitragBlur()}
                          className="w-20 bg-white/20 border border-white/40 rounded px-2 py-0.5 text-white text-right font-bold text-base focus:outline-none focus:border-white"
                        />
                        <span className="font-bold">€</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setBeitragEditing(true)}
                        aria-label={t('bonusCalculator.editMonthlyLabel', { amount: formatEuro(monatsbeitrag) })}
                        className="ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap font-bold hover:bg-white/10 rounded px-2 py-0.5 transition-colors group"
                      >
                        <span>{formatEuro(monatsbeitrag)} {t('bonusCalculator.perMonth')}</span>
                        <Pencil className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap justify-between gap-x-3 text-left text-white text-base mb-1">
                    <span>{t('bonusCalculator.yearlyContribution')}</span>
                    <span className="ml-auto shrink-0 whitespace-nowrap font-bold">{formatEuro(jahresbeitrag)} €</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-3 text-left text-white text-base mb-1">
                    <span>{t('bonusCalculator.subsidyPotentialLabel')}</span>
                    <span className="ml-auto shrink-0 whitespace-nowrap font-bold">{formatEuro(totalSubsidyPotential)} €</span>
                  </div>
                  {zuschussGedeckelt && (
                    <p className="mb-1 text-left text-base leading-relaxed text-white/85" data-healio-calculator="subsidy-cap">
                      {t('bonusCalculator.subsidyCapNote', { amount: formatEuro(IKK_ZUSCHUSS_DECKEL) })}
                    </p>
                  )}
                  <div className="flex flex-wrap justify-between gap-x-3 text-left text-base pt-2 border-t border-white/30 font-extrabold text-green-100">
                    <span>{t('bonusCalculator.eligibleSubsidyLabel')}</span>
                    <span className="ml-auto shrink-0 whitespace-nowrap">{formatEuro(anrechenbarerZuschuss)} €</span>
                  </div>

                  <div className="mt-3 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-left text-base text-white">
                    <span className="font-semibold">{t('bonusCalculator.orCashBonus')}</span>{' '}
                    <span className="whitespace-nowrap font-extrabold">{formatEuro(totalCashBonus)} €</span>
                  </div>

                  {ungenutztesZuschusspotenzial > 0 && (
                    <p className="mt-3 text-left text-base leading-relaxed text-white/85">
                      {t('bonusCalculator.unusedPotential', { amount: formatEuro(ungenutztesZuschusspotenzial) })}
                    </p>
                  )}

                  <p className="mt-2 text-base leading-relaxed text-white/85">
                    {t(customMonatsbeitrag === null ? 'bonusCalculator.editHint' : 'bonusCalculator.customPremiumNote')}
                  </p>
                </div>

                {pregnant && (
                  <div className="mb-4 rounded-xl border border-white/25 bg-white/10 p-4 text-left text-base leading-relaxed text-white" data-healio-calculator="pregnant-note">
                    <p className="font-bold">{t('bonusCalculator.pregnantResultTitle')}</p>
                    <p className="mt-1 text-white/90">{t('bonusCalculator.pregnantResultText')}</p>
                    <Link to={getPath('schwangerschaft')} className="mt-2 inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4">{t('bonusCalculator.pregnantLink')}</Link>
                  </div>
                )}

                {/* Der Tausch unterm Strich: effektive Kosten gegen 3.000-EUR-Budget */}
                <div className="bg-white rounded-xl p-4 mb-4 md:p-5 md:mb-6 text-left shadow-lg">
                  <p className="text-healio-dark text-sm font-extrabold uppercase tracking-wide mb-3">
                    {t('bonusCalculator.effectiveTitle')}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gray-600 text-base font-medium">{t('bonusCalculator.effectiveCosts')}</span>
                    {!bonusDecktBeispiel && (
                      <AnimatePresence mode="popLayout">
                        <motion.span
                          key={effektivKosten}
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 1.1, opacity: 0 }}
                          className="text-3xl font-extrabold whitespace-nowrap text-healio-dark"
                        >
                          {formatEuro(effektivKosten)} €
                        </motion.span>
                      </AnimatePresence>
                    )}
                  </div>
                  {bonusDecktBeispiel && (
                    <p className="mt-1 text-base font-bold leading-relaxed text-[#0b7a57]" data-healio-calculator="bonus-deckt-beispiel">
                      {t('bonusCalculator.effectiveZeroNote')}
                    </p>
                  )}
                  <div className="my-3 border-t border-gray-100" />
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span className="text-gray-600 text-base font-medium">{effectiveLabel || t('bonusCalculator.effectiveBudget')}</span>
                    <span className="min-w-0 text-2xl font-extrabold text-healio-dark hyphens-auto [hyphenate-limit-chars:10_4_4]">{effectiveValue || t('bonusCalculator.effectiveBudgetValue')}</span>
                  </div>
                  <p className="text-gray-600 text-base mt-3 leading-relaxed">
                    {effectiveNote || t('bonusCalculator.effectiveNote')}
                  </p>
                </div>

                <p className="text-white/90 text-base leading-relaxed mb-5 md:mb-8 max-w-sm mx-auto font-medium">
                  {bonusPayoutText || t('bonusCalculator.bonusPayout')}
                  <span className="mt-2 block text-base text-white/85">{t('bonusCalculator.choiceDisclaimer')}</span>
                </p>

                {calculatorHint && <p className="mb-4 text-left text-base leading-7 text-white/90" data-healio-ambulant="calculator-handoff">{calculatorHint}</p>}
                <div className="flex flex-col gap-3 md:gap-4">
                  {ctaOverride ? (
                    <a
                      href={ctaOverride.href}
                      onClick={handleOverrideClick}
                      className="inline-flex items-center justify-center bg-white text-healio-primary font-bold px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 w-full"
                    >
                      <Gift className="w-5 h-5 mr-2" />
                      {ctaOverride.label}
                    </a>
                  ) : (
                    <LeadCaptureLink
                      href={calculatorUrl}
                      trackingCategory={tarifTypes === 'Stationär' ? 'sdk-stationaer' : 'sdk-ambulant'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackSdkClick('bonus-calculator', referrer)}
                      className="inline-flex items-center justify-center bg-white text-healio-primary font-bold px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 w-full"
                    >
                      <Gift className="w-5 h-5 mr-2" />
                      {t('bonusCalculator.ctaCalculate')}
                    </LeadCaptureLink>
                  )}

                  <a
                    href={secondaryCtaOverride?.href || ikkLink}
                    target={secondaryCtaOverride?.href?.startsWith('/') ? undefined : '_blank'}
                    rel={secondaryCtaOverride?.href?.startsWith('/') ? undefined : 'noopener noreferrer'}
                    onClick={(e) => {
                      if (secondaryCtaOverride) {
                        secondaryCtaOverride.onClick?.(e);
                        return;
                      }
                      // Funnel-Fix 17.08.2026: erst der Zusatzschutz, dann der
                      // IKK-Wechsel. Wenn der Erklär-Abschnitt auf der Seite
                      // existiert, dorthin scrollen statt direkt in den
                      // Mitgliedsantrag zu springen.
                      const section = document.getElementById('ikk-wechsel');
                      if (section) {
                        e.preventDefault();
                        section.scrollIntoView({ behavior: 'smooth' });
                        trackIkkClick('bonusrechner-scroll');
                      } else {
                        trackIkkClick('bonusrechner');
                      }
                    }}
                    className="inline-flex items-center justify-center bg-transparent border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 hover:shadow-md transition-all duration-300 w-full"
                  >
                    <ArrowRightLeft className="w-5 h-5 mr-2" />
                    {secondaryCtaOverride?.label || t('bonusCalculator.ctaSwitchIKK')}
                  </a>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AmbulantBonusCalculator;
