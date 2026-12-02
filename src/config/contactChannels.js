export const HEALIO_WHATSAPP_URL = 'https://wa.me/494089755500';

// Seit 04.11.2026 an (Frank: „bringe die Telefonagenten auf die Seiten“): Nita in HD über GPT-Live, Dienst natascha-hd hinter
// voice-pilot.healio.de. Zum Abschalten auf false setzen.
export const HEALIO_VOICE_CONTACT_ENABLED = true;

// Inline-Hilfe (WhatsAppHelpHint) auf /schwangerschaft und /stationaer.
// Erst einschalten, wenn der WhatsApp-Dienst öffentlich freigeschaltet ist und
// eine Testnachricht von einer fremden Nummer beantwortet wurde.
export const HEALIO_WHATSAPP_HELP_ENABLED = false;

// Nur auf true setzen, wenn eingehende WhatsApp-Nachrichten von einem Menschen
// beantwortet werden. Bei false antwortet zuerst Nita, und der Hilfe-Baustein
// sagt das offen, ohne „persönlich“ zu versprechen.
export const HEALIO_WHATSAPP_HUMAN_REPLY = false;

// Öffentliche Nummer, auf der die Nita-Sprachlinie läuft (wie Footer und /kontakt).
export const HEALIO_PHONE_TEL = 'tel:+494089755705';
export const HEALIO_PHONE_DISPLAY = '040 89755705';

// Antragsgespräch mit Nita auf /antrag/aufnehmen (10.11.2026, SCHNITTSTELLE.md 11.2). Zwei getrennte Schalter:
// HEALIO_ANTRAG_GESPRAECH_AKTIV: die Seite führt das Gespräch (sie bleibt unverlinkt und noindex). Bei false zeigt sie
//   statt des Gesprächs die beiden anderen Wege und fragt den Dienst nicht an.
// HEALIO_ANTRAG_KNOPF_AKTIV: der Einstiegsknopf „Antrag gemeinsam aufnehmen“ auf anderen Seiten (AntragGespraechKnopf.jsx).
//   Er rendert nur, wenn beide Schalter an sind.
// Nur im Entwicklungsmodus (npm run dev) dürfen VITE_ANTRAG_GESPRAECH=0 oder =1 und VITE_ANTRAG_KNOPF=1 die Werte
// überschreiben, im Build nie.
const ANTRAG_GESPRAECH_FREIGABE = true;
const ANTRAG_KNOPF_FREIGABE = false;
const ANTRAG_ENTWICKLUNG = Boolean(import.meta.env?.DEV);
const ANTRAG_GESPRAECH_LOKAL = ANTRAG_ENTWICKLUNG ? import.meta.env?.VITE_ANTRAG_GESPRAECH : undefined;
const ANTRAG_KNOPF_LOKAL = ANTRAG_ENTWICKLUNG ? import.meta.env?.VITE_ANTRAG_KNOPF : undefined;
export const HEALIO_ANTRAG_GESPRAECH_AKTIV = ANTRAG_GESPRAECH_LOKAL === '0' ? false : (ANTRAG_GESPRAECH_LOKAL === '1' || ANTRAG_GESPRAECH_FREIGABE);
export const HEALIO_ANTRAG_KNOPF_AKTIV = ANTRAG_KNOPF_LOKAL === '1' || ANTRAG_KNOPF_FREIGABE;

// Adresse des HD-Dienstes für das Antragsgespräch (Vertrag 11.2).
export const HEALIO_ANTRAG_GESPRAECH_API = import.meta.env?.VITE_ANTRAG_GESPRAECH_API || 'https://voice-pilot.healio.de/nita/antrag';

// Eigene Antragsmaske (12.11.2026, je Sparte getrennt seit 19.11.2026). Drei Schalter je Sparte
// (ambulant, zahn, stationaer), alle Standard aus. Eine Sparte geht nur live, wenn ihr Wert hier auf true steht.
// ANTRAGSMASKE_FREIGABE[sparte]: /antrag/<sparte> zeigt die Strecke (unverlinkt, noindex, nicht in der Sitemap).
//   Bei false ist dort nichts ausfüllbar; die Seite führt zur Produktseite (/ambulant, /zahn, /stationaer) zurück.
// ANTRAGSWAHL_FREIGABE[sparte]: Die Abschlussknöpfe auf /ambulant, /zahn, /stationaer zeigen statt des E-Mail-
//   Fensters die Wahl der Wege (LeadCaptureProvider.jsx). Bei false bleibt diese Seite wie heute.
//   „Allein abschließen“ führt nur dann zur eigenen Maske, wenn auch ANTRAGSMASKE_FREIGABE[sparte] an ist, sonst
//   wie heute zum Online-Abschluss des Versicherers.
// ANTRAG_TELEFON_FREIGABE[sparte]: Der Weg „Antrag zusammen am Telefon“ (Nita, /antrag/aufnehmen) in der Wahl und
//   in der Maske dieser Sparte. Zahn und stationär bleiben aus, bis Nita diese Anträge aufnehmen kann.
//   Wirkt nur zusammen mit HEALIO_ANTRAG_GESPRAECH_AKTIV.
// Nur im Entwicklungsmodus (npm run dev) dürfen VITE_ANTRAGSMASKE, VITE_ANTRAGSWAHL und VITE_ANTRAG_TELEFON die
// Werte überschreiben, im Build nie: '1' schaltet alle Sparten ein, '0' alle aus, eine Liste wie 'ambulant,zahn'
// genau diese ein.
export const ANTRAG_SPARTEN = Object.freeze(['ambulant', 'zahn', 'stationaer']);
// 19.11.2026 (Franks Ja): Stationär (SDK) an. 21.11.2026 (Franks Ja „Ambulant an“): Ambulant (SDK) dazu.
// 22.11.2026 (Franks Vorgabe „wenn dieses Ergebnis dann geklappt hat für den ambulanten Bereich, machst du es für den
// Zahnbereich“): Zahn dazu, mit der gemeinsamen Maske (Weiche zwischen Bayerischer und UKV) und der UKV.
// Mit Maske und Wahl an und ohne Telefonweg führt jeder Abschlussknopf für SDK stationär und SDK ambulant
// direkt in die Maske der Sparte, jeder Zahn-Abschlussknopf (Bayerische oder UKV) in den Einstieg der
// gemeinsamen Maske /antrag/zahn (LeadCaptureProvider.jsx, direkteMaske).
const ANTRAGSMASKE_FREIGABE = { ambulant: true, zahn: true, stationaer: true };
const ANTRAGSWAHL_FREIGABE = { ambulant: true, zahn: true, stationaer: true };
const ANTRAG_TELEFON_FREIGABE = { ambulant: false, zahn: false, stationaer: false };

// freigabe: { sparte: boolean }; lokal: Wert der VITE_-Variable oder undefined. Nur bekannte Sparten zählen.
export function schalterJeSparte(freigabe, lokal) {
  const liste = typeof lokal === 'string' ? lokal.split(',').map((teil) => teil.trim()).filter(Boolean) : [];
  return Object.freeze(Object.fromEntries(ANTRAG_SPARTEN.map((sparte) => {
    if (lokal === '1') return [sparte, true];
    if (lokal === '0') return [sparte, false];
    if (liste.length) return [sparte, liste.includes(sparte)];
    return [sparte, freigabe?.[sparte] === true];
  })));
}

const lokalerWert = (name) => (ANTRAG_ENTWICKLUNG ? import.meta.env?.[name] : undefined);
export const HEALIO_ANTRAGSMASKE_SPARTEN = schalterJeSparte(ANTRAGSMASKE_FREIGABE, lokalerWert('VITE_ANTRAGSMASKE'));
export const HEALIO_ANTRAGSWAHL_SPARTEN = schalterJeSparte(ANTRAGSWAHL_FREIGABE, lokalerWert('VITE_ANTRAGSWAHL'));
export const HEALIO_ANTRAG_TELEFON_SPARTEN = schalterJeSparte(ANTRAG_TELEFON_FREIGABE, lokalerWert('VITE_ANTRAG_TELEFON'));

export const antragsmaskeAktiv = (sparte) => HEALIO_ANTRAGSMASKE_SPARTEN[sparte] === true;
export const antragswahlAktiv = (sparte) => HEALIO_ANTRAGSWAHL_SPARTEN[sparte] === true;
export const antragTelefonAktiv = (sparte) => HEALIO_ANTRAG_GESPRAECH_AKTIV && HEALIO_ANTRAG_TELEFON_SPARTEN[sparte] === true;
// Irgendeine Sparte an (Maske oder Wahl): nur dann darf die Herkunft mit Zustimmung im Sitzungsspeicher liegen.
export const HEALIO_ANTRAG_IRGENDEINE_SPARTE_AKTIV = ANTRAG_SPARTEN.some((sparte) => antragsmaskeAktiv(sparte) || antragswahlAktiv(sparte));

// Hilfe im Antrag (02.12.2026, Franks Auftrag: „mehr supporten und mehr unseren Telefonagenten da bewerben“).
// Baustein: src/components/antragsmaske/hilfe/. Alle Schalter Standard aus; mit allen Schaltern aus ist die Maske
// genau wie vorher (scripts/check-antrag-hilfe.mjs).
// ANTRAG_HILFE_FREIGABE: Hauptschalter. Hilfe-Knopf im Kopf statt „Beratung“, heller Nita-Kasten am Rechner,
//   Hilfe-Fenster an Ort und Stelle (mit Termin im neuen Tab), Hilfe-Zeilen bei Fehlern, Zahlung, Auswegen und
//   Sendefehler. Ohne Hauptschalter wirkt keiner der Unterschalter.
// ANTRAG_HILFE_NITA_ANTRAG_FREIGABE[sparte]: im Hilfe-Fenster „Antrag mit Nita im Gespräch abschließen“
//   (/antrag/aufnehmen im neuen Tab). Wirkt nur zusammen mit HEALIO_ANTRAG_GESPRAECH_AKTIV. Das Gespräch kann
//   heute nur ambulant; Zahn und stationär erst einschalten, wenn Nita diese Anträge aufnehmen kann.
// ANTRAG_HILFE_TEILE_FREIGABE: nitaFragen (Gespräch mit der allgemeinen Nita an Ort und Stelle, braucht
//   HEALIO_VOICE_CONTACT_ENABLED), rueckruf (Vorname und Telefon im Fenster, an die Anfragen-Zentrale),
//   einladung („Kommst du nicht weiter?“ einmal je Seitenaufruf), verlassen (Fenster „Dein Antrag ist noch nicht
//   abgeschickt“ an Ausgängen der Seite, am Rechner einmal je Besuch auch beim Verlassen nach oben).
// WhatsApp im Hilfe-Fenster nur mit HEALIO_WHATSAPP_HELP_ENABLED (oben).
// Nur im Entwicklungsmodus (npm run dev) dürfen VITE_ANTRAG_HILFE ('1' an, '0' aus), VITE_ANTRAG_HILFE_TEILE ('1', '0'
// oder eine Liste wie 'rueckruf,einladung') und VITE_ANTRAG_HILFE_NITA_ANTRAG ('1', '0' oder Sparten) die Werte für
// die Vorschau überschreiben, im Build nie.
const ANTRAG_HILFE_FREIGABE = false;
const ANTRAG_HILFE_NITA_ANTRAG_FREIGABE = { ambulant: false, zahn: false, stationaer: false };
export const ANTRAG_HILFE_TEILE = Object.freeze(['nitaFragen', 'rueckruf', 'einladung', 'verlassen']);
const ANTRAG_HILFE_TEILE_FREIGABE = {
  nitaFragen: false, rueckruf: false, einladung: false, verlassen: false,
};
// Vorschau-Werte der Hilfe nur im Entwicklungsbetrieb UND auf 127.0.0.1 oder localhost (nie in einem Bau).
const HILFE_VORSCHAU_ERLAUBT = ANTRAG_ENTWICKLUNG && !import.meta.env?.PROD && typeof window !== 'undefined'
  && ['127.0.0.1', 'localhost'].includes(window.location?.hostname);
const hilfeWert = (name) => (HILFE_VORSCHAU_ERLAUBT ? import.meta.env?.[name] : undefined);
const ANTRAG_HILFE_LOKAL = hilfeWert('VITE_ANTRAG_HILFE');
const ANTRAG_HILFE_TEILE_LOKAL = hilfeWert('VITE_ANTRAG_HILFE_TEILE');
export const HEALIO_ANTRAG_HILFE_AKTIV = ANTRAG_HILFE_LOKAL === '0' ? false : (ANTRAG_HILFE_LOKAL === '1' || ANTRAG_HILFE_FREIGABE);
const HEALIO_ANTRAG_HILFE_TEILE = Object.freeze(Object.fromEntries(ANTRAG_HILFE_TEILE.map((teil) => {
  const lokal = ANTRAG_HILFE_TEILE_LOKAL;
  const liste = typeof lokal === 'string' ? lokal.split(',').map((eintrag) => eintrag.trim()).filter(Boolean) : [];
  if (lokal === '1') return [teil, true];
  if (lokal === '0') return [teil, false];
  if (liste.length) return [teil, liste.includes(teil)];
  return [teil, ANTRAG_HILFE_TEILE_FREIGABE[teil] === true];
})));
const HEALIO_ANTRAG_HILFE_NITA_ANTRAG_SPARTEN = schalterJeSparte(ANTRAG_HILFE_NITA_ANTRAG_FREIGABE, hilfeWert('VITE_ANTRAG_HILFE_NITA_ANTRAG'));
// Vorschau läuft (für die Vorschau des Sprachfensters ohne Verbindung nach außen).
export const HEALIO_ANTRAG_HILFE_VORSCHAU = HILFE_VORSCHAU_ERLAUBT && ANTRAG_HILFE_LOKAL === '1';
export const antragHilfeAktiv = () => HEALIO_ANTRAG_HILFE_AKTIV;
export const antragHilfeTeilAktiv = (teil) => {
  if (!HEALIO_ANTRAG_HILFE_AKTIV || HEALIO_ANTRAG_HILFE_TEILE[teil] !== true) return false;
  return teil === 'nitaFragen' ? HEALIO_VOICE_CONTACT_ENABLED : true;
};
export const antragHilfeNitaAntragAktiv = (sparte) => HEALIO_ANTRAG_HILFE_AKTIV && HEALIO_ANTRAG_GESPRAECH_AKTIV
  && HEALIO_ANTRAG_HILFE_NITA_ANTRAG_SPARTEN[sparte] === true;

// Der Antrag merkt sich Eingaben (03.12.2026): Im selben Tab stellt die Maske Eingaben und Schritt wieder her (nach
// Neuladen, Zurück und Vor, verworfenem Tab, kurzem Seitenwechsel). Nur sessionStorage, nie Bankdaten, Verfall nach
// 24 Stunden (src/lib/antragsmaske/merken.js). Live erst nach Franks Ja. Vorschau-Wert VITE_ANTRAG_MERKEN ('1' an,
// '0' aus) nur im Entwicklungsbetrieb und nur auf 127.0.0.1 oder localhost, wie bei der Hilfe.
const ANTRAG_MERKEN_FREIGABE = false;
const ANTRAG_MERKEN_LOKAL = hilfeWert('VITE_ANTRAG_MERKEN');
export const HEALIO_ANTRAG_MERKEN_AKTIV = ANTRAG_MERKEN_LOKAL === '0' ? false : (ANTRAG_MERKEN_LOKAL === '1' || ANTRAG_MERKEN_FREIGABE);
export const antragMerkenAktiv = () => HEALIO_ANTRAG_MERKEN_AKTIV;

// Zweites Zahn-Produkt UKV ZahnPRIVAT 75/90/100 in der eigenen Maske (/antrag/zahn-ukv, 12.11.2026), Standard aus.
// Wirkt nur, wenn auch die Sparte zahn (ANTRAGSMASKE_FREIGABE.zahn) an ist.
// 22.11.2026 an (Frank: „Nein, die Oberfläche bleibt nicht gesperrt. Du machst das.“). Die Direktanbindung klärt
// Frank selbst; das endgültige Absenden sperrt weiter der Dienst (UKV-Riegel, ANTRAG_ABSENDEN_FREIGABE).
const ANTRAGSMASKE_UKV_ZAHN_FREIGABE = true;
const ANTRAGSMASKE_UKV_ZAHN_LOKAL = ANTRAG_ENTWICKLUNG ? import.meta.env?.VITE_ANTRAGSMASKE_UKV_ZAHN : undefined;
// Nur im Entwicklungsmodus: VITE_ANTRAGSMASKE_UKV_ZAHN=0 schaltet die UKV aus (Prüfung „UKV aus“), =1 ein; im Build gilt die Freigabe.
export const HEALIO_ANTRAGSMASKE_UKV_ZAHN_AKTIV = ANTRAGSMASKE_UKV_ZAHN_LOKAL === '0' ? false : (ANTRAGSMASKE_UKV_ZAHN_LOKAL === '1' || ANTRAGSMASKE_UKV_ZAHN_FREIGABE);
