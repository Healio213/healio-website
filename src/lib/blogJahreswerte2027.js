/**
 * Blogartikel ab dem Jahreswechsel 2027.
 *
 * Die Blogtexte kommen aus Supabase (blog_articles) und werden hier nicht
 * verändert. applyBlogJahreswerte2027 ersetzt beim Anzeigen die Sätze, die seit
 * dem 1. Januar 2027 nicht mehr stimmen:
 *   - Homöopathie und anthroposophische Medizin sind keine Satzungsleistung
 *     mehr (§ 11 Abs. 6 SGB V, für Arzneimittel auch § 31 Abs. 1 SGB V).
 *   - Die Zuzahlung im Krankenhaus beträgt 15 EUR je Tag (§ 61 SGB V).
 * Sind die Sätze im CMS selbst ersetzt, können die Einträge hier entfallen.
 */
export const BLOG_JAHRESWERTE_2027 = {
  'naturheilkunde-krankenkasse-2026': [
    ['<li><strong>Anthroposophische Medizin:</strong> Einzelne Arzneimittel können unter festgelegten Voraussetzungen erstattet werden. Die G-BA-Ausnahme für bestimmte Mistelpräparate betrifft die palliative Behandlung bösartiger Tumoren zur Verbesserung der Lebensqualität; eine Krebsdiagnose allein genügt nicht. Quelle: <a href="https://www.g-ba.de/downloads/83-691-1011/AM-RL-I-OTC-2025-05-09.pdf">Originalregelung</a>.</li>', ''],
    ['<li><strong>Homöopathie:</strong> Einige Kassen bieten 2026 ärztliche Versorgungsverträge an, etwa IKK classic, TK und Barmer. Teilnahme, Behandler und Leistungsumfang sind begrenzt.</li>', '<li><strong>Homöopathie und anthroposophische Medizin:</strong> Die Arzneimittel gehören nicht mehr zur gesetzlichen Krankenversicherung. Seit dem 1. Januar 2027 dürfen Krankenkassen sie und die Behandlung auch nicht mehr als freiwillige Satzungsleistung anbieten. Was das für dich heißt, liest du im <a href="/ratgeber/homoeopathie-krankenkasse-2027">Ratgeber Homöopathie 2027</a>.</li>'],
    ['<th>Osteopathie</th><th>Homöopathie</th>', '<th>Osteopathie</th>'],
    ['<td>Ärztlicher Versorgungsvertrag: Teilnahme erforderlich</td>', ''],
    ['<td>2026: ärztlicher Versorgungsvertrag</td>', ''],
    ['<td>Ärztliches Programm nach Kassenbedingungen</td>', ''],
    ['<td>2026: ärztlicher Versorgungsvertrag, Teilnahme erforderlich</td>', ''],
    ['<td>Ärztlicher Versorgungsvertrag, Teilnahme erforderlich</td>', ''],
    ['<td>Über Bonusprogramm möglich</td>', ''],
    // Satzungen 2027: IKK classic § 34d nur noch pflanzliche Arzneimittel, BARMER § 28d Abs. 3 und § 28a Abs. 4.
    ['Alternative Arzneimittel bis zu 50 EUR/Jahr', 'Pflanzliche Arzneimittel bis zu 50 EUR/Jahr'],
    ['Familie Plus: gemeinsames Extra-Budget bis zu 200 EUR, unter anderem für Osteopathie bei Schwangeren und Babys', 'Familie Plus: gemeinsames Budget bis zu 400 EUR je Schwangerschaft, unter anderem für Osteopathie. Für Babys bis zum ersten Geburtstag sind es höchstens 200 EUR, Leistungen aus der Schwangerschaft zählen mit'],
    // Franks Bestätigung 15.12.2026: Die 3.000 EUR kommen allein aus dem Tarif, Kasse und Bonus helfen nur beim Beitrag.
    ['<p>Healio hat eine Lösung entwickelt: Das <strong>Gesundheitsbudget von bis zu 3.000 EUR in 2 Jahren</strong> kombiniert:</p>', '<p>Das <strong>Gesundheitsbudget von bis zu 3.000 EUR in 2 Jahren</strong> kommt allein aus der Zusatzversicherung. Kasse und Bonus können dir helfen, den Beitrag dafür ganz oder teilweise zu bezahlen. Die drei Bausteine:</p>'],
    ['Diese Krankenkassen zahlen 2026', 'Diese Krankenkassen zahlen 2027'],
    ['Naturheilkunde und Krankenkasse 2026:', 'Naturheilkunde und Krankenkasse 2027:'],
    ['Naturheilkunde-Zuschüsse 2026', 'Naturheilkunde-Zuschüsse 2027'],
    ['Stand: 10. Oktober 2026.', 'Stand: 1. Januar 2027.'],
    ['https://cdn.ikk-classic.de/exporter/19145-teilnahmebedingungen-ikk-bonus-website-2026.pdf', 'https://cdn.ikk-classic.de/exporter/20379-teilnahmebedingungen-ikk-bonus-2027.pdf'],
  ],
  'krankenhauszusatzversicherung-sportverein-best-ager': [
    ['die gesetzliche Krankenhauszuzahlung von 10 EUR pro Tag', 'die gesetzliche Krankenhauszuzahlung, seit 2027 sind das 15 EUR pro Tag'],
  ],
};

export function applyBlogJahreswerte2027(article) {
  const paare = BLOG_JAHRESWERTE_2027[article?.slug];
  if (!paare || typeof article.content_html !== 'string') return article;
  const ersetze = (wert) => {
    if (typeof wert === 'string') return paare.reduce((text, [alt, neu]) => text.split(alt).join(neu), wert);
    if (Array.isArray(wert)) return wert.map(ersetze);
    if (wert && typeof wert === 'object') {
      return Object.fromEntries(Object.entries(wert).map(([schluessel, eintrag]) => [schluessel, ersetze(eintrag)]));
    }
    return wert;
  };
  return {
    ...article,
    title: ersetze(article.title),
    meta_description: ersetze(article.meta_description),
    structured_data: ersetze(article.structured_data),
    content_html: ersetze(article.content_html),
  };
}
