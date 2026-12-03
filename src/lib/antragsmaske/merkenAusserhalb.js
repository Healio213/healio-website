// Der Antrag merkt sich Eingaben (03.12.2026): Gesundheitsangaben nie neben fremden Skripten.
// Steht der Tab auf einer Seite außerhalb der vier Maskenpfade, wird jeder gemerkte Stand gelöscht. Aufgerufen ganz früh
// beim Start der Anwendung, bei jedem Seitenwechsel in der Anwendung und wenn der Browser eine Seite aus seinem
// Zwischenspeicher zurückholt (pageshow mit persisted). Klein gehalten (liegt im Hauptbaustein), alles in try/catch,
// nur mit eingeschaltetem Schalter; ohne Schalter wird der Speicher nie angefasst.
import { antragMerkenAktiv } from '@/config/contactChannels';

// „Innerhalb“ sind nur die vier Maskenpfade (dritte Runde M4), ohne Rücksicht auf Groß- und Kleinschreibung und einen
// Schrägstrich am Ende. Jeder andere Pfad löscht, auch andere oder künftige Pfade unter /antrag/.
const MASKEN_PFADE = new Set(['/antrag/ambulant', '/antrag/stationaer', '/antrag/zahn', '/antrag/zahn-ukv']);
export const istMaskenPfad = (pfad) => MASKEN_PFADE.has(String(pfad || '').toLowerCase().replace(/\/+$/, ''));

export function merkenAusserhalbLoeschen(pfad) {
  try {
    if (!antragMerkenAktiv() || istMaskenPfad(pfad)) return;
    const ort = window.sessionStorage;
    const weg = [];
    for (let stelle = 0; stelle < ort.length; stelle += 1) {
      const key = ort.key(stelle);
      if (key?.startsWith('healio.antrag.merken.')) weg.push(key);
    }
    weg.forEach((key) => ort.removeItem(key));
  } catch { /* still */ }
}

// Lauscher für Seiten aus dem Zwischenspeicher des Browsers (dritte Runde M3): dort laufen weder der Start der
// Anwendung noch ein Seitenwechsel.
export function lauscheZwischenspeicher(fenster) {
  try {
    if (!antragMerkenAktiv()) return;
    fenster.addEventListener('pageshow', (ereignis) => {
      if (ereignis?.persisted) merkenAusserhalbLoeschen(fenster.location?.pathname);
    });
  } catch { /* still */ }
}
