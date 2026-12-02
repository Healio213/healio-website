import React, {
  Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState,
} from 'react';
import {
  HEALIO_WHATSAPP_HELP_ENABLED, antragHilfeNitaAntragAktiv, antragHilfeTeilAktiv,
} from '@/config/contactChannels';
import { zaehle } from '@/lib/anonyme-zaehler';
import { HilfeKontext } from './kontext';
import { Einladung } from './HilfeTeile';
import { HILFE_TERMIN_LINK, nitaAntragLink } from './texte';

// Hilfe im Antrag (02.12.2026, zweite Fassung): Zustand und Abläufe, nachgeladen nur mit Schalter (MaskenRahmen).
// Die Maske meldet Schritt, Lage (start, fehler, zahlung, ausweg), ob etwas eingetragen ist, Vorname und Telefon
// für den Rückruf und den Pfad für die Zählung. Nichts davon wird gespeichert oder gezählt.
// Im sessionStorage stehen nur zwei Merker ohne Personenbezug: Nita-Karte weggeklickt, Maus nach oben schon gezeigt.

const HilfeFenster = lazy(() => import('./HilfeFenster'));
const VerlassenFenster = lazy(() => import('./HilfeFenster').then((modul) => ({ default: modul.VerlassenFenster })));
const NitaFragen = lazy(() => import('./NitaFragen'));

const EINLADUNG_RUHE_MS = 75_000;
const FEHLER_FUER_HILFE = 2;
const KARTE_SCHLUESSEL = 'healio.antrag-hilfe.karte';
const EINLADUNG_SCHLUESSEL = 'healio.antrag-hilfe.einladung';
const OBEN_SCHLUESSEL = 'healio.antrag-hilfe.oben';
const RECHNER = '(min-width: 1024px) and (pointer: fine)';

function liesSitzung(schluessel) { try { return window.sessionStorage.getItem(schluessel) === '1'; } catch { return false; } }
function schreibSitzung(schluessel) { try { window.sessionStorage.setItem(schluessel, '1'); } catch { /* dann eben nur bis zum Neuladen */ } }
const sichtbar = (el) => Boolean(el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');

// Kopf am Handy: verschwindet beim Herunterwischen, kommt beim Hochwischen wieder (sticky, die Seite springt nicht).
const KOPF_STIL = `
@media (max-width: 1023px) {
  .healio-hilfe-kopf { position: sticky; top: 0; z-index: 45; transition: transform 200ms ease; }
  .healio-hilfe-kopf[data-weg] { transform: translateY(-100%); }
}
@media (prefers-reduced-motion: reduce) { .healio-hilfe-kopf { transition: none; } }
`;

export default function HilfeRahmen({ sparte, children }) {
  const [fenster, setFenster] = useState(null);
  const [verlassenZiel, setVerlassenZiel] = useState(null);
  const [einladung, setEinladung] = useState(false);
  const [nitaAnfrage, setNitaAnfrage] = useState(0);
  const [lage, setLage] = useState(null);
  const [hatEingaben, setHatEingaben] = useState(false);
  const [abgeschickt, setAbgeschickt] = useState(false);
  const [kartZu, setKartZu] = useState(() => liesSitzung(KARTE_SCHLUESSEL));
  const [kastenDa, setKastenDa] = useState(false);
  const meldung = useRef({
    schritt: '', eingetragen: () => false, vorname: '', telefon: '', zaehlPfad: '',
  });
  const fehlerZahl = useRef({});
  const einladungGezeigt = useRef(liesSitzung(EINLADUNG_SCHLUESSEL));
  const verlassenFrei = useRef(false);
  const ausloeser = useRef(null);
  const zustand = useRef({});
  zustand.current = { fenster, abgeschickt };

  const teile = useMemo(() => ({
    nitaAntrag: antragHilfeNitaAntragAktiv(sparte),
    nitaFragen: antragHilfeTeilAktiv('nitaFragen'),
    rueckruf: antragHilfeTeilAktiv('rueckruf'),
    einladung: antragHilfeTeilAktiv('einladung'),
    verlassen: antragHilfeTeilAktiv('verlassen'),
    whatsapp: HEALIO_WHATSAPP_HELP_ENABLED,
  }), [sparte]);

  const zaehleKanal = useCallback((kanal) => {
    try {
      zaehle('antrag_hilfe_klick', { vonPfad: meldung.current.zaehlPfad || `/antrag/${sparte}`, ziel: `${sparte}-${kanal}` });
    } catch { /* Zählen darf nie stören */ }
  }, [sparte]);

  const zeigeEinladung = useCallback(() => {
    if (!teile.einladung || einladungGezeigt.current || zustand.current.fenster || zustand.current.abgeschickt) return;
    einladungGezeigt.current = true;
    schreibSitzung(EINLADUNG_SCHLUESSEL);
    setEinladung(true);
  }, [teile.einladung]);

  const merkeAusloeser = () => { ausloeser.current = document.activeElement; };
  const oeffne = useCallback(() => {
    merkeAusloeser();
    setEinladung(false);
    setVerlassenZiel(null);
    setFenster('hilfe');
    zaehleKanal('oeffnen');
  }, [zaehleKanal]);

  // Fokus zurück an den Auslöser, sonst an den Hilfe-Knopf im Kopf oder den Kasten.
  const fokusZurueck = useCallback(() => {
    const ziel = ausloeser.current;
    window.requestAnimationFrame(() => {
      const kandidaten = [ziel, document.querySelector('[data-hilfe-kopf]'), document.querySelector('[data-nita-kasten] button')];
      kandidaten.find(sichtbar)?.focus?.({ preventScroll: true });
    });
  }, []);
  const schliesse = useCallback(() => { setFenster(null); setVerlassenZiel(null); fokusZurueck(); }, [fokusZurueck]);

  const nitaFragen = useCallback(() => {
    merkeAusloeser();
    setFenster(null);
    setEinladung(false);
    zaehleKanal('nita');
    setNitaAnfrage((alt) => alt + 1);
  }, [zaehleKanal]);
  const nitaAntrag = useCallback(() => {
    zaehleKanal('nita');
    window.open(nitaAntragLink(sparte), '_blank', 'noopener');
  }, [sparte, zaehleKanal]);

  const api = useMemo(() => ({
    sparte,
    teile,
    nitaAn: teile.nitaAntrag || teile.nitaFragen,
    lage,
    hatEingaben,
    abgeschickt,
    einladung,
    kartZu,
    kastenDa,
    oeffne,
    nitaFragen,
    nitaAntrag,
    zaehleKanal,
    schliesseEinladung: () => setEinladung(false),
    schliesseKarte: () => { schreibSitzung(KARTE_SCHLUESSEL); setKartZu(true); fokusZurueck(); },
    meldeKasten: setKastenDa,
    melde: (info) => {
      meldung.current = { ...meldung.current, ...info };
      setLage(info.lage ?? null);
      setHatEingaben(Boolean(meldung.current.eingetragen?.()));
      setAbgeschickt(Boolean(info.abgeschickt));
    },
    meldung: () => meldung.current,
    // Ab dem zweiten Fehlversuch am selben Schritt: Hilfe-Zeile und (wenn sonst nichts steht) Einladung.
    fehlerVersuch: (schritt) => {
      const zahl = (fehlerZahl.current[schritt] || 0) + 1;
      fehlerZahl.current[schritt] = zahl;
      if (zahl >= FEHLER_FUER_HILFE) zeigeEinladung();
    },
    zweiterFehler: (schritt) => (fehlerZahl.current[schritt] || 0) >= FEHLER_FUER_HILFE,
    verlassenFrei: () => verlassenFrei.current,
  }), [sparte, teile, lage, hatEingaben, abgeschickt, einladung, kartZu, kastenDa, oeffne, nitaFragen, nitaAntrag, zaehleKanal, zeigeEinladung, fokusZurueck]);

  // Nach dem Absenden: keine Einladung mehr.
  useEffect(() => { if (abgeschickt) setEinladung(false); }, [abgeschickt]);

  // Einladung nach längerer Ruhe: jede Eingabe, jeder Tipp und jedes Scrollen setzt die Uhr zurück.
  useEffect(() => {
    if (!teile.einladung || abgeschickt) return undefined;
    let uhr = null;
    const neu = () => {
      window.clearTimeout(uhr);
      if (!einladungGezeigt.current) uhr = window.setTimeout(zeigeEinladung, EINLADUNG_RUHE_MS);
    };
    const ereignisse = ['pointerdown', 'keydown', 'input', 'scroll', 'touchstart'];
    ereignisse.forEach((name) => window.addEventListener(name, neu, { passive: true, capture: true }));
    neu();
    return () => { window.clearTimeout(uhr); ereignisse.forEach((name) => window.removeEventListener(name, neu, { capture: true })); };
  }, [teile.einladung, abgeschickt, zeigeEinladung]);

  // Verweise, die die Seite im selben Tab verlassen würden. Antragsgespräch und Termin sind gewollte Wege: immer im
  // neuen Tab, ohne Rückfrage. Alles andere mit Eingaben über das Fenster „noch nicht abgeschickt“.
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
      if (eigen && (url.pathname === HILFE_TERMIN_LINK || url.pathname === '/antrag/aufnehmen')) {
        event.preventDefault();
        window.open(url.href, '_blank', 'noopener');
        return;
      }
      // Wechsel innerhalb der Strecke (etwa zur UKV) gehört zum Ablauf.
      if (eigen && url.pathname.startsWith('/antrag/')) return;
      if (teile.verlassen && !zustand.current.abgeschickt && meldung.current.eingetragen?.()) {
        event.preventDefault();
        ausloeser.current = link;
        setEinladung(false);
        setVerlassenZiel(url.href);
        setFenster('verlassen');
      }
    };
    document.addEventListener('click', beiKlick, true);
    return () => document.removeEventListener('click', beiKlick, true);
  }, [teile.verlassen]);

  // Am Rechner: Maus verlässt das Fenster nach oben, höchstens einmal je Besuch und nur mit Eingaben.
  useEffect(() => {
    if (!teile.verlassen) return undefined;
    const beiAustritt = (event) => {
      if (event.relatedTarget || event.clientY > 0 || zustand.current.fenster || zustand.current.abgeschickt) return;
      if (!window.matchMedia?.(RECHNER).matches || liesSitzung(OBEN_SCHLUESSEL)) return;
      if (!meldung.current.eingetragen?.()) return;
      schreibSitzung(OBEN_SCHLUESSEL);
      merkeAusloeser();
      setEinladung(false);
      setVerlassenZiel(null);
      setFenster('verlassen');
    };
    document.addEventListener('mouseout', beiAustritt);
    return () => document.removeEventListener('mouseout', beiAustritt);
  }, [teile.verlassen]);

  // Kopf am Handy: beim Herunterwischen weg, beim Hochwischen wieder da.
  useEffect(() => {
    const kopf = document.querySelector('header');
    if (!kopf) return undefined;
    kopf.classList.add('healio-hilfe-kopf');
    let zuletzt = window.scrollY;
    const beiScroll = () => {
      const jetzt = window.scrollY;
      if (Math.abs(jetzt - zuletzt) < 6) return;
      if (jetzt > zuletzt && jetzt > 64) kopf.setAttribute('data-weg', '');
      else kopf.removeAttribute('data-weg');
      zuletzt = jetzt;
    };
    window.addEventListener('scroll', beiScroll, { passive: true });
    return () => { window.removeEventListener('scroll', beiScroll); kopf.classList.remove('healio-hilfe-kopf'); kopf.removeAttribute('data-weg'); };
  }, []);

  const gehen = () => {
    verlassenFrei.current = true;
    window.location.assign(verlassenZiel);
  };
  // Am Handy keine Einladung neben einer Hilfe-Zeile oder nach weggeklickter Nita-Karte.
  const zeileDa = lage === 'zahlung' || lage === 'fehler';
  const einladungZeigen = einladung && !fenster && !abgeschickt && !kartZu && !zeileDa;

  return (
    <HilfeKontext.Provider value={api}>
      <style>{KOPF_STIL}</style>
      {children}
      {einladungZeigen && <Einladung hilfe={api} />}
      <Suspense fallback={null}>
        {fenster === 'hilfe' && <HilfeFenster hilfe={api} onClose={schliesse} />}
        {fenster === 'verlassen' && (
          <VerlassenFenster
            mitGehen={Boolean(verlassenZiel)}
            onWeiter={schliesse}
            onHilfe={() => { setVerlassenZiel(null); setFenster('hilfe'); zaehleKanal('oeffnen'); }}
            onGehen={gehen}
          />
        )}
        {nitaAnfrage > 0 && <NitaFragen anfrage={nitaAnfrage} onSchliessen={fokusZurueck} />}
      </Suspense>
    </HilfeKontext.Provider>
  );
}
