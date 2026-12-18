/**
 * Blogartikel ab dem IKK-Bonusjahr 2027.
 *
 * Die Blogtexte kommen aus Supabase (blog_articles) über app.healio.de und
 * werden hier nicht verändert. applyBlogIkkBonus2027 ersetzt beim Anzeigen die
 * IKK-Bonussätze durch die Fassung nach dem 81. Satzungsnachtrag (ab 2027
 * Zuschuss höchstens 500 EUR im Jahr). Seit Franks Entscheidung 18.12.2026
 * gilt das sofort, ohne Datumsschalter. Die Suchtexte (alte Werte) bleiben
 * hier nur, bis die Sätze im CMS selbst ersetzt sind (Liste:
 * Healio/Marketing/Ratgeber-Analyse-2026-12-17/IKK-2027-CMS-ERSATZTEXTE.md).
 *
 * Die Paare greifen auf den Text NACH den redaktionellen Korrekturen aus
 * blogEditorialFixes.js. ALLE_ARTIKEL gilt für jeden Artikel, die übrigen
 * Schlüssel sind Slugs. Prüfung: scripts/check-ikk-bonus-2027-contract.mjs.
 * Wortlaut nach Variante A aus Healio/IKK-BONUS-UMSTELLUNG-2027.md.
 */

export const ALLE_ARTIKEL = '*';

// Zahlen ab 2027 (81. Satzungsnachtrag): Zuschuss höchstens 500 EUR im Jahr,
// im Regelfall 400 bis 500 EUR. Die vollständige Mutterschaftsvorsorge zählt
// pauschal mit 100 EUR Geldbonus (300 EUR Zuschuss).
const ZUSCHUSS_AP1 = 'Der Zuschuss fließt in deine Zusatzversicherung und wird höchstens bis zur Höhe deines nachgewiesenen Jahresbeitrags ausgezahlt. Beim ambulanten Tarif SDK Ambulant 100 (AP1) beträgt der Jahresbeitrag aktuell bis zum Alter von 40 Jahren höchstens 470,28 EUR, zwischen 41 und 50 Jahren 529,56 EUR. Wenn genug Maßnahmen zusammenkommen, reichen 500 EUR Zuschuss für den kompletten Jahresbeitrag bis 40 Jahre und decken zwischen 41 und 50 Jahren rund 94 Prozent.';

export const BLOG_IKK_BONUS_2027 = {
  [ALLE_ARTIKEL]: [
    // Healio-Konzept für Hebammen, TCM und Heilpraktiker: wortgleicher Satz im Fließtext.
    // Healio-Konzept für Hebammen und TCM: Aufzählungspunkt zum Bonusprogramm.
    ['Satzungs-Höchstwert: rechnerisch bis zu 810 Euro im Jahr (in der Schwangerschaft bis zu 1.155 Euro), das ist ein theoretischer Höchstwert für alle Möglichkeiten der Satzung.', 'Ab 2027 sind laut Satzung bis zu 500 Euro Zuschuss im Jahr für Aktivitäten und Vorsorgemaßnahmen drin, in der Regel 400 bis 500 Euro.'],
    // Healio-Konzept für Hebammen, TCM und Osteopathen: Klammer in der GEO-Zusammenfassung.
    ['(Satzungs-Höchstwert theoretisch bis zu 810 Euro pro Jahr, in der Schwangerschaft bis zu 1.155 Euro, individuell erreichbarer Bonus nach Aktivitäten und Kosten)', '(ab 2027 laut Satzung bis zu 500 Euro Zuschuss im Jahr, individuell erreichbarer Bonus nach Aktivitäten und Kosten)'],
    // Kassenbonus erklärt und IKK-Bonus Schritt für Schritt: Schlusssatz zur Schwangerschaft.
    ['Wer schwanger ist, kann deshalb laut Satzung bis zu 1.155 EUR im Jahr erreichen, ohne Schwangerschaft sind es bis zu 810 EUR.', 'Wer schwanger ist, erreicht ab 2027 schon mit wenigen weiteren Maßnahmen den Satzungshöchstbetrag von 500 EUR Zuschuss im Jahr.'],
    // Kassenbonus erklärt und Digitale Erstattung: Satzpaar zur Einordnung.
    ['Das sind theoretische Höchstwerte für alle Möglichkeiten der Satzung. Die individuelle Höhe hängt', 'Die individuelle Höhe hängt'],
    // Kassenbonus erklärt und IKK-Bonus Schritt für Schritt: Beitrag und Schutz.
    ['Ausgezahlt wird der Zuschuss dabei höchstens bis zur Höhe deines nachgewiesenen Jahresbeitrags.', ZUSCHUSS_AP1],
  ],

  'kassenbonus-schwangerschaft-vorsorge': [
    ['Kassenbonus in der Schwangerschaft: Warum Mutterschaftsvorsorge doppelt zählt', 'Kassenbonus in der Schwangerschaft: Was die Mutterschaftsvorsorge bringt'],
    ['Warum Schwangere mehr Kassenbonus bekommen, welche IKK-Positionen zählen und', 'Warum die Mutterschaftsvorsorge beim Kassenbonus zählt, welche IKK-Positionen dazugehören und'],
    ['Jede Mutterschaftsvorsorge zählt bei der IKK classic einzeln als Bonusposition.', 'Ab 2027 zählt die vollständige Mutterschaftsvorsorge bei der IKK classic pauschal als Bonusposition.'],
    ['Jede Mutterschaftsvorsorge zählt bei der IKK classic einzeln als eigene bonusfähige Vorsorgeuntersuchung. Deshalb sammelst du in diesen Monaten mehr Bonuspositionen als in fast jeder anderen Lebensphase.', 'Ab 2027 zählt die vollständige Mutterschaftsvorsorge bei der IKK classic pauschal mit 100 EUR Geldbonus, als Zuschuss sind das 300 EUR. Damit ist die Schwangerschaft für deinen Kassenbonus eine besonders starke Lebensphase.'],
    ['Nur wenige Positionen im gesamten Programm zählen mehrfach im selben Jahr. Die Mutterschaftsvorsorge ist eine davon. Ohne Schwangerschaft fehlt dir diese Möglichkeit komplett.', 'Nur wenige Positionen im gesamten Programm sind so hoch bewertet wie die vollständige Mutterschaftsvorsorge. Ohne Schwangerschaft fehlt dir diese Möglichkeit komplett.'],
    ['Mutterschaftsvorsorge (Nr. 09): jede gesetzliche Untersuchung einzeln, 10 EUR Geldbonus oder 30 EUR Zuschusswert, Nachweis über den Mutterpass', 'Mutterschaftsvorsorge: die vollständige Vorsorge pauschal, 100 EUR Geldbonus oder 300 EUR Zuschusswert, Nachweis über den Mutterpass'],
    ['Rückbildungsgymnastik nach der Schwangerschaft (Nr. 44): 25 EUR Geldbonus', 'Rückbildungsgymnastik nach der Schwangerschaft: 25 EUR Geldbonus'],
    ['Rechnerisch bis zu 1.155 EUR im Jahr sind in der Schwangerschaft laut Satzung der IKK classic möglich, wenn wirklich jede Position im selben Jahr zusammenkommt. Das ist ein theoretischer Höchstwert, keine Erwartung für den Regelfall.', 'Die erste Zahl ist die Obergrenze: Ab 2027 werden laut Satzung der IKK classic höchstens 500 EUR Zuschuss im Jahr ausgezahlt, auch in der Schwangerschaft. Die vollständige Mutterschaftsvorsorge allein bringt 300 EUR Zuschuss, mit wenigen weiteren Maßnahmen ist dieser Höchstbetrag erreicht.'],
    ['Zum Vergleich: Ohne Schwangerschaftsvorsorgen liegt das Vollausschöpfungs-Beispiel bei 810 EUR. Der Unterschied entsteht allein durch die mehrfach zählbaren Mutterschaftsvorsorgen.', 'Die Mutterschaftsvorsorge zählt dabei als ein eigener Posten.'],
    ['Wichtig dabei: Der Zuschuss ist immer auf deine tatsächlich gezahlten Kosten gedeckelt.', 'Wichtig dabei: Der Zuschuss ist immer auf deine tatsächlich gezahlten Kosten und laut Satzung auf höchstens 500 EUR im Jahr gedeckelt.'],
    ['Ein Beispiel zeigt die Deckelung deutlich: Rechnerisch 405 EUR Zuschuss bei einem Jahresbeitrag von 240 EUR ergeben trotzdem nur 240 EUR, nie mehr.', 'Ein Beispiel zeigt die Deckelung deutlich: Die vollständige Mutterschaftsvorsorge (300 EUR), die Rückbildungsgymnastik (75 EUR) und die Zahnvorsorge (30 EUR) ergeben rechnerisch 405 EUR Zuschuss. Bei einem Jahresbeitrag von 240 EUR werden trotzdem nur 240 EUR ausgezahlt, nie mehr.'],
    ['Jede Untersuchung einzeln eintragen. Für die Mutterschaftsvorsorge gibt es ein eigenes Antragsfeld je Termin, eine Sammelzeile reicht nicht.', 'Die Mutterschaftsvorsorge als eine eigene Position eintragen. Die Pauschale gilt für die vollständige Vorsorge.'],
    ['für 2026 also bis zum 31.03.2027.', 'für 2027 also bis zum 31.03.2028.'],
    ['Bei der IKK classic ja, weil jede Mutterschaftsvorsorge einzeln als eigene Position zählt.', 'Bei der IKK classic ja, weil ab 2027 die vollständige Mutterschaftsvorsorge pauschal mit 100 EUR Geldbonus zählt, als Zuschuss sind das 300 EUR.'],
    ['Zählt jede Vorsorge einzeln?', 'Wird jede Vorsorge einzeln bewertet?'],
    ['Ja, bei der IKK classic bekommt jede gesetzliche Mutterschaftsvorsorge ein eigenes Antragsfeld.', 'Nein, bei der IKK classic zählt ab 2027 die vollständige Mutterschaftsvorsorge pauschal als eine Position.'],
    ['Im IKK-Bonusjahr 2026 zählt jede anerkannte gesetzliche Mutterschaftsvorsorge einzeln;', 'Im IKK-Bonusjahr 2027 zählt die vollständige Mutterschaftsvorsorge pauschal mit 100 EUR Geldbonus oder 300 EUR Zuschuss, laut Satzung zahlt die IKK classic höchstens 500 EUR Zuschuss im Jahr;'],
  ],

  'zahnersatz-beitrag-vom-bonus': [
    ['beim IKK-classic-Bonusprogramm laut Satzung bis zu 810 EUR im Jahr (in der Schwangerschaft bis zu 1.155 EUR), individuell abhängig', 'beim IKK-classic-Bonusprogramm ab 2027 laut Satzung bis zu 500 EUR Zuschuss im Jahr, individuell abhängig'],
    ['Zwei Werte helfen bei der Einordnung: Das rechnerische Satzungsmaximum liegt bei der IKK classic bei bis zu 810 EUR im Jahr (in der Schwangerschaft bis zu 1.155 EUR), das ist ein theoretischer Höchstwert für alle Möglichkeiten der Satzung.', 'Zur Einordnung: Ab 2027 zahlt die IKK classic laut Satzung den Zuschuss höchstens bis zu 500 EUR im Jahr aus, auch in der Schwangerschaft.'],
  ],

  'kassenbonus-was-ist-drin': [
    ['IKK-Beispiel laut Satzung bis zu 810 EUR und', 'IKK-Beispiel laut Satzung ab 2027 bis zu 500 EUR Zuschuss im Jahr und'],
    ['Bei der IKK classic liegt das rechnerische Satzungsmaximum bei bis zu 810 EUR im Jahr, in der Schwangerschaft bei bis zu 1.155 EUR, die individuelle Höhe', 'Bei der IKK classic zahlt die Kasse den Zuschuss ab 2027 laut Satzung höchstens bis zu 500 EUR im Jahr aus, die individuelle Höhe'],
    ['Die erste Zahl ist ein rechnerisches Maximum: In einem Beispiel mit besonders vielen anerkannten Maßnahmen im selben Bonusjahr, etwa bei aktiver Teilnahme plus zwölf anerkannten Mutterschaftsvorsorgen während einer Schwangerschaft, sind bei der IKK classic rechnerisch bis zu 1.155 EUR im Jahr möglich. Ohne Schwangerschaft liegt das Satzungsmaximum bei bis zu 810 EUR. Beides sind keine typischen Werte, sondern Modellrechnungen für besondere Fälle.', 'Die erste Zahl ist die Obergrenze: Ab 2027 zahlt die IKK classic laut Satzung den Zuschuss höchstens bis zu 500 EUR je Person und Kalenderjahr aus, auch in der Schwangerschaft, und nur bis zur Höhe der nachgewiesenen Kosten.'],
    ['<li>Zahnvorsorge: 15 EUR</li>', '<li>Zahnvorsorge: 30 EUR</li>'],
    ['<li>zwei Schutzimpfungen: 30 EUR</li>', '<li>zwei Schutzimpfungen: 60 EUR</li>'],
    ['<li>Sportabzeichen: 75 EUR</li>', '<li>Sportabzeichen (mit regelmäßiger qualitätsgesicherter Vorbereitung): 75 EUR</li>'],
    ['Das ergibt in diesem Beispiel rund 550 EUR im Jahr.', 'Das ergibt in diesem Beispiel 600 EUR Zuschuss. Ausgezahlt werden laut Satzung höchstens 500 EUR im Jahr, das Beispiel erreicht den Höchstbetrag also.'],
    ['Ein Detail kennen wenige: Bei der IKK classic zählt jede einzelne Mutterschaftsvorsorge als eigene bonusfähige Vorsorgeuntersuchung, nachgewiesen über den Mutterpass.', 'Ein Detail kennen wenige: Bei der IKK classic zählt ab 2027 die vollständige Mutterschaftsvorsorge pauschal mit 100 EUR Geldbonus, als Zuschuss sind das 300 EUR, nachgewiesen über den Mutterpass.'],
    ['Bei der IKK classic entscheidest du, wofür der Bonus eingesetzt wird. Drei Wege sind möglich.', 'Bei der IKK classic entscheidest du, wofür der Bonus eingesetzt wird. Zwei Wege sind möglich.'],
    ['weil ein Jahresbeitrag in der Regel die höchsten nachweisbaren Kosten aller drei Wege darstellt.', 'weil ein Jahresbeitrag in der Regel die höchsten nachweisbaren Kosten aller drei Wege darstellt, laut Satzung aber höchstens 500 EUR im Jahr.'],
    ['Sie werden nicht addiert, und der Zuschuss ist immer auf deine nachgewiesenen, zuschussfähigen Kosten begrenzt.', 'Sie werden nicht addiert, und der Zuschuss ist immer auf deine nachgewiesenen, zuschussfähigen Kosten und laut Satzung auf höchstens 500 EUR im Jahr begrenzt.'],
    ['Das rechnerische Satzungsmaximum liegt bei der IKK classic bei bis zu 810 EUR im Jahr, in der Schwangerschaft bei bis zu 1.155 EUR.', 'Ab 2027 zahlt die IKK classic laut Satzung den Zuschuss höchstens bis zu 500 EUR im Jahr aus, auch in der Schwangerschaft.'],
  ],

  'ikk-classic-bonus-schritt-fuer-schritt': [
    ['Rechnerisch sind im Satzungsmaximum bis zu 810 EUR im Jahr möglich, in der Schwangerschaft bis zu 1.155 EUR, die individuelle Höhe', 'Ab 2027 sind laut Satzung bis zu 500 EUR Zuschuss im Jahr für Aktivitäten und Vorsorgemaßnahmen drin, die individuelle Höhe'],
    ['Für das Bonusjahr 2026 läuft diese Frist konkret bis zum 31. März 2027.', 'Für das Bonusjahr 2027 läuft diese Frist konkret bis zum 31. März 2028.'],
    ['Für das Bonusjahr 2026 ist das im Satzungsprofil so hinterlegt.', 'Für das Bonusjahr 2027 ist das im Satzungsprofil so hinterlegt.'],
    ['Das rechnerische Satzungsmaximum liegt bei bis zu 810 EUR im Jahr, in der Schwangerschaft bei bis zu 1.155 EUR. Das sind theoretische Höchstwerte, erreichbar nur mit besonders vielen anerkannten Maßnahmen im selben Jahr.', 'Ab 2027 zahlt die IKK classic laut Satzung den Zuschuss höchstens bis zu 500 EUR im Jahr aus, auch in der Schwangerschaft.'],
    ['Sportabzeichen sowie normalem BMI und Blutdruck kommt beispielsweise auf rund 550 EUR und liegt damit mitten in dieser Spanne.', 'Sportabzeichen (mit regelmäßiger qualitätsgesicherter Vorbereitung) sowie normalem BMI und Blutdruck kommt beispielsweise rechnerisch auf 600 EUR Zuschuss und erreicht damit den Höchstbetrag von 500 EUR.'],
    ['Ein Detail kennen wenige: Jede einzelne Mutterschaftsvorsorge zählt bei der IKK classic als eigene bonusfähige Vorsorgeuntersuchung, nachgewiesen über den Mutterpass.', 'Ein Detail kennen wenige: Ab 2027 zählt die vollständige Mutterschaftsvorsorge bei der IKK classic pauschal mit 100 EUR Geldbonus, als Zuschuss sind das 300 EUR, nachgewiesen über den Mutterpass.'],
    ['der Zuschuss ist immer auf deine nachgewiesenen, zuschussfähigen Kosten begrenzt.', 'der Zuschuss ist immer auf deine nachgewiesenen, zuschussfähigen Kosten und laut Satzung auf höchstens 500 EUR im Jahr begrenzt.'],
  ],

  'healio-konzept-fuer-hebammen': [
    ['füllen das Bonuskonto, das den Versicherungsbeitrag bis zu 100 Prozent refinanzieren kann.</li>', 'füllen das Bonuskonto, das den Versicherungsbeitrag bis zu 100 Prozent refinanzieren kann. Ab 2027 bringt bei einer Schwangerschaft die vollständige Mutterschaftsvorsorge allein 300 Euro Zuschuss, mit wenigen weiteren Maßnahmen ist der Höchstbetrag von 500 Euro erreicht.</li>'],
  ],

  'healio-konzept-fuer-osteopathen': [
    ['(Satzungs-Höchstwert rechnerisch bis zu 810 Euro im Jahr, in der Schwangerschaft bis zu 1.155 Euro, individuell abhängig', '(ab 2027 laut Satzung bis zu 500 Euro Zuschuss im Jahr, individuell abhängig'],
  ],

  'healio-konzept-fuer-heilpraktiker': [
    ['Laut Satzung sind bis zu 810 Euro im Jahr möglich, in der Schwangerschaft bis zu 1.155 Euro.', 'Ab 2027 sind laut Satzung bis zu 500 Euro Zuschuss im Jahr für Aktivitäten und Vorsorgemaßnahmen drin, in der Regel 400 bis 500 Euro.'],
    ['(laut Satzung bis zu 810 Euro pro Jahr, in der Schwangerschaft bis zu 1.155 Euro, individuell erreichbarer', '(ab 2027 laut Satzung bis zu 500 Euro Zuschuss im Jahr, individuell erreichbarer'],
  ],

  'krankenhauszusatzversicherung-sportverein-best-ager': [
    ['kann im IKK-Bonusjahr 2026 einen Zuschuss ermöglichen', 'kann im IKK-Bonusjahr 2027 einen Zuschuss ermöglichen'],
    ['Deutsches Sportabzeichen, Leistungsabzeichen, BMI im Normalbereich', 'Deutsches Sportabzeichen (mit regelmäßiger qualitätsgesicherter Vorbereitung), Leistungsabzeichen, BMI im Normalbereich'],
    ['Zusammen mit Vorsorgeuntersuchungen und Impfungen sind laut Satzung der IKK classic bis zu 810 Euro im Jahr möglich.', 'Zusammen mit Vorsorgeuntersuchungen und Impfungen sind ab 2027 laut Satzung der IKK classic bis zu 500 Euro Zuschuss im Jahr möglich.'],
    ['Mit Vorsorge und Impfungen sind laut Satzung bis zu 810 Euro pro Jahr möglich,', 'Mit Vorsorge und Impfungen sind ab 2027 laut Satzung bis zu 500 Euro Zuschuss pro Jahr möglich,'],
  ],

  'heilpraktiker-patienten-finanzierung-gesundheitsbudget': [
    ['Ein mögliches Beispiel: Bei der IKK classic liegt der Satzungs-Höchstwert rechnerisch bei bis zu 810 EUR im Jahr (in der Schwangerschaft bis zu 1.155 EUR), das ist ein theoretischer Höchstwert für alle Möglichkeiten der Satzung.', 'Ein mögliches Beispiel: Bei der IKK classic zahlt die Kasse den Zuschuss ab 2027 laut Satzung höchstens bis zu 500 EUR im Jahr aus.'],
    ['rechnerisch bis zu 810 EUR im Jahr als theoretischer Höchstwert (in der Schwangerschaft bis zu 1.155 EUR), individuell abhängig von Aktivitäten, Nachweisen, Kosten und geltenden Bonusbedingungen', 'ab 2027 laut Satzung bis zu 500 EUR Zuschuss im Jahr, individuell abhängig von Aktivitäten, Nachweisen, Kosten und geltenden Bonusbedingungen'],
    ['Der IKK Bonus liegt satzungsgemäß rechnerisch bei bis zu 810 EUR im Jahr als theoretischer Höchstwert (in der Schwangerschaft bis zu 1.155 EUR), individuell abhängig', 'Der IKK Bonus liegt ab 2027 satzungsgemäß bei bis zu 500 EUR Zuschuss im Jahr, individuell abhängig'],
    ['Der Satzungs-Höchstwert der IKK classic liegt rechnerisch bei bis zu 810 EUR pro Jahr (in der Schwangerschaft bis zu 1.155 EUR), das ist ein theoretischer Höchstwert für alle Möglichkeiten der Satzung.', 'Ab 2027 zahlt die IKK classic laut Satzung den Zuschuss höchstens bis zu 500 EUR pro Jahr aus.'],
  ],

  'digitale-erstattung-heilpraktiker-rechnungen-zusatzversicherung': [
    ['Bei der IKK classic liegt der Satzungs-Höchstwert rechnerisch bei <strong>bis zu 810 EUR im Jahr</strong>, in der Schwangerschaft bei bis zu 1.155 EUR.', 'Ab 2027 zahlt die IKK classic laut Satzung den Zuschuss höchstens bis zu <strong>500 EUR im Jahr</strong> aus.'],
  ],

  'naturheilkunde-krankenkasse-2026': [
    ['Der dreifache Zuschuss ist auf nachgewiesene zuschussfähige Kosten begrenzt.', 'Der dreifache Zuschuss ist auf nachgewiesene zuschussfähige Kosten und laut Satzung auf höchstens 500 EUR im Jahr begrenzt.'],
    ['Bonus: dreifacher Zuschuss zu nachgewiesenen zuschussfähigen Kosten, abhängig von Aktivitäten und Nachweisen', 'Bonus: dreifacher Zuschuss zu nachgewiesenen zuschussfähigen Kosten, laut Satzung höchstens 500 EUR im Jahr, abhängig von Aktivitäten und Nachweisen'],
  ],
};

const TEXTFELDER = ['title', 'meta_description', 'excerpt', 'content_html', 'geo_section'];

const ersetze = (wert, paare) => {
  if (typeof wert === 'string') return paare.reduce((text, [alt, neu]) => text.split(alt).join(neu), wert);
  if (Array.isArray(wert)) return wert.map((eintrag) => ersetze(eintrag, paare));
  if (wert && typeof wert === 'object') {
    return Object.fromEntries(Object.entries(wert).map(([schluessel, eintrag]) => [schluessel, ersetze(eintrag, paare)]));
  }
  return wert;
};

export function applyBlogIkkBonus2027(article) {
  if (!article || typeof article !== 'object') return article;
  const paare = [...(BLOG_IKK_BONUS_2027[article.slug] || []), ...BLOG_IKK_BONUS_2027[ALLE_ARTIKEL]];
  if (paare.length === 0) return article;
  const ergebnis = { ...article };
  TEXTFELDER.forEach((feld) => {
    if (typeof ergebnis[feld] === 'string') ergebnis[feld] = ersetze(ergebnis[feld], paare);
  });
  if (ergebnis.structured_data) ergebnis.structured_data = ersetze(ergebnis.structured_data, paare);
  return ergebnis;
}
