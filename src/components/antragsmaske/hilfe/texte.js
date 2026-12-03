// Alle sichtbaren Texte der Hilfe im Antrag (02.12.2026, zweite Fassung nach der Prüfung). Du-Form, keine
// Gedankenstriche, keine Zusage zu Annahme, Beitrag, Abbuchung oder Erreichbarkeit, keine Rufnummer.
// Nita heißt „Nita, unsere digitale Assistentin“. Ist kein Nita-Weg eingeschaltet, nennt keine Stelle Nita.

export const HILFE_ICON = '/images/friendly-icons/trust-broker-headset.webp';
export const NITA_BILD = '/nita-avatar.jpg';
export const HILFE_TERMIN_LINK = '/terminvereinbarung';
export const HILFE_DATENSCHUTZ_LINK = '/datenschutz#rueckruf';
export const nitaAntragLink = (sparte) => `/antrag/aufnehmen?sparte=${encodeURIComponent(sparte)}`;

export const TEXTE = Object.freeze({
  kopf: { kurz: 'Hilfe', lang: 'Hilfe beim Antrag', aria: 'Hilfe beim Antrag holen' },
  ladefehler: 'Die Hilfe lädt gerade nicht. Deine Eingaben bleiben stehen. Bitte versuche es gleich noch einmal.',
  // Karte im ersten Schritt (Handy) und Kasten am Rechner: gleiche Überschrift.
  start: {
    titel: 'Lieber reden statt tippen?',
    titelFragen: 'Fragen zum Antrag?',
    nitaAntrag: 'Nita, unsere digitale Assistentin, nimmt den Antrag im Gespräch mit dir auf.',
    nitaFragen: 'Nita, unsere digitale Assistentin, beantwortet deine Fragen zum Antrag.',
    schliessen: 'Hinweis schließen',
  },
  kasten: {
    aria: 'Hilfe beim Antrag',
    titel: {
      start: 'Lieber reden statt tippen?', fehler: 'Fragen zu einer Angabe?', zahlung: 'Fragen zur Zahlung?', ausweg: 'Noch Fragen dazu?', sonst: 'Fragen zum Antrag?',
    },
    team: 'Unser Team hilft dir gern. Deine Eingaben bleiben dabei stehen.',
    andereWege: 'Andere Wege',
  },
  knopf: {
    hilfe: 'Hilfe holen',
    mitNita: 'Mit Nita sprechen',
    nitaFragen: 'Nita fragen',
    nurFrage: 'Nur eine Frage? Nita fragen',
    nitaAntrag: 'Antrag mit Nita aufnehmen',
  },
  fenster: {
    titel: 'Wie können wir dir helfen?',
    erhalten: 'Deine Eingaben bleiben hier stehen, solange die Seite offen ist.',
    // Mit „Der Antrag merkt sich Eingaben“ (ANTRAG_MERKEN_FREIGABE).
    erhaltenMerken: 'Deine Eingaben bleiben in diesem Tab erhalten, auch wenn du die Seite neu lädst.',
    schliessen: 'Hilfe schließen',
    zurueck: 'Weiter ausfüllen',
  },
  nita: {
    titel: 'Mit Nita sprechen',
    antragText: 'Nita, unsere digitale Assistentin, geht den Antrag im Gespräch mit dir durch und fragt dafür alles noch einmal ab. Das dauert etwa fünf bis zehn Minuten. Das Gespräch öffnet sich in einem neuen Tab.',
    fragenText: 'Nita, unsere digitale Assistentin, beantwortet deine Fragen. Du sprichst mit ihr direkt hier im Browser, dein Antrag bleibt offen. Deine Eingaben sieht sie nicht.',
    fragenTextZweit: 'Oder stell ihr einfach deine Fragen. Du sprichst mit ihr direkt hier im Browser, dein Antrag bleibt offen. Deine Eingaben sieht sie nicht.',
  },
  team: {
    titel: 'Mit unserem Team sprechen',
    text: 'Wir gehen den Antrag persönlich mit dir durch, per Video oder Telefon.',
    termin: 'Termin vereinbaren',
  },
  rueckruf: {
    titel: 'Rückruf von uns',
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
    fehlerSenden: 'Deine Anfrage ist gerade nicht bei uns angekommen. In ein paar Sekunden kannst du es noch einmal versuchen.',
    fehlerZeit: 'Das Senden dauert gerade länger. Vielleicht ist deine Anfrage schon bei uns. Warte bitte einen Moment, bevor du es noch einmal versuchst.',
    dankeTitel: 'Danke, deine Anfrage ist bei uns.',
    dankeText: 'Wir melden uns bei dir. Deine Eingaben sehen wir nicht. Lass die Seite gern offen, dann gehen wir sie zusammen durch.',
  },
  whatsapp: {
    titel: 'Per WhatsApp schreiben',
    text: 'Nita, unsere digitale Assistentin, antwortet dir dort zuerst.',
  },
  zeile: {
    fehler: 'Fragen zu einer Angabe? Wir helfen dir gern.',
    zahlung: 'Fragen zur Zahlung? Wir helfen dir gern.',
  },
  sendefehler: { text: 'Deine Angaben bleiben hier stehen. Wir helfen dir gern weiter.' },
  einladung: {
    titelNita: 'Soll Nita dir kurz helfen?',
    titelTeam: 'Kommst du nicht weiter?',
    schliessen: 'Einladung schließen',
    zeileSchliessen: 'Hinweis schließen',
  },
  verlassen: {
    titel: 'Dein Antrag ist noch nicht abgeschickt',
    text: 'Deine Eingaben werden nicht gespeichert. Verlässt du die Seite, fängst du später von vorn an.',
    // Mit Merken (dritte Runde Nr. 5): Wer die Antragsseiten verlässt, dessen gemerkter Stand wird gelöscht.
    textMerken: 'Verlässt du den Antrag, fängst du später von vorn an.',
    schliessen: 'Fenster schließen und weiter ausfüllen',
    weiter: 'Weiter ausfüllen',
    hilfe: 'Hilfe holen',
    gehen: 'Seite trotzdem verlassen',
  },
  // Sprachfenster von Nita auf den Antragsseiten (helle Fassung). Der Datenschutzwortlaut kommt unverändert aus
  // NitaConsentWidget.jsx (COPY.de.text und COPY.de.consentText).
  sprache: { titel: 'Nita, unsere digitale Assistentin', starten: 'Gespräch starten', schliessen: 'Fenster mit Nita schließen' },
});

// Namen der Sparten für die Rückruf-Mail an das Healio-Team.
export const SPARTEN_NAMEN = Object.freeze({ ambulant: 'Ambulant', zahn: 'Zahn', stationaer: 'Stationär' });
