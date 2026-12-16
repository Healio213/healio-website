/**
 * Mails der Eintragung /check/bonus (Serie „healio-bonus-serie“).
 *
 * Einzige Quelle für Versand (api/check-bonus.js) und Vorschau
 * (scripts/check-bonus-mail-vorschau.mjs). Wortlaut der Mails 1 bis 5:
 * Healio/Marketing/FUNNEL-BAUPLAN-HEALIO-KASSENBOOST-2026-12-08.md, Abschnitt 6.2,
 * wortgleich. Neu am 09.12.2026: die Bestätigungsmail und der Ergebnisblock in
 * Mail 1 (nur die drei Beträge aus dem Rechner, keine Aktivitäten).
 *
 * Aufbau: Tabellen und Inline-Stile für Outlook, Dunkelmodus über
 * prefers-color-scheme und [data-ogsc]. Alle Werte von außen werden maskiert.
 */

import { ikkText } from './check-bonus-ikk-stand.js';
import { BEISPIEL_GRUPPE } from '../src/data/sdkAmbulantBeitraege.js';
import { SDK_AMBULANT_BUDGETS, betragDe } from '../src/data/sdkAmbulantBudgets.js';

export const SERIE = 'healio-bonus-serie';
export const BASIS_URL = 'https://healio.de';
export const LOGO_URL = `${BASIS_URL}/images/mail/healio-logo-weiss.png`;

// Versandplan nach Bauplan 6.2: Tage nach der Bestätigung (Kalendertage in Hamburg).
export const SERIE_PLAN = Object.freeze({ 1: 0, 2: 1, 3: 2, 4: 3, 5: 5 });

const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const KNOPF = '[KNOPF]';
const ERGEBNIS = '[ERGEBNIS]';
const IKK_ABSATZ = '[IKK]';
const IKK_BEISPIEL = '[IKK_BEISPIEL]';
const ABSCHLUSS = '[ABSCHLUSS]';

// Mail 2, Rechenbeispiel nur mit Werten, die ab 2027 gelten (Franks Vorgabe
// 10.12.2026): Dreifaches des Geldbonus, laut Satzung höchstens 500 Euro im Jahr.
// Bewusst ohne Einzelaktivitäten. Bis 31.12.2026 mit „ab 2027“, danach ohne.
const ikkBeispiel = (jetzt) => {
  const deckel = ikkText('ab 2027 laut Satzung bis zu 500 Euro im Jahr', 'laut Satzung bis zu 500 Euro im Jahr', jetzt);
  return `Sie ist bei der IKK classic, geht regelmäßig zur Vorsorge und treibt Sport. Statt des Geldbonus wählt sie den Zuschuss für ihre Zusatzversicherung. Dann zahlt die IKK das Dreifache, ${deckel} und höchstens bis zur Höhe ihres Beitrags. Kommen bei ihr 130 Euro Geldbonus zusammen, werden daraus 390 Euro Zuschuss. Ihr Beitrag von rund 380 Euro ist damit bezahlt.`;
};

const mitIkk = (teil, jetzt, ergebnis = null) => {
  if (teil === IKK_ABSATZ) return ikkAbsatz(jetzt, ergebnis);
  if (teil === IKK_BEISPIEL) return ikkBeispiel(jetzt);
  return teil;
};

// Beispielbeitrag des Rechners (Ambulant 100, Altersgruppe 21 bis 30) als Jahresbeitrag.
// Stimmt der gespeicherte Jahresbeitrag damit überein, hat der Kunde den Beitrag nicht
// angepasst (der Rechner übergibt nur drei Zahlen, einen Merker gibt es nicht). Dann
// heißt es „In diesem Beispiel“, sonst „Bei dir“. Die Zahl kommt aus derselben Quelle
// wie der Rechner, damit beide nie auseinanderlaufen.
export const BEISPIEL_JAHRESBEITRAG = Math.round(BEISPIEL_GRUPPE.AP1 * 1200) / 100;

// Mail 1, Satz zum eigenen Ergebnis (Zuschuss gegen Jahresbeitrag aus dem Ergebniskasten).
// Drei Fälle: Zuschuss deckt den Beitrag ganz, deckt ihn zum Teil (Rest in Euro im Jahr),
// oder es gibt kein Ergebnis (dann nur der neutrale Satz).
export const ergebnisSatz = (ergebnis) => {
  const zuschuss = Number(ergebnis?.zuschuss);
  const beitrag = Number(ergebnis?.jahresbeitrag);
  if (!Number.isFinite(zuschuss) || !Number.isFinite(beitrag) || beitrag <= 0) return '';
  const rest = Math.round((beitrag - zuschuss) * 100) / 100;
  const bezug = Math.abs(beitrag - BEISPIEL_JAHRESBEITRAG) < 0.005 ? 'In diesem Beispiel' : 'Bei dir';
  if (rest <= 0) {
    return ` ${bezug} deckt der mögliche Zuschuss von ${euro(zuschuss)} den Jahresbeitrag von ${euro(beitrag)} ganz, wie du oben in deinem Ergebnis siehst.`;
  }
  return ` ${bezug} deckt der mögliche Zuschuss von ${euro(zuschuss)} den Jahresbeitrag von ${euro(beitrag)} zum Teil, übrig bleiben ${euro(rest)} im Jahr, wie du oben in deinem Ergebnis siehst.`;
};

// Mail 1, IKK-Absatz: nur Fassung A, bis 31.12.2026 mit „Ab 2027“ (siehe check-bonus-ikk-stand.js).
const ikkAbsatz = (jetzt, ergebnis) => `Und jetzt der Teil, den kaum jemand kennt: Deine Krankenkasse kann diesen Beitrag mitbezahlen. ${ikkText(
  'Ab 2027 gibt es bei der IKK classic',
  'Bei der IKK classic gibt es',
  jetzt,
)} laut Satzung bis zu 500 Euro Zuschuss im Jahr für deinen Zusatzschutz, in der Regel kommen 400 bis 500 Euro zusammen. Bis 40 Jahre kann das den kompletten Beitrag von Ambulant 100 tragen.${ergebnisSatz(ergebnis)} Wie viel dein Bonus bringt, hängt von deiner Kasse und deinen Aktivitäten ab. Wir rechnen es individuell für dich aus.`;

const MAILS = Object.freeze({
  1: {
    betreff: 'Deine Auswertung, [Vorname]',
    vorschau: 'Was deine Behandlungen kosten und wer mitzahlen kann.',
    absaetze: [
      'hier ist deine Auswertung.',
      ERGEBNIS,
      `Mit einem ambulanten Zusatzschutz zahlst du Heilpraktiker und Osteopathie nicht mehr allein. Im Tarif Ambulant 100 der SDK sind es 100 Prozent, bis zu ${betragDe(SDK_AMBULANT_BUDGETS.naturheilverfahren)} Euro in zwei Kalenderjahren, ohne Wartezeit für neue Behandlungen ab Versicherungsbeginn. Vorerkrankungen sind mit einem Zuschlag mitversichert. Für eine 30-Jährige kostet das 31,64 Euro im Monat.`,
      IKK_ABSATZ,
      'Am schnellsten geht das im Gespräch: 45 Minuten per Video, kostenlos und unverbindlich.',
      KNOPF,
      ABSCHLUSS,
    ],
  },
  2: {
    betreff: 'Ein Rechenbeispiel mit echten Zahlen',
    vorschau: '380 Euro Beitrag im Jahr, und wer davon wie viel trägt.',
    absaetze: [
      'ein Beispiel, damit es greifbar wird.',
      'Eine Frau, 30 Jahre, gesetzlich versichert, schließt Ambulant 100 ab. Das sind 31,64 Euro im Monat, rund 380 Euro im Jahr.',
      IKK_BEISPIEL,
      'Bei dir sieht die Rechnung anders aus, weil Alter, Kasse und Aktivitäten anders sind. Genau das rechnen wir im Termin für dich durch.',
      KNOPF,
    ],
  },
  3: {
    betreff: '„Werde ich überhaupt genommen?“',
    vorschau: 'Ja, es gibt Gesundheitsfragen. Eine Ablehnung gibt es nicht.',
    absaetze: [
      'die Frage hören wir am häufigsten. Deshalb ehrlich:',
      'Ja, im Antrag gibt es Gesundheitsfragen. Abgelehnt wirst du im ambulanten Tarif der SDK trotzdem nicht. Vorerkrankungen werden mit einem Zuschlag mitversichert und sind dann voll dabei. Einzelne Leistungen werden dabei nicht ausgeschlossen.',
      'Wie hoch ein Zuschlag bei dir wäre, sehen wir gemeinsam, bevor du irgendetwas unterschreibst.',
      KNOPF,
      ABSCHLUSS,
    ],
  },
  4: {
    betreff: 'Was mit deiner laufenden Behandlung ist',
    vorschau: 'Was schon läuft, bleibt draußen. Alles Neue ist dabei.',
    absaetze: [
      'noch zwei Fragen, die oft kommen.',
      '„Zahlt die Versicherung meine laufende Behandlung?“ Nein. Was vor Versicherungsbeginn schon läuft, bleibt draußen. Jede neue Behandlung danach ist dabei, ohne Wartezeit. Steht bei dir etwas an, lohnt es sich also, den Schutz vorher abzuschließen.',
      '„Binde ich mich lange?“ Das Versicherungsjahr läuft vom 1. Juli bis 30. Juni und verlängert sich automatisch. Kündigen kannst du mit drei Monaten Frist.',
      'Den Rest klären wir in 45 Minuten.',
      KNOPF,
    ],
  },
  5: {
    betreff: 'Kein Druck, nur eine Einladung',
    vorschau: 'Ein Termin, und du weißt, woran du bist.',
    absaetze: [
      'das war die letzte Mail dieser Reihe.',
      'Kurz zusammengefasst: Ein ambulanter Zusatzschutz übernimmt bis zu 100 Prozent für Heilpraktiker und Osteopathie, deine Kasse kann den Beitrag über den Bonus mitbezahlen, und neue Behandlungen sind ab Beginn dabei. Gesundheitsfragen gibt es, eine Ablehnung nicht.',
      'Wenn du magst, rechnen wir das für dich durch. Wenn nicht, ist das auch in Ordnung. Unter [AMBULANT] findest du den Rechner jederzeit wieder.',
      KNOPF,
      ABSCHLUSS,
    ],
  },
});

export const MAIL_NUMMERN = Object.freeze([1, 2, 3, 4, 5]);

const BESTAETIGUNG = Object.freeze({
  betreff: 'Bitte bestätige deine Adresse',
  vorschau: 'Zwei kurze Schritte, dann schicken wir dir deine Auswertung.',
  absaetze: [
    'bitte bestätige kurz, dass diese Adresse dir gehört. Danach schicken wir dir deine Auswertung aus dem Bonus-Check.',
    'Klicke auf den Link und bestätige deine Adresse anschließend auf der Seite mit „Adresse bestätigen“.',
    KNOPF,
    'Der Link gilt 48 Stunden. Hast du nichts angefordert, ignoriere diese Mail einfach. Dann hörst du nichts mehr von uns.',
  ],
});

export const maskiere = (wert) => String(wert ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const euro = (wert) => {
  const zahl = Number(wert);
  if (!Number.isFinite(zahl)) return '';
  return `${new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: Number.isInteger(zahl) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(zahl)} €`;
};

export const terminUrl = (nr) => `${BASIS_URL}/terminvereinbarung?utm_source=mailserie&utm_medium=email&utm_campaign=${SERIE}&utm_content=mail${nr}_termin`;
export const abschlussUrl = (nr) => `${BASIS_URL}/antrag/ambulant?utm_source=mailserie&utm_medium=email&utm_campaign=${SERIE}&utm_content=mail${nr}_abschluss`;
const ambulantUrl = `${BASIS_URL}/ambulant?utm_source=mailserie&utm_medium=email&utm_campaign=${SERIE}&utm_content=mail5_rechner`;

const KOPF = (titel) => `<!doctype html>
<html lang="de" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<title>${maskiere(titel)}</title>
<!--[if mso]><style>table,td,p,a{font-family:Arial,sans-serif !important;}</style><![endif]-->
<style>
  body{margin:0;padding:0;-webkit-text-size-adjust:100%;}
  a{color:#0b6048;}
  a[x-apple-data-detectors]{color:inherit !important;text-decoration:none !important;}
  @media (max-width:620px){
    .aussen{padding:16px 8px !important;}
    .innen{padding:26px 22px 8px !important;}
    .kopf{padding:22px 22px 18px !important;}
    .fuss{padding:0 22px 24px !important;}
    .knopf a{display:block !important;text-align:center !important;}
  }
  @media (prefers-color-scheme: dark){
    .hg{background:#0b1118 !important;}
    .karte{background:#141d27 !important;box-shadow:none !important;}
    .text,.text p,.text td{color:#e4ebf0 !important;}
    .leise{color:#a9b6bf !important;}
    .leise a{color:#a9b6bf !important;}
    .linie{border-color:#26333f !important;}
    .leise a.tel,.text a.link{color:#5ee0b1 !important;}
    .stark{color:#ffffff !important;}
    .kasten{background:#1b2733 !important;border-color:#2b3a47 !important;}
    .kasten td.zahl{color:#5ee0b1 !important;}
  }
  [data-ogsc] .hg{background:#0b1118 !important;}
  [data-ogsc] .karte{background:#141d27 !important;}
  [data-ogsc] .text,[data-ogsc] .text p,[data-ogsc] .text td{color:#e4ebf0 !important;}
  [data-ogsc] .leise,[data-ogsc] .leise a{color:#a9b6bf !important;}
  [data-ogsc] .leise a.tel,[data-ogsc] .text a.link{color:#5ee0b1 !important;}
  [data-ogsc] .stark{color:#ffffff !important;}
  [data-ogsc] .kasten{background:#1b2733 !important;}
  [data-ogsc] .kasten td.zahl{color:#5ee0b1 !important;}
</style></head>
`;

// Knopf: Outlook (Word-Engine) kennt weder Padding am Link noch abgerundete Ecken,
// deshalb dort ein VML-Knopf; alle anderen Programme bekommen den normalen Link-Knopf.
const knopf = (href, beschriftung) => {
  const breite = Math.max(200, Math.round(String(beschriftung).length * 10 + 70));
  return `<table role="presentation" class="knopf" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 24px;">
<tr><td bgcolor="#25c990" style="border-radius:999px;background:#25c990;">
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${maskiere(href)}" style="height:50px;v-text-anchor:middle;width:${breite}px;" arcsize="50%" stroke="f" fillcolor="#25c990"><center style="color:#071726;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${maskiere(beschriftung)}</center></v:roundrect><![endif]-->
<!--[if !mso]><!-- --><a href="${maskiere(href)}" style="display:inline-block;padding:15px 32px;font-family:${FONT};font-size:16px;font-weight:800;line-height:20px;color:#071726;text-decoration:none;border-radius:999px;">${maskiere(beschriftung)}</a><!--<![endif]-->
</td></tr></table>`;
};

const absatz = (text) => {
  const html = maskiere(text).replace('[AMBULANT]',
    `<a href="${maskiere(ambulantUrl)}" class="link" style="color:#0b6048;font-weight:700;">healio.de/ambulant</a>`);
  return `<p style="margin:0 0 16px;">${html}</p>`;
};

const ABSCHLUSS_VOR = 'Du weißt schon, was du willst? Dann kannst du auch ';
const ABSCHLUSS_LINK = 'direkt online abschließen';

const abschlussAbsatz = (url) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${maskiere(ABSCHLUSS_VOR)}<a href="${maskiere(url)}" class="link" style="color:#0b6048;font-weight:700;">${ABSCHLUSS_LINK}</a>.</p>`;

const ergebnisZeile = (label, wert, stark = false) => `<tr>
<td style="padding:6px 0;font-family:${FONT};font-size:15px;line-height:1.4;color:#22313d;">${maskiere(label)}</td>
<td align="right" class="${stark ? 'zahl' : ''}" style="padding:6px 0;font-family:${FONT};font-size:${stark ? '20px' : '15px'};font-weight:800;white-space:nowrap;color:${stark ? '#0b6048' : '#22313d'};">${maskiere(wert)}</td>
</tr>`;

/** Ergebnisblock in Mail 1: nur die drei Beträge aus dem Rechner. */
const ergebnisBlock = (ergebnis, jetzt) => {
  if (!ergebnis) return '';
  return `<table role="presentation" class="kasten" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px;background:#f4faf7;border:1px solid #dcebe4;border-radius:14px;">
<tr><td style="padding:16px 20px;">
<p style="margin:0 0 8px;font-family:${FONT};font-size:13px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#46515e;" class="leise">Dein Ergebnis aus dem Bonus-Check</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
${ergebnisZeile('Möglicher Zuschuss für deinen Beitrag', euro(ergebnis.zuschuss), true)}
${ergebnisZeile('Jahresbeitrag Ambulant 100 im Beispiel', euro(ergebnis.jahresbeitrag))}
${ergebnisZeile('Alternativ als Geldbonus', euro(ergebnis.geldbonus))}
</table>
<p style="margin:10px 0 0;font-family:${FONT};font-size:13px;line-height:1.55;color:#46515e;" class="leise">${ikkText('Gerechnet mit den Bonuswerten der IKK classic ab 2027.', 'Gerechnet mit den Bonuswerten der IKK classic 2027.', jetzt)} Geldbonus und Zuschuss gibt es nur alternativ, der Zuschuss ist auf deine nachgewiesenen Kosten begrenzt.</p>
</td></tr></table>`;
};

const huelle = ({ betreff, vorschau, koerper, fussHinweis, abmeldeUrl }) => `${KOPF(betreff)}<body class="hg" style="margin:0;padding:0;background:#eef4f1;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${maskiere(vorschau)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" class="hg" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#eef4f1;">
<tr><td align="center" class="aussen" style="padding:32px 12px;">
<!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="karte" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#ffffff;border-radius:22px;overflow:hidden;box-shadow:0 10px 30px rgba(7,23,38,0.08);">
<tr><td class="kopf" bgcolor="#071726" style="background:#071726;padding:26px 36px 22px;">
<a href="${BASIS_URL}" style="text-decoration:none;"><img src="${LOGO_URL}" width="132" alt="Healio" style="display:block;border:0;width:132px;height:auto;color:#ffffff;font-family:${FONT};font-size:22px;font-weight:700;"></a>
</td></tr>
<tr><td bgcolor="#25c990" style="height:4px;line-height:4px;font-size:0;background:#25c990;">&nbsp;</td></tr>
<tr><td class="innen text" style="padding:32px 36px 12px;font-family:${FONT};font-size:16px;line-height:1.65;color:#22313d;">
${koerper}
</td></tr>
<tr><td class="fuss" style="padding:0 36px 30px;font-family:${FONT};">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="linie" style="border-top:1px solid #e3ebe7;">
<tr><td class="leise" style="padding-top:18px;font-size:14px;line-height:1.6;color:#46515e;">
<strong class="stark" style="color:#071726;">Fragen?</strong> Einfach auf diese Mail antworten oder anrufen:
<a class="tel" href="tel:+494089755705" style="color:#0b6048;font-weight:700;text-decoration:none;">040 89755705</a>
</td></tr></table>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;">
<tr><td class="leise" style="padding:22px 28px;font-family:${FONT};font-size:12px;line-height:1.7;color:#566872;text-align:center;">
${abmeldeUrl ? `Du willst diese Mails nicht mehr? <a href="${maskiere(abmeldeUrl)}" style="color:#566872;text-decoration:underline;">Hier abmelden.</a><br>\n` : ''}${maskiere(fussHinweis)}<br>
Healio GmbH · Arndtstraße 6 · 22085 Hamburg<br>
<a href="${BASIS_URL}/impressum" style="color:#566872;">Impressum</a> · <a href="${BASIS_URL}/datenschutz" style="color:#566872;">Datenschutz</a> ·
<a href="${BASIS_URL}/erstinformation" style="color:#566872;">Erstinformation</a>
</td></tr></table>
</td></tr></table>
</body></html>
`;

const textFassung = ({ vorname, absaetze, knopfText, knopfUrl, abschlussUrl: abschluss, ergebnis, abmeldeUrl, fussHinweis }) => {
  const zeilen = [`Hallo ${vorname},`, ''];
  for (const teil of absaetze) {
    if (teil === KNOPF) zeilen.push(`${knopfText}: ${knopfUrl}`, '');
    else if (teil === ABSCHLUSS) zeilen.push(`${ABSCHLUSS_VOR}${ABSCHLUSS_LINK}.`, abschluss, '');
    else if (teil === ERGEBNIS) {
      if (ergebnis) {
        zeilen.push(
          'Dein Ergebnis aus dem Bonus-Check:',
          `Möglicher Zuschuss für deinen Beitrag: ${euro(ergebnis.zuschuss)}`,
          `Jahresbeitrag Ambulant 100 im Beispiel: ${euro(ergebnis.jahresbeitrag)}`,
          `Alternativ als Geldbonus: ${euro(ergebnis.geldbonus)}`,
          '',
        );
      }
    } else zeilen.push(teil.replace('[AMBULANT]', 'healio.de/ambulant'), '');
  }
  zeilen.push('Viele Grüße', 'Frank', '', '--', fussHinweis);
  if (abmeldeUrl) zeilen.push(`Abmelden: ${abmeldeUrl}`);
  zeilen.push('Healio GmbH, Arndtstraße 6, 22085 Hamburg', `Impressum: ${BASIS_URL}/impressum`);
  return zeilen.join('\n');
};

const baue = ({ vorlage, vorname, knopfText, knopfUrl, abschlussUrl: abschluss = '', ergebnis, abmeldeUrl, fussHinweis, jetzt }) => {
  const name = String(vorname || '').trim();
  const betreff = vorlage.betreff.replace('[Vorname]', name);
  const teile = [`<p style="margin:0 0 16px;">Hallo ${maskiere(name)},</p>`];
  for (const teil of vorlage.absaetze) {
    if (teil === KNOPF) teile.push(knopf(knopfUrl, knopfText));
    else if (teil === ABSCHLUSS) teile.push(abschlussAbsatz(abschluss));
    else if (teil === ERGEBNIS) teile.push(ergebnisBlock(ergebnis, jetzt));
    else teile.push(absatz(mitIkk(teil, jetzt, ergebnis)));
  }
  teile.push('<p style="margin:0 0 16px;">Viele Grüße<br>Frank</p>');
  return {
    betreff,
    vorschau: vorlage.vorschau,
    html: huelle({ betreff, vorschau: vorlage.vorschau, koerper: teile.filter(Boolean).join('\n'), fussHinweis, abmeldeUrl }),
    text: textFassung({ vorname: name, absaetze: vorlage.absaetze.map((teil) => mitIkk(teil, jetzt, ergebnis)), knopfText, knopfUrl, abschlussUrl: abschluss, ergebnis, abmeldeUrl, fussHinweis }),
  };
};

/** Bestätigungsmail (Double-Opt-in): kurz, ein Knopf, kein Werbeinhalt, kein Abmeldelink nötig. */
export const baueBestaetigungsmail = ({ vorname, bestaetigungsUrl }) => baue({
  vorlage: BESTAETIGUNG,
  vorname,
  knopfText: 'Adresse bestätigen',
  knopfUrl: bestaetigungsUrl,
  fussHinweis: 'Du bekommst diese Mail, weil diese Adresse im Bonus-Check auf healio.de eingetragen wurde.',
});

/** Mails 1 bis 5. Mail 1 trägt den Ergebnisblock, alle tragen den Abmeldelink. */
export const baueSerienmail = (nr, { vorname, abmeldeUrl, ergebnis = null, jetzt = Date.now() }) => {
  const vorlage = MAILS[nr];
  if (!vorlage) throw new Error('unbekannte_mail');
  if (!abmeldeUrl) throw new Error('abmeldelink_fehlt');
  return baue({
    vorlage,
    vorname,
    knopfText: 'Wunschtermin finden',
    knopfUrl: terminUrl(nr),
    abschlussUrl: [1, 3, 5].includes(nr) ? abschlussUrl(nr) : '',
    ergebnis: nr === 1 ? ergebnis : null,
    jetzt,
    abmeldeUrl,
    fussHinweis: 'Du bekommst diese Mail, weil du auf healio.de eine Auswertung angefordert und deine Adresse bestätigt hast.',
  });
};

export const SERIE_BETREFFE = Object.freeze(Object.fromEntries(
  MAIL_NUMMERN.map((nr) => [nr, { betreff: MAILS[nr].betreff, vorschau: MAILS[nr].vorschau }]),
));
