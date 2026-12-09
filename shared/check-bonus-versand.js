/**
 * Schmale Sende-Schicht für die Mails der Eintragung /check/bonus.
 *
 * Der Anbieter ist bewusst austauschbar. Die Funktion bekommt eine fertige Mail
 * (an, betreff, html, text, abmeldeUrl) und gibt nur { ok, grund } zurück.
 * Welche Art gilt, steht in CHECK_BONUS_VERSAND:
 *
 *   aus     (Standard) Es wird nichts verschickt.
 *   ordner  Nur lokal und für Tests: Die Mail landet als .html, .txt und .json
 *           in einem Ordner. In der Vercel-Produktion gesperrt.
 *   relay   Übergabe an einen eigenen Weiterleiter (z. B. n8n auf dem
 *           Hetzner-Server), der mit dem dort hinterlegten Zugang versendet.
 *           Erlaubt sind nur feste eigene Adressen, das Geheimnis geht im Kopf
 *           mit. Erfolg nur bei Antwort { accepted: true }.
 *
 * Nie geloggt werden Adresse, Name oder Inhalt.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export const VERSAND_ARTEN = Object.freeze(['aus', 'ordner', 'relay']);
// Nur eigene Weiterleiter. Neue Adresse = bewusste Codeänderung.
export const ERLAUBTE_RELAYS = Object.freeze([
  'https://n8n.healio.de/webhook/healio-check-bonus-mail',
  'https://anfragen.healio.de/api/check-bonus-mail',
]);
export const RELAY_GEHEIMNIS_KOPF = 'x-healio-check-bonus-secret';
const ZEITLIMIT_MS = 8000;

export const leseVersandArt = (environment) => {
  const art = typeof environment.CHECK_BONUS_VERSAND === 'string' ? environment.CHECK_BONUS_VERSAND.trim() : '';
  return VERSAND_ARTEN.includes(art) ? art : 'aus';
};

const istProduktion = (environment) => environment.VERCEL_ENV === 'production';

/**
 * Baut die Sendefunktion. fetchImpl und schreibeDatei sind nur für Tests
 * austauschbar.
 */
export const createVersand = ({
  environment = globalThis.process?.env ?? {},
  fetchImpl = (...args) => fetch(...args),
  zeitlimitMs = ZEITLIMIT_MS,
} = {}) => {
  const art = leseVersandArt(environment);

  if (art === 'ordner') {
    const ordner = typeof environment.CHECK_BONUS_VERSAND_ORDNER === 'string' ? environment.CHECK_BONUS_VERSAND_ORDNER.trim() : '';
    if (!ordner || !path.isAbsolute(ordner) || istProduktion(environment)) {
      return { art: 'aus', senden: async () => ({ ok: false, grund: 'nicht_eingerichtet' }) };
    }
    let zaehler = 0;
    return {
      art,
      senden: async (mail) => {
        zaehler += 1;
        const name = `${String(Date.now())}-${String(zaehler).padStart(3, '0')}-${mail.art || 'mail'}`;
        await fs.mkdir(ordner, { recursive: true });
        await fs.writeFile(path.join(ordner, `${name}.html`), mail.html, 'utf8');
        await fs.writeFile(path.join(ordner, `${name}.txt`), mail.text, 'utf8');
        await fs.writeFile(path.join(ordner, `${name}.json`), JSON.stringify({
          an: mail.an, betreff: mail.betreff, art: mail.art, abmeldeUrl: mail.abmeldeUrl || null,
        }, null, 2), 'utf8');
        return { ok: true };
      },
    };
  }

  if (art === 'relay') {
    const url = typeof environment.CHECK_BONUS_VERSAND_URL === 'string' ? environment.CHECK_BONUS_VERSAND_URL.trim() : '';
    const geheimnis = typeof environment.CHECK_BONUS_VERSAND_SECRET === 'string' ? environment.CHECK_BONUS_VERSAND_SECRET.trim() : '';
    if (!ERLAUBTE_RELAYS.includes(url) || geheimnis.length < 32 || /[\r\n]/.test(geheimnis)) {
      return { art: 'aus', senden: async () => ({ ok: false, grund: 'nicht_eingerichtet' }) };
    }
    return {
      art,
      senden: async (mail) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), zeitlimitMs);
        try {
          const response = await fetchImpl(url, {
            method: 'POST',
            redirect: 'error',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json', [RELAY_GEHEIMNIS_KOPF]: geheimnis },
            body: JSON.stringify({
              // Eindeutige Kennung, damit der Weiterleiter Wiederholungen erkennt.
              nachricht_id: mail.nachrichtId || crypto.randomUUID(),
              an: mail.an,
              betreff: mail.betreff,
              html: mail.html,
              text: mail.text,
              art: mail.art,
              // Für die Kopfzeilen List-Unsubscribe und List-Unsubscribe-Post (RFC 8058).
              abmelde_url: mail.abmeldeUrl || null,
              abmelde_post_url: mail.abmeldePostUrl || null,
            }),
          });
          const ergebnis = await response.json().catch(() => null);
          return response.ok && ergebnis?.accepted === true
            ? { ok: true }
            : { ok: false, grund: 'abgelehnt', status: response.status };
        } catch {
          return { ok: false, grund: controller.signal.aborted ? 'zeitlimit' : 'netz' };
        } finally {
          clearTimeout(timer);
        }
      },
    };
  }

  return { art: 'aus', senden: async () => ({ ok: false, grund: 'aus' }) };
};
