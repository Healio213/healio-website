// Alle sichtbaren Texte der Hilfe im Antrag (02.12.2026). Du-Form, keine Gedankenstriche, keine Zusage zu Annahme,
// Beitrag oder Abbuchung, keine Rufnummer. Nita heißt „Nita, unsere digitale Assistentin“.

export const HILFE_ICON = '/images/friendly-icons/trust-broker-headset.webp';
export const NITA_BILD = '/nita-avatar.jpg';
export const HILFE_TERMIN_LINK = '/terminvereinbarung';
export const HILFE_DATENSCHUTZ_LINK = '/datenschutz#rueckruf';
export const nitaAntragLink = (sparte) => `/antrag/aufnehmen?sparte=${encodeURIComponent(sparte)}`;

export const TEXTE = Object.freeze({
  kopf: { kurz: 'Hilfe', lang: 'Hilfe beim Antrag', aria: 'Hilfe beim Antrag öffnen' },
  kasten: {
    titel: 'Fragen zum Antrag?',
    text: 'Nita, unsere digitale Assistentin, und unser Team helfen dir gern. Deine Eingaben bleiben dabei erhalten.',
    knopf: 'Hilfe öffnen',
  },
  fenster: {
    titel: 'Wie können wir dir helfen?',
    erhalten: 'Deine Eingaben bleiben erhalten. Danach machst du einfach hier weiter.',
    schliessen: 'Hilfe schließen',
    zurueck: 'Weiter ausfüllen',
    neuerTab: '(öffnet in neuem Tab)',
  },
  nita: {
    titel: 'Mit Nita sprechen',
    antragKnopf: 'Antrag mit Nita im Gespräch abschließen',
    antragText: 'Nita ist unsere digitale Assistentin. Sie geht den Antrag im Gespräch mit dir durch. Das dauert etwa fünf bis zehn Minuten.',
    fragenKnopf: 'Nita fragen',
    fragenText: 'Nita, unsere digitale Assistentin, beantwortet deine Fragen im Gespräch, direkt hier im Browser.',
  },
  rueckruf: {
    titel: 'Lieber zurückrufen lassen',
    text: 'Wir rufen dich an und gehen deine Fragen mit dir durch.',
    oeffnen: 'Rückruf anfragen',
    vorname: 'Vorname',
    telefon: 'Telefonnummer',
    einwilligung: 'Ja, die Healio GmbH darf mich zu meiner Anfrage anrufen. Meine Angaben werden nur dafür genutzt.',
    datenschutz: 'Mehr im Datenschutz',
    senden: 'Rückruf anfragen',
    sendet: 'Wird gesendet …',
    fehlerName: 'Bitte gib deinen Vornamen ein.',
    fehlerTelefon: 'Bitte gib eine Telefonnummer ein, unter der wir dich erreichen, zum Beispiel 0171 1234567.',
    fehlerEinwilligung: 'Bitte bestätige, dass wir dich anrufen dürfen.',
    fehlerSenden: 'Deine Anfrage ist gerade nicht bei uns angekommen. Bitte versuche es gleich noch einmal.',
    dankeTitel: 'Danke, deine Anfrage ist bei uns.',
    dankeText: 'Wir melden uns bei dir. Deinen Antrag kannst du hier in Ruhe weiter ausfüllen.',
  },
  termin: {
    titel: 'Persönlich besprechen',
    knopf: 'Termin vereinbaren',
    text: 'Wir gehen den Antrag persönlich mit dir durch, per Video oder Telefon.',
  },
  whatsapp: {
    titel: 'Per WhatsApp schreiben',
    text: 'Nita, unsere digitale Assistentin, antwortet dir dort zuerst.',
  },
  zeile: {
    fehler: 'Hängst du hier fest? Wir helfen dir weiter.',
    ausweg: 'Lieber gemeinsam weitermachen? Wir zeigen dir die Wege.',
    zahlung: 'Fragen zur Zahlung? Frag uns einfach.',
    knopf: 'Hilfe holen',
  },
  sendefehler: {
    text: 'Deine Angaben sind noch da.',
    hilfe: 'Klappt es wieder nicht, helfen wir dir weiter.',
  },
  einladung: {
    titel: 'Kommst du nicht weiter?',
    text: 'Nita, unsere digitale Assistentin, und unser Team helfen dir gern.',
    knopf: 'Hilfe holen',
    schliessen: 'Einladung schließen',
  },
  verlassen: {
    titel: 'Dein Antrag ist noch nicht abgeschickt',
    text: 'Deine Eingaben stehen nur hier auf der Seite. Wenn du sie verlässt, fängst du später neu an.',
    weiter: 'Weiter ausfüllen',
    hilfe: 'Hilfe holen',
    gehen: 'Seite trotzdem verlassen',
  },
});

// Namen der Sparten für die Rückruf-Mail an das Healio-Team.
export const SPARTEN_NAMEN = Object.freeze({ ambulant: 'Ambulant', zahn: 'Zahn', stationaer: 'Stationär' });
