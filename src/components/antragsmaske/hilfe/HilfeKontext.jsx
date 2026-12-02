import React, {
  Suspense, createContext, lazy, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react';
import { X } from 'lucide-react';
import {
  HEALIO_WHATSAPP_HELP_ENABLED, antragHilfeAktiv, antragHilfeNitaAntragAktiv, antragHilfeTeilAktiv,
} from '@/config/contactChannels';
import { zaehle } from '@/lib/anonyme-zaehler';
import { FOKUS, buttonClass, cx } from '@/components/antrag/ui';
import {
  HILFE_ICON, HILFE_TERMIN_LINK, NITA_BILD, TEXTE,
} from './texte';

// Hilfe im Antrag (02.12.2026). Ein Kontext je Maskenseite (MaskenRahmen): Hilfe-Knopf im Kopf, heller Nita-Kasten,
// Hilfe-Zeilen, Einladung, Verlassen-Fenster. Das Hilfe-Fenster, der Rückruf (mit EmailJS) und Nita werden erst
// nachgeladen, wenn jemand sie öffnet; die Maske lädt dadurch nicht spürbar mehr.
// Die Maske meldet nur den Namen des Schritts, ob schon etwas eingetragen ist und Vorname und Telefon für die
// Vorbelegung des Rückrufs. Nichts davon wird gespeichert oder gezählt.

const HilfeFenster = lazy(() => import('./HilfeFenster'));
const VerlassenFenster = lazy(() => import('./HilfeFenster').then((modul) => ({ default: modul.VerlassenFenster })));
const NitaFragen = lazy(() => import('./NitaFragen'));

const HilfeKontext = createContext(null);
export const useHilfe = () => useContext(HilfeKontext);

const EINLADUNG_RUHE_MS = 75_000;
const FEHLER_FUER_EINLADUNG = 2;
const OBEN_SCHLUESSEL = 'healio.antrag-hilfe.oben';
const RECHNER = '(min-width: 1024px) and (pointer: fine)';

export const hilfeZiel = (sparte, kanal) => `${sparte}-${kanal}`;

// Zählung antrag_hilfe_klick: ziel <sparte>-<kanal>; eine falsche Angabe lehnt die Liste still ab.
export function zaehleHilfe(sparte, kanal) {
  try {
    zaehle('antrag_hilfe_klick', { vonPfad: `/antrag/${sparte}`, ziel: hilfeZiel(sparte, kanal) });
  } catch { /* Zählen darf nie stören */ }
}

function liesSitzung(schluessel) { try { return window.sessionStorage.getItem(schluessel); } catch { return null; } }
function schreibSitzung(schluessel) { try { window.sessionStorage.setItem(schluessel, '1'); } catch { /* dann eben nur bis zum Neuladen */ } }

export function HilfeProvider({ sparte, children }) {
  const [fenster, setFenster] = useState(null);
  const [verlassenZiel, setVerlassenZiel] = useState(null);
  const [einladung, setEinladung] = useState(false);
  const [nitaAnfrage, setNitaAnfrage] = useState(0);
  const meldung = useRef({ schritt: '', eingetragen: () => false, vorname: '', telefon: '' });
  const fehlerZahl = useRef({});
  const einladungGezeigt = useRef(false);
  const verlassenFrei = useRef(false);
  const ausloeser = useRef(null);
  const fensterRef = useRef(fenster);
  fensterRef.current = fenster;

  const teile = useMemo(() => ({
    nitaAntrag: antragHilfeNitaAntragAktiv(sparte),
    nitaFragen: antragHilfeTeilAktiv('nitaFragen'),
    rueckruf: antragHilfeTeilAktiv('rueckruf'),
    einladung: antragHilfeTeilAktiv('einladung'),
    verlassen: antragHilfeTeilAktiv('verlassen'),
    whatsapp: HEALIO_WHATSAPP_HELP_ENABLED,
  }), [sparte]);

  const zeigeEinladung = useCallback(() => {
    if (!teile.einladung || einladungGezeigt.current || fensterRef.current) return;
    einladungGezeigt.current = true;
    setEinladung(true);
  }, [teile.einladung]);

  const oeffne = useCallback(() => {
    ausloeser.current = document.activeElement;
    setEinladung(false);
    setFenster('hilfe');
    zaehleHilfe(sparte, 'oeffnen');
  }, [sparte]);

  const schliesse = useCallback(() => {
    setFenster(null);
    setVerlassenZiel(null);
    const ziel = ausloeser.current;
    window.requestAnimationFrame(() => { if (ziel && document.contains(ziel)) ziel.focus?.({ preventScroll: true }); });
  }, []);

  const nitaFragen = useCallback(() => {
    setFenster(null);
    setNitaAnfrage((alt) => alt + 1);
  }, []);

  const api = useMemo(() => ({
    sparte,
    teile,
    einladung,
    schliesseEinladung: () => setEinladung(false),
    oeffne,
    nitaFragen,
    zaehleKanal: (kanal) => zaehleHilfe(sparte, kanal),
    melde: (info) => { meldung.current = { ...meldung.current, ...info }; },
    meldung: () => meldung.current,
    // Zweimal am selben Schritt mit Fehlern gescheitert: einmal die Einladung.
    fehlerVersuch: (schritt) => {
      const zahl = (fehlerZahl.current[schritt] || 0) + 1;
      fehlerZahl.current[schritt] = zahl;
      if (zahl >= FEHLER_FUER_EINLADUNG) zeigeEinladung();
    },
    verlassenFrei: () => verlassenFrei.current,
  }), [sparte, teile, einladung, oeffne, nitaFragen, zeigeEinladung]);

  // Einladung nach längerer Ruhe: jede Eingabe, jeder Tipp und jedes Scrollen setzt die Uhr zurück.
  useEffect(() => {
    if (!teile.einladung) return undefined;
    let uhr = null;
    const neu = () => {
      window.clearTimeout(uhr);
      if (!einladungGezeigt.current) uhr = window.setTimeout(zeigeEinladung, EINLADUNG_RUHE_MS);
    };
    const ereignisse = ['pointerdown', 'keydown', 'input', 'scroll', 'touchstart'];
    ereignisse.forEach((name) => window.addEventListener(name, neu, { passive: true, capture: true }));
    neu();
    return () => { window.clearTimeout(uhr); ereignisse.forEach((name) => window.removeEventListener(name, neu, { capture: true })); };
  }, [teile.einladung, zeigeEinladung]);

  // Verweise, die die Seite im selben Tab verlassen: mit Eingaben erst das Fenster „noch nicht abgeschickt“.
  // Ohne Verlassen-Schalter öffnet die Hilfe wenigstens den Termin im neuen Tab.
  useEffect(() => {
    const beiKlick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target?.closest?.('a[href]');
      if (!link || link.closest('[data-hilfe-frei]') || link.hasAttribute('download')) return;
      if (link.target && link.target !== '_self') return;
      let url;
      try { url = new URL(link.href, window.location.href); } catch { return; }
      if (!/^https?:$/.test(url.protocol)) return;
      const eigen = url.origin === window.location.origin;
      if (eigen && url.pathname === window.location.pathname) return;
      // Wechsel innerhalb der Strecke (etwa zur UKV) gehört zum Ablauf.
      if (eigen && url.pathname.startsWith('/antrag/') && !url.pathname.startsWith('/antrag/aufnehmen')) return;
      if (teile.verlassen && meldung.current.eingetragen?.()) {
        event.preventDefault();
        ausloeser.current = link;
        setEinladung(false);
        setVerlassenZiel(url.href);
        setFenster('verlassen');
        return;
      }
      if (eigen && url.pathname === HILFE_TERMIN_LINK) {
        event.preventDefault();
        window.open(url.href, '_blank', 'noopener');
      }
    };
    document.addEventListener('click', beiKlick, true);
    return () => document.removeEventListener('click', beiKlick, true);
  }, [teile.verlassen]);

  // Am Rechner: Maus verlässt das Fenster nach oben, höchstens einmal je Besuch und nur mit Eingaben.
  useEffect(() => {
    if (!teile.verlassen) return undefined;
    const beiAustritt = (event) => {
      if (event.relatedTarget || event.clientY > 0 || fensterRef.current) return;
      if (!window.matchMedia?.(RECHNER).matches || liesSitzung(OBEN_SCHLUESSEL)) return;
      if (!meldung.current.eingetragen?.()) return;
      schreibSitzung(OBEN_SCHLUESSEL);
      ausloeser.current = document.activeElement;
      setEinladung(false);
      setVerlassenZiel(null);
      setFenster('verlassen');
    };
    document.addEventListener('mouseout', beiAustritt);
    return () => document.removeEventListener('mouseout', beiAustritt);
  }, [teile.verlassen]);

  const gehen = () => {
    verlassenFrei.current = true;
    window.location.assign(verlassenZiel);
  };

  return (
    <HilfeKontext.Provider value={api}>
      {children}
      {einladung && !fenster && <Einladung onOeffnen={oeffne} onSchliessen={() => setEinladung(false)} />}
      <Suspense fallback={null}>
        {fenster === 'hilfe' && <HilfeFenster hilfe={api} onClose={schliesse} />}
        {fenster === 'verlassen' && (
          <VerlassenFenster
            mitGehen={Boolean(verlassenZiel)}
            onWeiter={schliesse}
            onHilfe={() => { setVerlassenZiel(null); setFenster('hilfe'); zaehleHilfe(sparte, 'oeffnen'); }}
            onGehen={gehen}
          />
        )}
        {nitaAnfrage > 0 && <NitaFragen anfrage={nitaAnfrage} />}
      </Suspense>
    </HilfeKontext.Provider>
  );
}

// Die Maske meldet Schritt und Eingaben (bei jedem Rendern, ohne Speicher). aktiv: false, solange ein anderer Teil meldet.
export function useHilfeMelden(hilfe, info, aktiv = true) {
  useEffect(() => {
    if (hilfe && aktiv) hilfe.melde(info);
  });
}

function HilfeIcon({ className }) {
  return <img src={HILFE_ICON} alt="" width="96" height="96" decoding="async" className={cx('shrink-0 object-contain', className)} />;
}

// Kopf der Maske: Hilfe-Knopf an Stelle von „Beratung“. Öffnet das Fenster an Ort und Stelle.
export function HilfeKopfKnopf() {
  const hilfe = useHilfe();
  if (!hilfe) return null;
  return (
    <button
      type="button"
      onClick={hilfe.oeffne}
      aria-haspopup="dialog"
      aria-label={TEXTE.kopf.aria}
      data-hilfe-kopf=""
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white py-1 pl-1.5 pr-4 font-display text-base font-extrabold text-home-midnight shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)] outline-none transition focus-visible:ring-[3px] focus-visible:ring-home-mint focus-visible:ring-offset-2 focus-visible:ring-offset-home-midnight [@media(hover:hover)]:hover:bg-home-ice"
    >
      <HilfeIcon className="h-8 w-8" />
      <span className="sm:hidden">{TEXTE.kopf.kurz}</span>
      <span className="hidden sm:inline">{TEXTE.kopf.lang}</span>
    </button>
  );
}

// Rechte Fläche am Rechner: heller, einladender Nita-Kasten. Öffnet dieselbe Hilfe.
// Am Rechner erscheint die Einladung hier im Kasten (hervorgehoben, wegklickbar) statt als zweite Karte darüber.
export function NitaHell() {
  const hilfe = useHilfe();
  if (!hilfe) return null;
  const einladung = hilfe.einladung;
  return (
    <section aria-label="Hilfe" aria-live="polite" className={cx('relative rounded-[1.4rem] bg-white p-4 text-home-midnight shadow-[0_18px_40px_-20px_rgba(0,0,0,0.6)] transition-shadow', einladung && 'ring-4 ring-home-mint')} data-nita-hell="" data-nita-hell-einladung={einladung ? '' : undefined}>
      <div className={cx('flex items-start gap-3.5', einladung && 'pr-9')}>
        <img src={NITA_BILD} alt="" width="56" height="56" decoding="async" className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-home-mint/60" />
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold leading-snug">{einladung ? TEXTE.einladung.titel : TEXTE.kasten.titel}</p>
          <p className="mt-0.5 text-base leading-6 text-home-slate">{einladung ? TEXTE.einladung.text : TEXTE.kasten.text}</p>
        </div>
      </div>
      <button type="button" onClick={hilfe.oeffne} aria-haspopup="dialog" className={buttonClass('primary', 'mt-3 w-full')} data-nita-hell-knopf="">
        {einladung ? TEXTE.einladung.knopf : TEXTE.kasten.knopf}
      </button>
      {einladung && (
        <button type="button" onClick={hilfe.schliesseEinladung} aria-label={TEXTE.einladung.schliessen} title={TEXTE.einladung.schliessen} className={cx(FOKUS, 'absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-home-slate [@media(hover:hover)]:hover:bg-home-ice')}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

// Ruhige Hilfe-Zeile an der Stelle, an der jemand hängt. art: fehler, ausweg, zahlung.
export function HilfeZeile({ art, className }) {
  const hilfe = useHilfe();
  if (!hilfe || !art || !TEXTE.zeile[art]) return null;
  return (
    <div className={cx('flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[1.2rem] bg-white px-4 py-2.5 ring-1 ring-home-midnight/10', className)} data-hilfe-zeile={art}>
      <HilfeIcon className="h-9 w-9" />
      <p className="min-w-0 flex-1 basis-40 text-base leading-6 text-home-midnight">{TEXTE.zeile[art]}</p>
      <button type="button" onClick={hilfe.oeffne} aria-haspopup="dialog" className={cx(FOKUS, 'inline-flex min-h-11 items-center rounded font-semibold text-emerald-800 underline underline-offset-4 [@media(hover:hover)]:hover:text-home-midnight')}>
        {TEXTE.zeile.knopf}
      </button>
    </div>
  );
}

// Einladung „Kommst du nicht weiter?“: einmal je Seitenaufruf, wegklickbar, nie über der Leiste unten.
function Einladung({ onOeffnen, onSchliessen }) {
  const [abstand, setAbstand] = useState(16);
  useEffect(() => {
    const messen = () => {
      const leiste = Array.from(document.querySelectorAll('main .sticky.bottom-0')).find((el) => window.getComputedStyle(el).position === 'sticky');
      const unten = leiste ? Math.max(0, window.innerHeight - leiste.getBoundingClientRect().top) : 0;
      setAbstand(unten + 12);
    };
    messen();
    window.addEventListener('resize', messen);
    window.addEventListener('scroll', messen, { passive: true });
    return () => { window.removeEventListener('resize', messen); window.removeEventListener('scroll', messen); };
  }, []);
  // Am Rechner steht die Einladung im hellen Nita-Kasten, sofern er zu sehen ist; dann keine zweite Karte.
  const [imKasten, setImKasten] = useState(false);
  useEffect(() => {
    const kasten = document.querySelector('[data-nita-hell]');
    setImKasten(Boolean(kasten && kasten.getBoundingClientRect().width > 0 && window.matchMedia?.('(min-width: 1024px)').matches));
  }, []);
  useEffect(() => {
    const taste = (event) => { if (event.key === 'Escape') onSchliessen(); };
    document.addEventListener('keydown', taste);
    return () => document.removeEventListener('keydown', taste);
  }, [onSchliessen]);
  if (imKasten) return null;
  return (
    <section
      role="region"
      aria-label={TEXTE.einladung.titel}
      aria-live="polite"
      style={{ bottom: `${abstand}px` }}
      className="fixed inset-x-4 z-40 mx-auto max-w-md rounded-[1.4rem] bg-white p-4 shadow-[0_18px_48px_-12px_rgba(7,17,31,0.35)] ring-1 ring-home-midnight/10 motion-safe:animate-[healio-hilfe-rein_220ms_ease-out] lg:left-auto lg:right-8 lg:mx-0"
      data-hilfe-einladung=""
    >
      <style>{'@keyframes healio-hilfe-rein { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }'}</style>
      <div className="flex items-start gap-3 pr-10">
        <HilfeIcon className="h-12 w-12" />
        <div className="min-w-0">
          <p className="font-display text-lg font-extrabold leading-snug text-home-midnight">{TEXTE.einladung.titel}</p>
          <p className="mt-0.5 text-base leading-6 text-home-slate">{TEXTE.einladung.text}</p>
        </div>
      </div>
      <button type="button" onClick={onOeffnen} aria-haspopup="dialog" className={buttonClass('primary', 'mt-3 w-full')} data-hilfe-einladung-knopf="">{TEXTE.einladung.knopf}</button>
      <button type="button" onClick={onSchliessen} aria-label={TEXTE.einladung.schliessen} title={TEXTE.einladung.schliessen} className={cx(FOKUS, 'absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-home-slate [@media(hover:hover)]:hover:bg-home-ice')}>
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </section>
  );
}

// Nur mit Hauptschalter: sonst bleibt MaskenRahmen ohne Kontext und alles wie vorher.
export const hilfeImAntragAn = () => antragHilfeAktiv();
