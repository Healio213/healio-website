// Rückruf aus der Hilfe im Antrag (02.12.2026). Derselbe Weg wie der Rückruf-Hinweis „Sprich mit einem Experten“
// (src/lib/rueckruf.js, emailjsService: EmailJS an info@healio.de und Anfragen-Zentrale). Übertragen werden NUR
// Vorname, Telefonnummer, Sparte und Name des Schritts, dazu die Einwilligungsfassung. Nie Antworten, Gesundheits-
// angaben, Geburtsdatum, Anschrift, E-Mail oder Bankdaten: baueHilfeRueckruf nimmt nichts anderes an.
import {
  RUECKRUF_CONSENT_VERSION, isValidRueckrufFirstName, normalizeRueckrufPhone,
} from '@/lib/rueckruf';
import { SPARTEN_NAMEN } from './texte';

const SCHRITT_MAX = 60;
const SEND_TIMEOUT_MS = 15_000;
// Nach einem Fehler oder Zeitablauf ist ein zweiter Versand so lange gesperrt (gegen doppelte Anfragen).
export const RUECKRUF_SPERRE_MS = 20_000;

// Nur im Entwicklungsmodus (Vorschau): Rückruf an eine Attrappe statt an EmailJS und Zentrale. Im Build nie.
const ATTRAPPE = (() => {
  // Ohne ?. ersetzt Vite beide Werte fest; im Build bleibt nur der leere Zweig übrig.
  try {
    if (!import.meta.env.DEV || import.meta.env.PROD || typeof window === 'undefined' || !['127.0.0.1', 'localhost'].includes(window.location?.hostname)) return '';
    return import.meta.env.VITE_ANTRAG_HILFE_RUECKRUF_ATTRAPPE || '';
  } catch { return ''; }
})();
export const HILFE_RUECKRUF_ATTRAPPE = ATTRAPPE;

const sauber = (text, max) => String(text || '').replace(/[<>\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export function pruefeHilfeRueckruf({ vorname, telefon, einwilligung }) {
  return {
    vorname: !isValidRueckrufFirstName(vorname),
    telefon: !normalizeRueckrufPhone(telefon),
    einwilligung: !einwilligung,
  };
}

// Ergebnis: die Felder für emailjsService.sendEmail. Wirft bei ungültigen Angaben.
export function baueHilfeRueckruf({
  sparte, schritt, vorname, telefon, unterbrochen = false,
}) {
  const nummer = normalizeRueckrufPhone(telefon);
  if (!isValidRueckrufFirstName(vorname) || !nummer) throw new Error('Rückruf: Angaben ungültig');
  const spartenName = SPARTEN_NAMEN[sparte] || 'Antrag';
  const pfad = SPARTEN_NAMEN[sparte] ? `/antrag/${sparte}` : '/antrag';
  return {
    from_name: sauber(vorname, 80),
    from_email: '',
    phone: nummer,
    message: [
      'Rückrufwunsch aus der Hilfe im Antrag',
      `Sparte: ${spartenName}`,
      `Schritt: ${sauber(schritt, SCHRITT_MAX) || 'unbekannt'}`,
      `Seite: healio.de${pfad}`,
      `Einwilligung zum Anruf: ja, Fassung ${RUECKRUF_CONSENT_VERSION}`,
      // Vom Bildschirm „Ist dein Antrag schon angekommen?“ (Merken, dritte Runde Nr. 7) ist der Eingang offen.
      `${unterbrochen ? 'Das Absenden wurde unterbrochen. Bitte prüfen, ob der Antrag angekommen ist.' : 'Der Antrag ist noch nicht abgeschickt.'} Die Eingaben liegen nur im Browser des Kunden, wir sehen sie nicht.`,
    ].join('\n'),
    pageSource: `Hilfe im Antrag ${pfad}`,
  };
}

function mitZeitgrenze(versprechen) {
  return new Promise((fertig, fehler) => {
    // Zeitablauf heißt nicht „nicht angekommen“: EmailJS oder die Zentrale können noch liefern (eigener Text, zweiter Versand gesperrt).
    const uhr = window.setTimeout(() => fehler(Object.assign(new Error('Zeit abgelaufen'), { zeit: true })), SEND_TIMEOUT_MS);
    versprechen.then((wert) => { window.clearTimeout(uhr); fertig(wert); }, (grund) => { window.clearTimeout(uhr); fehler(grund); });
  });
}

export async function sendeHilfeRueckruf(nachricht) {
  const { pageSource, ...felder } = nachricht;
  if (ATTRAPPE) {
    const antwort = await mitZeitgrenze(fetch(ATTRAPPE, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...felder, page_source: pageSource }),
    }));
    if (!antwort.ok) throw new Error('Attrappe lehnt ab');
    return true;
  }
  // EmailJS erst hier nachladen: die Maske lädt den Versandweg nur, wenn jemand einen Rückruf anfragt.
  const { emailjsService } = await import('@/services/emailjsService');
  // track: false, auf den Antragsseiten messen Google und Meta nie.
  await mitZeitgrenze(emailjsService.sendEmail(felder, pageSource, { track: false }));
  return true;
}
