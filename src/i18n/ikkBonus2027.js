/**
 * Übersetzungen ab 01.01.2027 (81. Satzungsnachtrag der IKK classic, Zuschuss
 * höchstens 500 EUR im Jahr, Fassung A aus Healio/IKK-BONUS-UMSTELLUNG-2027.md).
 *
 * Stand 15.12.2026 nach Franks Vorgabe 10.12.2026: Die Übersetzungsdateien nennen schon jetzt die
 * Werte ab 2027, mit „ab 2027“ im Satz. i18n.js legt ab 01.01.2027 diese
 * Teilbäume darüber, damit der Zeitbezug entfällt. Hier stehen nur Schlüssel,
 * deren Wortlaut sich zum Jahreswechsel ändert; Texte, die vorher und nachher
 * stimmen, stehen nur in den Übersetzungsdateien. Jeder Schlüssel muss dort
 * existieren (scripts/check-ikk-bonus-2027-contract.mjs).
 */

export const IKK_BONUS_2027_NEUE_SCHLUESSEL = [];

export const IKK_BONUS_2027_TEXTE = {
  de: {
    kassenbonus: {
      explanationVideo: {
        disclosure: 'Bonus und Zuschuss hängen von deiner Krankenkasse, nachgewiesenen Maßnahmen und anerkannten eigenen Kosten ab. Bei der IKK classic gibt es laut Satzung höchstens 500 EUR Zuschuss im Jahr.',
      },
      paths: {
        triggerScenario: 'Höchstbetrag laut Satzung',
        triggerNote: 'Dreifacher Geldbonus, höchstens 500 EUR Zuschuss im Jahr. Die vollständige Mutterschaftsvorsorge allein bringt 300 EUR. Geldbonus oder Zuschuss, nicht beides. Zuschuss höchstens bis zu den anerkannten eigenen Kosten.',
      },
    },
    about: {
      impact: {
        disclaimer: 'Die genannten Leistungen entstehen nicht automatisch. Sie hängen unter anderem vom gewählten Tarif, der Versicherbarkeit und den jeweiligen Versicherungsbedingungen ab. Ein möglicher IKK-Zuschuss von laut Satzung bis zu 500 EUR im Jahr setzt eine Mitgliedschaft bei der IKK classic und tatsächlich erfüllte Bonusmaßnahmen voraus.',
      },
    },
    ambulant: {
      ikkWechsel: { threeD: { bonusValue: 'bis 500 EUR' } },
      bonusCalculator: {
        pregnantResultText: 'Der Bonus bezahlt deinen Zusatzschutz, dein Gesundheitsbudget bleibt bestehen. Die vollständige Mutterschaftsvorsorge allein bringt 300 EUR Zuschuss, insgesamt zahlt die IKK classic höchstens 500 EUR im Jahr.',
        subsidyCapNote: 'Die IKK classic zahlt laut Satzung höchstens {{amount}} € Zuschuss im Jahr, auch wenn deine Maßnahmen rechnerisch mehr ergeben.',
      },
    },
    instagram: {
      footnote: '* Wie viel dein Kassenbonus bringt, hängt von Krankenkasse, Aktivitäten, Nachweisen und anrechenbaren Kosten ab. IKK classic: laut Satzung bis zu 500 EUR Zuschuss im Jahr; wir rechnen es individuell für dich aus.',
    },
    tiktok: {
      footnote: '* Wie viel dein Kassenbonus bringt, hängt von Krankenkasse, Aktivitäten, Nachweisen und anrechenbaren Kosten ab. IKK classic: laut Satzung bis zu 500 EUR Zuschuss im Jahr; wir rechnen es individuell für dich aus.',
    },
    partner: {
      budget: {
        subtitle: 'Je nach Tarif und persönlichen Voraussetzungen können Patienten bis zu 3.000 EUR tarifliche Leistungen in zwei Jahren nutzen. Der IKK Bonus kommt nicht obendrauf. Er kann beim Beitrag für den Zusatzschutz helfen, laut Satzung bis zu 500 EUR im Jahr, je nach nachgewiesenen Maßnahmen.',
      },
    },
  },
  en: {
    kassenbonus: {
      paths: {
        triggerScenario: 'Maximum under the statutes',
        triggerNote: 'Three times the cash bonus, capped at EUR 500 per year. Complete maternity care alone brings EUR 300. Choose cash or subsidy, not both. Subsidy is capped at eligible costs actually incurred.',
      },
    },
    about: {
      impact: {
        disclaimer: 'The benefits shown are not automatic. They depend, among other things, on the selected plan, insurability and the applicable insurance terms. A potential IKK subsidy of up to EUR 500 a year under the statutes requires IKK classic membership and completion of the relevant bonus activities.',
      },
    },
    ambulant: {
      ikkWechsel: { threeD: { bonusValue: 'up to EUR 500' } },
      bonusCalculator: {
        pregnantResultText: 'The bonus pays for your supplementary cover and your health budget stays in place. Complete maternity care alone brings a EUR 300 subsidy; IKK classic pays at most EUR 500 per year in total.',
        subsidyCapNote: 'IKK classic pays a subsidy of at most €{{amount}} per year under its statutes, even if your activities would add up to more.',
      },
    },
    instagram: {
      footnote: '* Your result depends on your health insurer, activities, evidence and eligible costs. IKK classic: a subsidy of up to EUR 500 per year under the statutes; we calculate it individually.',
    },
    tiktok: {
      footnote: '* Your result depends on your health insurer, activities, evidence and eligible costs. IKK classic: a subsidy of up to EUR 500 per year under the statutes; we calculate it individually.',
    },
    partner: {
      budget: {
        subtitle: 'Depending on the tariff and personal eligibility, patients may be able to use up to EUR 3,000 in tariff benefits over two years. The IKK bonus does not come on top. It can help with the premium for the supplementary cover, up to EUR 500 a year under the statutes, depending on documented activities.',
      },
    },
  },
};
