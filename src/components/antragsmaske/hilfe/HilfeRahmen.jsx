import React, {
  Suspense, useCallback, useEffect, useMemo, useRef, useState,
} from 'react';
import {
  HEALIO_WHATSAPP_HELP_ENABLED, antragHilfeNitaAntragAktiv, antragHilfeTeilAktiv,
} from '@/config/contactChannels';
import { zaehle } from '@/lib/anonyme-zaehler';
import { HilfeGrenze, TEILE, nachladbar } from './kontext';
import { HILFE_ICON, HILFE_TERMIN_LINK, NITA_BILD, nitaAntragLink } from './texte';

// Gemeinsame Bausteine stehen im Rahmen selbst (er ist geladen, bevor ein Fenster gebraucht wird). Fenster, Nita und
// Teile holen sie nur hier, nie voneinander; so hängt kein nachgeladenes Teil an einem anderen.
export { Blatt, NeuerTabZeichen } from './gemeinsam';

// Hilfe im Antrag (02.12.2026, dritte Fassung): Zustand und Abläufe, nachgeladen neben der Maske (HilfeHuelle). Reicht
// die Hilfe über setzeHilfe an die Hülle. Die Maske meldet Bildschirm, Lage (start, fehler, zahlung, ausweg), ob etwas
// eingetragen ist, Vorname und Telefon für den Rückruf, den Pfad für die Zählung und ob abgeschickt ist.
// sessionStorage nur für Merker ohne Personenbezug: Karte, Fehler-Zeile und Einladung weggeklickt oder gezeigt, ein
// Hilfe-Weg genutzt, Maus nach oben gezeigt.

export const FENSTER = nachladbar(() => import('./HilfeFenster'));
export const NITA = nachladbar(() => import('./NitaFragen'));

const RUHE_MS = 75_000;
const ZWEITER_FEHLER = 2;
const SPERRE_MS = 20_000;
const MERKER = {
  karte: 'healio.antrag-hilfe.karte', zeile: 'healio.antrag-hilfe.zeile', einladung: 'healio.antrag-hilfe.einladung', genutzt: 'healio.antrag-hilfe.genutzt', oben: 'healio.antrag-hilfe.oben',
};
const RECHNER = '(min-width: 1024px) and (pointer: fine)';

const lies = (name) => { try { return window.sessionStorage.getItem(MERKER[name]) === '1'; } catch { return false; } };
const merke = (name) => { try { window.sessionStorage.setItem(MERKER[name], '1'); } catch { /* dann nur bis zum Neuladen */ } };
const sichtbar = (el) => Boolean(el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');

// Kopf am Handy: verschwindet beim Herunterwischen, kommt beim Hochwischen wieder (sticky, die Seite springt nicht).
const KOPF_STIL = `
@media (max-width: 1023px) {
  .healio-hilfe-kopf { position: sticky; top: 0; z-index: 45; transition: transform 200ms ease; }
  .healio-hilfe-kopf[data-weg] { transform: translateY(-100%); }
}
@media (prefers-reduced-motion: reduce) { .healio-hilfe-kopf { transition: none; } }
`;

export default function HilfeRahmen({ sparte, setzeHilfe }) {
  const [fenster, setFenster] = useState(null);
  const [quelle, setQuelle] = useState(null);
  const [verlassenZiel, setVerlassenZiel] = useState(null);
  const [einladung, setEinladung] = useState(false);
  const [nitaAnfrage, setNitaAnfrage] = useState(0);
  const [nitaOffen, setNitaOffen] = useState(false);
  const [lage, setLage] = useState(null);
  const [bildschirm, setBildschirm] = useState(null);
  const [hatEingaben, setHatEingaben] = useState(false);
  const [abgeschickt, setAbgeschickt] = useState(false);
  const [kartZu, setKartZu] = useState(() => lies('karte'));
  const [zeileZu, setZeileZu] = useState(() => lies('zeile'));
  const [genutzt, setGenutzt] = useState(() => lies('genutzt'));
  const [kastenDa, setKastenDa] = useState(false);
  const [ladeFehler, setLadeFehler] = useState(false);
  const [versuch, setVersuch] = useState(0);
  const [erster, setErster] = useState(false);
  const [rueckruf, setRueckruf] = useState({
    status: 'bereit', gesperrt: false, vorname: null, telefon: null,
  });
  const meldung = useRef({
    schritt: '', eingetragen: () => false, vorname: '', telefon: '', zaehlPfad: '',
  });
  const fehlerZahl = useRef({});
  const einladungGezeigt = useRef(lies('einladung'));
  const verlassenFrei = useRef(false);
  const ausloeser = useRef(null);
  const zustand = useRef({});

  const teile = useMemo(() => ({
    nitaAntrag: antragHilfeNitaAntragAktiv(sparte),
    nitaFragen: antragHilfeTeilAktiv('nitaFragen'),
    rueckruf: antragHilfeTeilAktiv('rueckruf'),
    einladung: antragHilfeTeilAktiv('einladung'),
    verlassen: antragHilfeTeilAktiv('verlassen'),
    whatsapp: HEALIO_WHATSAPP_HELP_ENABLED,
  }), [sparte]);

  // Einladung darf nur erscheinen, wenn sonst nichts zu Nita oder Hilfe sichtbar oder genutzt ist.
  // Karte offen: erster Schritt und nicht weggeklickt, egal ob sie im Bild ist; bei Auswegen im ersten Schritt aus.
  const karteSichtbar = erster && !kartZu && lage !== 'ausweg';
  const zeileSichtbar = lage === 'fehler' && !zeileZu;
  const einladungErlaubt = teile.einladung && !abgeschickt && !genutzt && !fenster && !nitaOffen && !karteSichtbar && !zeileSichtbar;
  zustand.current = {
    fenster, abgeschickt, einladungErlaubt,
  };

  const zaehleKanal = useCallback((kanal) => {
    try {
      zaehle('antrag_hilfe_klick', { vonPfad: meldung.current.zaehlPfad || `/antrag/${sparte}`, ziel: `${sparte}-${kanal}` });
    } catch { /* Zählen darf nie stören */ }
  }, [sparte]);
  const nutze = useCallback(() => { merke('genutzt'); setGenutzt(true); setEinladung(false); }, []);

  const beendeEinladung = useCallback(() => {
    einladungGezeigt.current = true;
    merke('einladung');
    setEinladung(false);
  }, []);

  const merkeAusloeser = () => { ausloeser.current = document.activeElement; };
  const fokusZurueck = useCallback(() => {
    const ziel = ausloeser.current;
    window.requestAnimationFrame(() => {
      [ziel, document.querySelector('[data-hilfe-kopf]'), document.querySelector('[data-nita-kasten] button')].find(sichtbar)?.focus?.({ preventScroll: true });
    });
  }, []);

  const oeffne = useCallback((von = null) => {
    merkeAusloeser();
    if (ladeFehler) { FENSTER.neu(); setLadeFehler(false); setVersuch((alt) => alt + 1); }
    nutze();
    setVerlassenZiel(null);
    setQuelle(typeof von === 'string' ? von : null);
    setFenster('hilfe');
    zaehleKanal('oeffnen');
  }, [ladeFehler, nutze, zaehleKanal]);
  const schliesse = useCallback(() => { setFenster(null); setVerlassenZiel(null); fokusZurueck(); }, [fokusZurueck]);

  const nitaFragen = useCallback(() => {
    merkeAusloeser();
    if (ladeFehler) { NITA.neu(); setLadeFehler(false); setVersuch((alt) => alt + 1); }
    nutze();
    setFenster(null);
    zaehleKanal('nita');
    setNitaOffen(true);
    setNitaAnfrage((alt) => alt + 1);
  }, [ladeFehler, nutze, zaehleKanal]);
  const nitaAntrag = useCallback(() => {
    nutze();
    zaehleKanal('gespraech');
    window.open(nitaAntragLink(sparte), '_blank', 'noopener');
  }, [sparte, nutze, zaehleKanal]);
  const nitaZu = useCallback(() => { setNitaOffen(false); fokusZurueck(); }, [fokusZurueck]);

  // Rückruf: Stand und Sperre hier, nicht im Formular (Schließen und Öffnen hebt die Sperre nicht auf).
  // werte: Vorname und Telefon bleiben nach einem Fehler stehen, auch über Schließen und Öffnen.
  const sendeRueckruf = useCallback(async (senden, werte = {}) => {
    if (rueckruf.status === 'sendet' || rueckruf.status === 'gesendet' || rueckruf.gesperrt) return;
    setRueckruf({ status: 'sendet', gesperrt: false, ...werte });
    try {
      await senden();
      zaehleKanal('rueckruf');
      nutze();
      setRueckruf({ status: 'gesendet', gesperrt: false, ...werte });
    } catch (grund) {
      setRueckruf({ status: grund?.zeit ? 'zeit' : 'fehler', gesperrt: true, ...werte });
      window.setTimeout(() => setRueckruf((alt) => ({ ...alt, gesperrt: false })), SPERRE_MS);
    }
  }, [rueckruf, zaehleKanal, nutze]);

  const melde = useCallback((info) => {
    meldung.current = { ...meldung.current, ...info };
    setLage(info.lage ?? null);
    setBildschirm(info.bildschirm ?? info.schritt ?? null);
    setHatEingaben(Boolean(meldung.current.eingetragen?.()));
    setAbgeschickt(Boolean(info.abgeschickt));
    setErster(Boolean(info.erster));
  }, []);

  const api = useMemo(() => ({
    sparte,
    teile,
    nitaAn: teile.nitaAntrag || teile.nitaFragen,
    lage,
    hatEingaben,
    erster,
    abgeschickt,
    einladung: einladung && einladungErlaubt,
    kartZu,
    karteSichtbar,
    zeileSichtbar,
    kastenDa,
    quelle,
    rueckruf,
    ladeFehler,
    oeffne,
    nitaFragen,
    nitaAntrag,
    zaehleKanal,
    nutze,
    sendeRueckruf,
    schliesseEinladung: beendeEinladung,
    schliesseKarte: () => { merke('karte'); setKartZu(true); fokusZurueck(); },
    schliesseZeile: () => { merke('zeile'); setZeileZu(true); fokusZurueck(); },
    meldeKasten: setKastenDa,
    melde,
    meldung: () => meldung.current,
    fehlerVersuch: (schritt) => { fehlerZahl.current[schritt] = (fehlerZahl.current[schritt] || 0) + 1; },
    zweiterFehler: (schritt) => (fehlerZahl.current[schritt] || 0) >= ZWEITER_FEHLER,
    verlassenFrei: () => verlassenFrei.current,
  }), [sparte, teile, lage, hatEingaben, erster, abgeschickt, einladung, einladungErlaubt, kartZu, karteSichtbar, zeileSichtbar, kastenDa, quelle, rueckruf, ladeFehler,
    oeffne, nitaFragen, nitaAntrag, zaehleKanal, nutze, sendeRueckruf, beendeEinladung, fokusZurueck, melde]);

  useEffect(() => { setzeHilfe(api); }, [api, setzeHilfe]);
  useEffect(() => () => setzeHilfe(null), [setzeHilfe]);

  // Teile sofort, Fenster und Nita im ersten ruhigen Moment vorladen, damit ein Klick normalerweise kein Netz braucht.
  useEffect(() => {
    TEILE.hole().catch(() => {});
    // Nitas Foto und das 3D-Icon gleich mitladen (für Fenster ohne Netz).
    [NITA_BILD, HILFE_ICON].forEach((quelle) => { const bild = new Image(); bild.src = quelle; });
    const vorladen = () => { FENSTER.hole().catch(() => {}); NITA.hole().catch(() => {}); };
    const id = window.requestIdleCallback ? window.requestIdleCallback(vorladen, { timeout: 4000 }) : window.setTimeout(vorladen, 1500);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  }, []);

  // Der Hinweis „Die Hilfe lädt gerade nicht“ verschwindet nach zehn Sekunden von selbst (der nächste Klick versucht es neu).
  useEffect(() => {
    if (!ladeFehler) return undefined;
    const uhr = window.setTimeout(() => setLadeFehler(false), 10_000);
    return () => window.clearTimeout(uhr);
  }, [ladeFehler]);
  // Nach dem Absenden: kein Fenster, keine Einladung.
  // Ein offenes Hilfe- oder Nita-Fenster schließt mit dem Erfolg; das Aushängen von Nita beendet eine Verbindung.
  useEffect(() => { if (abgeschickt) { setFenster(null); setEinladung(false); setNitaOffen(false); setNitaAnfrage(0); } }, [abgeschickt]);
  // Schrittwechsel (auch jede Vorfrage bei Zahn): Einladung weg und als gezeigt merken, Fehlerzähler neu.
  useEffect(() => {
    fehlerZahl.current = {};
    if (zustand.current.einladungSichtbar) beendeEinladung();
  }, [bildschirm]); // eslint-disable-line react-hooks/exhaustive-deps
  zustand.current.einladungSichtbar = einladung;
  // Kommt die Fehler-Leiste dazu, das Feld mit Fokus samt Fehlertext über die nun höhere Leiste holen. Gekoppelt an die
  // gemessene Höhe der Leiste (ResizeObserver meldet sich, sobald die Leiste mit der Zeile gezeichnet ist), damit es
  // nicht davon abhängt, in welcher Reihenfolge React die Teile zeichnet.
  useEffect(() => {
    if (!zeileSichtbar || typeof ResizeObserver === 'undefined') return undefined;
    const leiste = document.querySelector('[data-leiste]');
    if (!leiste) return undefined;
    const nachruecken = () => {
      if (window.getComputedStyle(leiste).position !== 'sticky') return;
      const rand = leiste.getBoundingClientRect();
      document.documentElement.style.scrollPaddingBottom = `${Math.ceil(rand.height) + 12}px`;
      const block = document.activeElement?.closest?.('[data-fehlerblock]');
      if (!block) return;
      const ueber = block.getBoundingClientRect().bottom - (rand.top - 12);
      if (ueber > 0) window.scrollBy(0, Math.ceil(ueber));
    };
    const beobachter = new ResizeObserver(nachruecken);
    beobachter.observe(leiste);
    return () => beobachter.disconnect();
  }, [zeileSichtbar]);
  // Eine gezeigte Fehler-Zeile zählt wie eine gezeigte Einladung (danach keine Einladung mehr in der Sitzung).
  useEffect(() => { if (zeileSichtbar) beendeEinladung(); }, [zeileSichtbar, beendeEinladung]);
  // Was die Einladung verbietet, beendet sie auch.
  useEffect(() => { if (einladung && !einladungErlaubt) beendeEinladung(); }, [einladung, einladungErlaubt, beendeEinladung]);

  // Einladung nach Ruhe: jede Eingabe, jeder Tipp und jedes Scrollen setzt die Uhr zurück; im Hintergrund hält sie an.
  // Eine Eingabe oder Taste nimmt eine gezeigte Einladung zurück.
  useEffect(() => {
    if (!einladungErlaubt || einladungGezeigt.current) return undefined;
    let uhr = null;
    const starte = () => {
      window.clearTimeout(uhr);
      if (document.hidden || einladungGezeigt.current) return;
      uhr = window.setTimeout(() => {
        // Eine Uhr, die vor dem Zeigen oder Wegklicken gestellt wurde, darf die Einladung nicht noch einmal bringen.
        if (zustand.current.einladungErlaubt && !document.hidden && !einladungGezeigt.current && !lies('einladung')) setEinladung(true);
      }, RUHE_MS);
    };
    const ereignisse = ['pointerdown', 'scroll', 'touchstart', 'keydown', 'input', 'visibilitychange'];
    ereignisse.forEach((name) => (name === 'visibilitychange' ? document : window).addEventListener(name, starte, { passive: true, capture: true }));
    starte();
    return () => { window.clearTimeout(uhr); ereignisse.forEach((name) => (name === 'visibilitychange' ? document : window).removeEventListener(name, starte, { capture: true })); };
  }, [einladungErlaubt]);
  useEffect(() => {
    const neu = () => { if (zustand.current.einladungSichtbar) beendeEinladung(); };
    window.addEventListener('input', neu, true);
    window.addEventListener('keydown', neu, true);
    return () => { window.removeEventListener('input', neu, true); window.removeEventListener('keydown', neu, true); };
  }, [beendeEinladung]);

  // Verweise, die die Seite im selben Tab verlassen würden. Antragsgespräch und Termin sind gewollte Wege: immer im
  // neuen Tab, ohne Rückfrage. Alles andere mit Eingaben über das Fenster „noch nicht abgeschickt“.
  useEffect(() => {
    const beiKlick = (event) => {
      if (zustand.current.abgeschickt) return;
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
        nutze();
        window.open(url.href, '_blank', 'noopener');
        return;
      }
      if (eigen && url.pathname.startsWith('/antrag/')) return;
      if (teile.verlassen && meldung.current.eingetragen?.()) {
        event.preventDefault();
        ausloeser.current = link;
        setEinladung(false);
        setVerlassenZiel(url.href);
        setFenster('verlassen');
      }
    };
    document.addEventListener('click', beiKlick, true);
    return () => document.removeEventListener('click', beiKlick, true);
  }, [teile.verlassen, nutze]);

  // Am Rechner: Maus verlässt das Fenster nach oben, höchstens einmal je Besuch und nur mit Eingaben.
  useEffect(() => {
    if (!teile.verlassen) return undefined;
    const beiAustritt = (event) => {
      if (event.relatedTarget || event.clientY > 0 || zustand.current.fenster || zustand.current.abgeschickt) return;
      if (!window.matchMedia?.(RECHNER).matches || lies('oben') || !meldung.current.eingetragen?.()) return;
      merke('oben');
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
  const ladeFehlerMelden = () => { setFenster(null); setNitaOffen(false); setNitaAnfrage(0); setLadeFehler(true); };
  const { Komp: Fenster } = FENSTER;
  const Verlassen = FENSTER.verlassen || (FENSTER.verlassen = React.lazy(() => FENSTER.hole().then((modul) => ({ default: modul.VerlassenFenster }))));
  const Nita = NITA.Komp;

  return (
    <>
      <style>{KOPF_STIL}</style>
      <HilfeGrenze key={`f-${versuch}`} teil={FENSTER} onFehler={() => { FENSTER.verlassen = null; ladeFehlerMelden(); }}>
        <Suspense fallback={null}>
          {fenster === 'hilfe' && <Fenster hilfe={api} onClose={schliesse} />}
          {fenster === 'verlassen' && (
            <Verlassen
              hilfe={api}
              mitGehen={Boolean(verlassenZiel)}
              onWeiter={schliesse}
              onHilfe={() => { setVerlassenZiel(null); nutze(); setFenster('hilfe'); zaehleKanal('oeffnen'); }}
              onGehen={gehen}
            />
          )}
        </Suspense>
      </HilfeGrenze>
      <HilfeGrenze key={`n-${versuch}`} teil={NITA} onFehler={ladeFehlerMelden}>
        <Suspense fallback={null}>
          {nitaAnfrage > 0 && <Nita anfrage={nitaAnfrage} onSchliessen={nitaZu} />}
        </Suspense>
      </HilfeGrenze>
    </>
  );
}
