
import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG } from '@/config/emailjs';
import { trackEvent } from '@/lib/analytics';
import { trackMetaLead } from '@/lib/meta-pixel';
import { readGoogleClickId, trackGoogleAdsLead } from '@/lib/google-ads';
import { describeCampaignSource, readCampaignUtm } from '@/lib/campaign-landing';
import { baueZentraleAnfrage, sendeAnZentrale } from '@/lib/anfragen-zentrale';

// Initialize EmailJS
emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);

// GA4-Parameter erlauben nur einfache Token; Umlaute/Leerzeichen im
// pageSource-Label würden sonst vom Sanitizer verworfen.
const toPlacementToken = (value) => (
  String(value || 'unbekannt')
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'unbekannt'
);

export const EMAIL_UNSICHER_ZEILE = 'Achtung: Die E-Mail-Adresse ließ sich nicht bestätigen (Domain nicht gefunden). Bitte telefonisch melden.';

export const emailjsService = {
  normalizeData: (data, pageSource) => ({
    from_name: data.from_name || "",
    from_email: data.from_email || "",
    phone: data.phone || "",
    company: data.company || "",
    message: data.message || "",
    page_source: pageSource || "Unbekannt"
  }),
  
  // track: false nur fuer die Meta-Zielseiten unter /check. Dort zaehlt die
  // Dankeseite den Lead, damit er nicht doppelt gemessen wird.
  // campaign: false, wenn das Formular den Block „Kampagne“ schon selbst schreibt.
  // whatsapp: nur Privatkunden-Formulare mit dem freiwilligen WhatsApp-Häkchen
  // (whatsappOption aus @/lib/whatsapp-nita). Ohne Option bleibt alles wie bisher.
  // emailUnsicher: Die Domain der E-Mail-Adresse ließ sich nicht finden
  // (src/lib/emailCheck.js), die Person hat trotzdem mit Telefonnummer
  // abgeschickt. Die Zentrale bekommt dann email_unsicher und ruft an.
  sendEmail: async (formData, pageSource, { track = true, campaign = true, whatsapp = null, emailUnsicher = false } = {}) => {
    let response;
    const normalizedParams = emailjsService.normalizeData(formData, pageSource);
    if (emailUnsicher) {
      normalizedParams.message = [normalizedParams.message, '', EMAIL_UNSICHER_ZEILE].join('\n');
    }
    // utm-Werte der Einstiegsseite, damit jede Anfrage ihre Herkunft
    // mitbringt, auch wenn jemand vorher weitergeklickt hat.
    const utm = readCampaignUtm(window.location.search);
    // Klick-Kennung der Google-Anzeige, damit Frank einen spaeteren
    // Abschluss der richtigen Kampagne zuordnen kann. Sie wird nur
    // mitgeschickt, wenn sie in der Adresszeile steht UND "marketing"
    // erlaubt ist; ohne beides bleibt das Feld leer. Damit sie in der
    // Mail sichtbar wird, muss die EmailJS-Vorlage {{gclid}} enthalten.
    const gclid = readGoogleClickId();
    // Gleichzeitig direkt in die Anfragen-Zentrale: Sofort-Mitteilung auf Franks
    // Handy und Sicherung, falls die Mail nicht ankommt.
    const zentraleAnfrage = baueZentraleAnfrage({ params: normalizedParams, utm, gclid });
    // Das Häkchen gilt nur mit Telefonnummer. Angehakt geht der angezeigte
    // Wortlaut als Beleg an die Zentrale, sonst fehlt das Feld ganz.
    const whatsappJa = Boolean(whatsapp?.einwilligung) && String(normalizedParams.phone).trim() !== '';
    if (whatsappJa) zentraleAnfrage.whatsapp = { einwilligung: true, text: String(whatsapp.text || '') };
    if (emailUnsicher) zentraleAnfrage.email_unsicher = true;
    const zentrale = sendeAnZentrale(zentraleAnfrage);
    try {
      if (campaign && readCampaignUtm(window.location.search)) {
        normalizedParams.message = [normalizedParams.message, '', 'Kampagne:', describeCampaignSource(window.location.search)].join('\n');
      }
      if (whatsapp?.angeboten) {
        normalizedParams.message = [normalizedParams.message, '', `WhatsApp: ${whatsappJa ? 'ja' : 'nein'}`].join('\n');
      }
      response = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        {
          ...normalizedParams,
          gclid,
          email_unsicher: emailUnsicher ? 'ja' : '',
          to_email: 'info@healio.de',
        }
      );
    } catch (error) {
      console.error('EmailJS: Versand konnte nicht bestätigt werden.');
      // Hat die Zentrale die Anfrage sicher, gilt sie als angekommen. Die Zentrale
      // erfährt, dass die Mail fehlt, und zeigt das bei der Anfrage an.
      if (!(await zentrale)) throw error;
      sendeAnZentrale({ ...zentraleAnfrage, mail: 'fehler' });
      response = { status: 200, text: 'Anfragen-Zentrale' };
    }

    if (!track) return { success: true, response };

    // Die Versandannahme steht fest. Eine ausgefallene Messung darf daraus
    // keinen Versandfehler machen und damit einen erneuten Versand auslösen.
    // Die bestehenden Messfunktionen prüfen weiterhin selbst die Einwilligung.
    try {
      trackEvent('generate_lead', {
        component: 'contact_form',
        placement: toPlacementToken(pageSource),
      });
    } catch { /* Messung beeinflusst die Versandbestätigung nicht. */ }
    // Meta erfaehrt nur, DASS eine Anfrage abgeschickt wurde.
    try { trackMetaLead(); } catch { /* Messung beeinflusst die Versandbestätigung nicht. */ }
    // Google Ads ebenso: ein Conversion-Ereignis, sonst nichts.
    try { trackGoogleAdsLead(); } catch { /* Messung beeinflusst die Versandbestätigung nicht. */ }
    return { success: true, response };
  }
};
