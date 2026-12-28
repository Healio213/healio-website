// Texte der Startseite nach dem Leitbild (Franks Auftrag 28.12.2026, „Ja, umschreiben“):
// Schutz wählen und selbst abschließen steht vorne, der Termin nur noch einmal klein am Ende.
const content = {
  de: {
    titleLead: 'Zahnarzt, Brille, Heilpraktiker.',
    titleAccent: 'Warum zahlst du das noch selbst?',
    description: 'Such dir aus, was dir wichtig ist. Du siehst deinen Beitrag und schließt selbst online ab. Dein Kassenbonus kann den Beitrag mittragen.',
    cta: 'Schutz auswählen',
    hint: 'Du brauchst dafür keinen Termin. Du entscheidest in deinem Tempo.',
    journeyTitle: 'So kommst du zu deinem Schutz.',
    journeyText: 'Drei Schritte, die du abends auf dem Sofa schaffst. Leistungen, Grenzen und Beitrag siehst du, bevor du etwas abschickst.',
    steps: [
      { kind: 'choice', tone: 'mint', title: 'Schutz auswählen', text: 'Ambulant, Zahn oder Klinik. Du nimmst nur, was du wirklich brauchst.', scene: 'schritt2-schutz', alt: 'Frau betrachtet ambulanten, Zahn- und Klinikschutz' },
      { kind: 'calculator', tone: 'butter', title: 'Beitrag ansehen', text: 'Dein Alter und der Tarif bestimmen, was du im Monat zahlst. Die Zahl steht vor dem Antrag da.', scene: 'schritt1-kasse', alt: 'Mann vergleicht Möglichkeiten an seinem Laptop' },
      { kind: 'document', tone: 'lavender', title: 'Selbst abschließen', text: 'Du schickst den Antrag online ab, der Versicherer prüft ihn. Für Sport und Vorsorge kann deine Kasse später Bonus zahlen.', scene: 'schritt3-bonus', alt: 'Frau beim Sport im Park' },
    ],
    picturesLabel: 'Dein Weg zum Schutz in Bildern',
    finalTitle: 'Such dir deinen Schutz aus.',
    finalDescription: 'Du siehst Leistungen, Grenzen und Beitrag und entscheidest dann selbst.',
    trustTitle: 'Du entscheidest. Wir sind da, wenn du uns brauchst.',
    trustText: 'Vor dem Abschluss siehst du, was der Tarif zahlt und was nicht. Danach helfen wir dir bei Vertrag und Rechnungen.',
  },
  en: {
    titleLead: 'Dentist, glasses, naturopath.',
    titleAccent: 'Why are you still paying yourself?',
    description: 'Pick what matters to you. You see your premium and apply online yourself. Your statutory insurance bonus can help pay the premium.',
    cta: 'Choose your cover',
    hint: 'You don’t need an appointment. You decide at your own pace.',
    journeyTitle: 'How to get your cover.',
    journeyText: 'Three steps you can take from your sofa. You see benefits, limits and premium before you send anything.',
    steps: [
      { kind: 'choice', tone: 'mint', title: 'Choose your cover', text: 'Outpatient, dental or hospital. Take only what you really need.', scene: 'schritt2-schutz', alt: 'Woman considers outpatient, dental and hospital cover' },
      { kind: 'calculator', tone: 'butter', title: 'See your premium', text: 'Your age and the plan decide what you pay each month. You see the figure before you apply.', scene: 'schritt1-kasse', alt: 'Man compares options at his laptop' },
      { kind: 'document', tone: 'lavender', title: 'Apply yourself', text: 'You send your application online and the insurer reviews it. Your health fund may later pay a bonus for exercise and prevention.', scene: 'schritt3-bonus', alt: 'Woman exercising in a park' },
    ],
    picturesLabel: 'Your way to cover in pictures',
    finalTitle: 'Choose your cover.',
    finalDescription: 'You see benefits, limits and premium, then decide for yourself.',
    trustTitle: 'You decide. We are here when you need us.',
    trustText: 'Before you apply you see what the plan pays and what it doesn’t. Afterwards we help you with your contract and invoices.',
  },
};

export const getGuidedHomeContent = (language = 'de') => content[language] || content.de;
