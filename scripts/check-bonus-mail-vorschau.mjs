/**
 * Schreibt die Vorschau der Mails zu /check/bonus aus derselben Quelle wie der
 * Versand (shared/check-bonus-mails.js). Nichts wird verschickt.
 *
 * Aufruf: node scripts/check-bonus-mail-vorschau.mjs <Zielordner>
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import {
  baueBestaetigungsmail, baueSerienmail, maskiere, MAIL_NUMMERN, SERIE, SERIE_PLAN,
} from '../shared/check-bonus-mails.js';

const ziel = process.argv[2];
if (!ziel || !path.isAbsolute(ziel)) {
  console.error('Bitte einen absoluten Zielordner angeben.');
  process.exit(1);
}

const BEISPIEL = {
  vorname: 'Anna',
  abmeldeUrl: 'https://healio.de/check/bonus/abmelden?k=beispiel',
  ergebnis: { zuschuss: 360, jahresbeitrag: 379.68, geldbonus: 120 },
};

await fs.mkdir(ziel, { recursive: true });
const zeilen = [];

const bestaetigung = baueBestaetigungsmail({ vorname: BEISPIEL.vorname, bestaetigungsUrl: 'https://healio.de/check/bonus/bestaetigt?k=beispiel' });
await fs.writeFile(path.join(ziel, 'bestaetigung.html'), bestaetigung.html, 'utf8');
zeilen.push({ datei: 'bestaetigung.html', nr: 'Bestätigung', versand: 'sofort nach der Eintragung', ...bestaetigung });

for (const nr of MAIL_NUMMERN) {
  const mail = baueSerienmail(nr, BEISPIEL);
  await fs.writeFile(path.join(ziel, `mail-${nr}.html`), mail.html, 'utf8');
  const tage = SERIE_PLAN[nr];
  zeilen.push({
    datei: `mail-${nr}.html`,
    nr: `Mail ${nr}`,
    versand: tage === 0 ? 'nach der Bestätigung' : `Tag ${tage}, nur mit Häkchen`,
    ...mail,
  });
}

const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const tabelle = zeilen.map((z) => `<tr><td style="padding:14px 16px;border-top:1px solid #e3ebe7;font-weight:800;color:#071726;white-space:nowrap;">${maskiere(z.nr)}</td>
<td style="padding:14px 16px;border-top:1px solid #e3ebe7;color:#46515e;">${maskiere(z.versand)}</td>
<td style="padding:14px 16px;border-top:1px solid #e3ebe7;"><a href="${maskiere(z.datei)}" style="color:#0b6048;font-weight:700;">${maskiere(z.betreff)}</a>
<div style="margin-top:4px;color:#6b7c86;font-size:14px;">${maskiere(z.vorschau)}</div></td></tr>`).join('\n');

await fs.writeFile(path.join(ziel, 'index.html'), `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mailserie ${SERIE}</title></head>
<body style="margin:0;background:#eef4f1;font-family:${FONT};color:#22313d;">
<div style="max-width:860px;margin:0 auto;padding:32px 16px;">
<h1 style="margin:0 0 6px;font-size:28px;color:#071726;">Mailserie Healio: ${SERIE}</h1>
<p style="margin:0 0 20px;color:#46515e;">Absender Healio, Unterschrift „Frank“. Erst die Bestätigungsmail, nach dem Klick Mail 1 mit dem Ergebnis, Mails 2 bis 5 nur mit Häkchen. Vorschau mit Beispielname „Anna“ und Beispielbeträgen, nichts davon wurde versendet. Erzeugt aus shared/check-bonus-mails.js.</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:16px;overflow:hidden;font-size:16px;line-height:1.5;">
<tr><th align="left" style="padding:12px 16px;color:#6b7c86;font-size:13px;">Mail</th><th align="left" style="padding:12px 16px;color:#6b7c86;font-size:13px;">Versand</th><th align="left" style="padding:12px 16px;color:#6b7c86;font-size:13px;">Betreff und Vorschauzeile</th></tr>
${tabelle}
</table></div></body></html>
`, 'utf8');

console.log(`${zeilen.length} Mails nach ${ziel} geschrieben.`);
