import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import FriendlyIcon from '@/components/ui/FriendlyIcon';
import { trackEvent } from '@/lib/analytics';

// Die beiden ersten Zielgruppen des Leitbilds (LEITBILD-HEALIO.md, Abschnitt 2) auf der
// Startseite. Beträge und Aussagen wie auf /altersvorsorgedepot/riester und /eltern.
const topics = [
  {
    key: 'riester',
    icon: { kind: 'weighing', tone: 'butter' },
    title: 'Lohnt sich dein alter Riestervertrag noch?',
    text: 'Weiterführen, ruhen lassen oder ab 2027 umziehen: Sieh dir die Zahlen an, bevor du etwas änderst. Nicht kündigen, erst prüfen.',
    links: [{ to: '/altersvorsorgedepot/riester', label: 'Meine drei Möglichkeiten ansehen' }],
  },
  {
    key: 'eltern',
    icon: { kind: 'family', tone: 'mint' },
    title: 'Was ist für deine Familie drin?',
    text: 'Bist du förderberechtigt, legt der Staat ab 2027 für jedes Kind mit Kindergeld bis zu 300 EUR im Jahr dazu. Dafür reichen 25 EUR im Monat. Und bei der Zahnspange lohnt es sich, früh hinzusehen.',
    links: [
      { to: '/altersvorsorgedepot/eltern', label: 'Kinderzulage ausrechnen' },
      { to: '/ratgeber/zahnzusatzversicherung-kinder', label: 'Zahnschutz für Kinder verstehen' },
    ],
  },
];

const HomeLifeTopics = () => (
  <section className="bg-[#FDFAF6] px-4 py-10 text-home-midnight md:py-16 lg:px-8 lg:py-20" aria-labelledby="home-life-topics-title" data-home-life-topics>
    <div className="mx-auto w-full max-w-7xl">
      <h2 id="home-life-topics-title" className="max-w-[24ch] font-display text-3xl font-extrabold leading-tight tracking-[-0.025em] md:text-4xl">Riester oder Kinder? Dann fang hier an.</h2>
      <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2 md:gap-6">
        {topics.map(({ key, icon, title, text, links }) => (
          <article key={key} className="flex min-w-0 flex-col rounded-3xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(7,17,31,0.05)] md:p-7">
            <div className="flex items-center gap-4">
              <FriendlyIcon kind={icon.kind} tone={icon.tone} size="md" className="shrink-0" />
              <h3 className="font-display text-xl font-extrabold leading-tight md:text-2xl">{title}</h3>
            </div>
            <p className="mb-3 mt-4 text-base leading-7 text-[#435767]">{text}</p>
            <div className="mt-auto flex flex-col items-start">
              {links.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => trackEvent('home_lebenslage_klick', { thema: key, ziel: to })}
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm font-display text-base font-bold text-[#075f46] underline decoration-[#aec8bc] underline-offset-4 transition-colors hover:text-home-midnight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075f46]"
                >
                  {label}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default HomeLifeTopics;
