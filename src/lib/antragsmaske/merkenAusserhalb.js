// Der Antrag merkt sich Eingaben, zweite Runde (M2, 03.12.2026): Gesundheitsangaben nie neben fremden Skripten.
// Öffnet der Kunde im selben Tab eine Seite außerhalb von /antrag/, wird jeder gemerkte Stand gelöscht. Aufgerufen
// ganz früh beim Start der Anwendung und bei jedem Seitenwechsel in der Anwendung. Klein gehalten (liegt im
// Hauptbaustein), alles in try/catch, nur mit eingeschaltetem Schalter; ohne Schalter wird der Speicher nie angefasst.
import { antragMerkenAktiv } from '@/config/contactChannels';

export function merkenAusserhalbLoeschen(pfad) {
  try {
    if (!antragMerkenAktiv() || String(pfad || '').startsWith('/antrag/')) return;
    const ort = window.sessionStorage;
    const weg = [];
    for (let stelle = 0; stelle < ort.length; stelle += 1) {
      const key = ort.key(stelle);
      if (key?.startsWith('healio.antrag.merken.')) weg.push(key);
    }
    weg.forEach((key) => ort.removeItem(key));
  } catch { /* still */ }
}
