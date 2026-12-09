/**
 * Unabhängige Soll-Liste für die Tracking-Verträge, Freigabe 08.10.2026.
 * 54 explizite Kopfhinweise (seit 14.10.2026 mit krankenzusatzversicherung-ohne-gesundheitsfragen-2026) plus acht Seiten mit konkreten Seh-/KFO-Indikationen.
 * Die Laufzeitmodule importieren diese Testdaten nicht. Bestehende Sperren bleiben.
 */

export const NEW_SENSITIVE_RATGEBER_PATHS = Object.freeze([
  '/ratgeber/abnehmen-krankenkasse',
  '/ratgeber/akupunktur-krankenkasse',
  '/ratgeber/aok-babybonus',
  '/ratgeber/aok-brille',
  '/ratgeber/aok-heilpraktiker',
  '/ratgeber/aok-krankenhauszusatzversicherung',
  '/ratgeber/aok-osteopathie',
  '/ratgeber/aok-reiseimpfung',
  '/ratgeber/aok-zuzahlungsbefreiung',
  '/ratgeber/augenlasern-kosten',
  '/ratgeber/barmer-osteopathie',
  '/ratgeber/barmer-zahnreinigung',
  '/ratgeber/barmer-zuzahlungsbefreiung',
  '/ratgeber/begleitperson-krankenhaus',
  '/ratgeber/bkk-firmus-bonusprogramm-2026',
  '/ratgeber/brille-verloren-versicherung',
  '/ratgeber/brillenkosten',
  '/ratgeber/brillenversicherung-kinder',
  '/ratgeber/check-up-35',
  '/ratgeber/dak-zuzahlungsbefreiung',
  '/ratgeber/familienversicherung-krankenkasse',
  '/ratgeber/geburtsvorbereitungskurs',
  '/ratgeber/geburtsvorbereitungskurs-partner',
  '/ratgeber/ikk-zuzahlungsbefreiung',
  '/ratgeber/implantat-oder-bruecke',
  '/ratgeber/kontaktlinsen-krankenkasse',
  '/ratgeber/krankenhauszusatzversicherung-kinder',
  '/ratgeber/krankenhauszusatzversicherung-kosten',
  '/ratgeber/krankenhauszusatzversicherung-ohne-wartezeit',
  '/ratgeber/krankenhauszusatzversicherung-senioren',
  '/ratgeber/krankenhauszusatzversicherung-vorerkrankung',
  '/ratgeber/krankenzusatzversicherung-ohne-gesundheitsfragen-2026',
  '/ratgeber/mobil-krankenkasse-osteopathie',
  '/ratgeber/naturheilkunde',
  '/ratgeber/osteopathie-krankenkasse',
  '/ratgeber/physiotherapie-kosten',
  '/ratgeber/professionelle-zahnreinigung-sinnvoll',
  '/ratgeber/schwangerschaft-krankenkasse-melden',
  '/ratgeber/tcm-krankenkasse',
  '/ratgeber/homoeopathie-krankenkasse-2027',
  '/ratgeber/tk-brille',
  '/ratgeber/tk-hautkrebsscreening',
  '/ratgeber/tk-heilpraktiker',
  '/ratgeber/tk-krankenhauszusatzversicherung',
  '/ratgeber/tk-schwangerschaft',
  '/ratgeber/tk-zuzahlungsbefreiung',
  '/ratgeber/unsichtbare-zahnspange-kosten',
  '/ratgeber/vollnarkose-zahnarzt-kosten',
  '/ratgeber/vorsorgeuntersuchungen-kinder',
  '/ratgeber/weisheitszaehne-ziehen-kosten',
  '/ratgeber/zahnkrone-rausgefallen',
  '/ratgeber/zahnreinigung-wie-oft',
  '/ratgeber/zahnspange-erwachsene',
  '/ratgeber/zahnspange-kosten',
  '/ratgeber/zahnzusatzversicherung-familie',
  '/ratgeber/zahnzusatzversicherung-kieferorthopaedie',
  '/ratgeber/zahnzusatzversicherung-kinder',
  '/ratgeber/zusatzversicherung-osteopathie',
  '/ratgeber/zuzahlung-medikamente',
  '/ratgeber/krankenkasse-2027-aenderungen',
  '/ratgeber/zuzahlungsbefreiung',
  '/ratgeber/zuzahlungsbefreiung-chronisch-krank',
  '/ratgeber/zuzahlungsbefreiung-rentner',
  '/ratgeber/zuzahlungsbefreiung-schwerbehinderung',
]);

export const EXPECTED_GOOGLE_META_EXCLUDED_PATHS = Object.freeze([
  // Bestätigung und Abmeldung /check/bonus (09.12.2026): Schlüssel in der Adresse.
  '/check/bonus/bestaetigt',
  '/check/bonus/abmelden',
  // Zahn-Anlassseite (10.11.2026): strenger als /zahn, auch ohne Meta und Google Ads, weil schon der Besuch eine anstehende Behandlung verrät.
  '/zahn/behandlung-steht-an',
  // Prüfseite des Antrags mit Gesundheitsfragen und IBAN (09.11.2026): nie messen.
  '/antrag/pruefen',
  // Antragsgespräch mit Nita (10.11.2026): Personen- und Gesundheitsangaben im Gespräch, nie messen.
  '/antrag/aufnehmen',
  // Eigene Antragsmaske (12.11.2026): Gesundheitsangaben und IBAN, nie messen.
  '/antrag/ambulant',
  '/antrag/zahn',
  '/antrag/stationaer',
  '/antrag/zahn-ukv',
  '/schwangerschaft',
  // Schwangerschafts-Anlassseite (11.11.2026): gleiche Stille wie /schwangerschaft.
  '/schwangerschaft/baby-geplant',
  // Ambulant-Anlassseite Osteopathie (13.11.2026): gleiche Stille wie die Osteopathie-Ratgeber.
  '/ambulant/osteopathie',
  // Meta-Zielseite fuer Schwangere (19.10.2026): gleiche Stille wie /schwangerschaft.
  '/check/schwangerschaft',
  '/check/schwangerschaft/danke',
  '/ratgeber/schwanger-zusatzversicherung',
  '/ratgeber/schwangerschaft-worauf-achten',
  '/ratgeber/schwangerschaft-was-steht-mir-zu',
  '/ratgeber/hebamme-kosten-krankenkasse',
  '/blog/kassenbonus-schwangerschaft-vorsorge',
  '/ratgeber/babybonus-krankenkasse',
  '/ratgeber/baby-geplant-zusatzversicherung',
  '/ratgeber/familienzimmer-krankenhaus',
  '/ratgeber/neugeborenes-versichern',
  '/ratgeber/hebamme-rufbereitschaft',
  '/ratgeber/vorsorgeuntersuchung',
  '/ratgeber/hautkrebsscreening',
  '/ratgeber/vorsorgeuntersuchung-frauen',
  '/ratgeber/vorsorgeuntersuchung-maenner',
  ...NEW_SENSITIVE_RATGEBER_PATHS,
]);

export const EXPECTED_ANALYTICS_EXCLUDED_PATHS = Object.freeze([
  '/check/bonus/bestaetigt',
  '/check/bonus/abmelden',
  // Prüfseite des Antrags mit Gesundheitsfragen und IBAN (09.11.2026): nie messen.
  '/antrag/pruefen',
  // Antragsgespräch mit Nita (10.11.2026): Personen- und Gesundheitsangaben im Gespräch, nie messen.
  '/antrag/aufnehmen',
  // Eigene Antragsmaske (12.11.2026): Gesundheitsangaben und IBAN, nie messen.
  '/antrag/ambulant',
  '/antrag/zahn',
  '/antrag/stationaer',
  '/antrag/zahn-ukv',
  '/zahn',
  '/en/dental',
  // Zahn-Anlassseite (10.11.2026): schon der Besuch verrät eine anstehende Behandlung (Art. 9 DSGVO), gleiche Stille wie /zahn.
  '/zahn/behandlung-steht-an',
  '/schwangerschaft',
  // Schwangerschafts-Anlassseite (11.11.2026): gleiche Stille wie /schwangerschaft.
  '/schwangerschaft/baby-geplant',
  // Ambulant-Anlassseite Osteopathie (13.11.2026): gleiche Stille wie die Osteopathie-Ratgeber.
  '/ambulant/osteopathie',
  // Meta-Zielseite fuer Schwangere (19.10.2026): gleiche Stille wie /schwangerschaft.
  '/check/schwangerschaft',
  '/check/schwangerschaft/danke',
  '/ratgeber/vorsorgeuntersuchung',
  '/ratgeber/hautkrebsscreening',
  '/ratgeber/vorsorgeuntersuchung-frauen',
  '/ratgeber/vorsorgeuntersuchung-maenner',
  ...NEW_SENSITIVE_RATGEBER_PATHS,
]);
