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
  ],
  'krankenhauszusatzversicherung-sportverein-best-ager': [
    ['die gesetzliche Krankenhauszuzahlung von 10 EUR pro Tag', 'die gesetzliche Krankenhauszuzahlung, seit 2027 sind das 15 EUR pro Tag'],
  ],
};

export function applyBlogJahreswerte2027(article) {
  const paare = BLOG_JAHRESWERTE_2027[article?.slug];
  if (!paare || typeof article.content_html !== 'string') return article;
  return {
    ...article,
    content_html: paare.reduce((text, [alt, neu]) => text.split(alt).join(neu), article.content_html),
  };
}
