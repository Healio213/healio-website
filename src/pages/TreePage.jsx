import React from 'react';
import CampaignShell from '@/components/campaign/CampaignShell';
import SEOHead from '@/components/SEOHead';
import { AppleMark, PlayStoreMark } from '@/components/ui/StoreMarks';

/**
 * App Healio Tree (23.12.2026). iPhones und Android-Geräte leitet vercel.json
 * schon vor dieser Seite in den passenden Store. Hier landen Rechner und iPad,
 * dazu Handys, die ihre Kennung verbergen: Für sie stehen die Store-Knöpfe da.
 *
 * Texte und Bild müssen zur Fassung passen, die in den Stores liegt
 * (heute 1.0.0). Keine Zahlen, keine Ersparnis, kein Vergleich mit
 * Steuerberatung (Steuerlogik-App/40_Healio_Tree_im_Außendienst.md).
 */
const STORES = [
  { id: 'ios', href: 'https://apps.apple.com/de/app/healio-tree/id6818111720', Mark: AppleMark, name: 'App Store', geraet: 'für iPhone' },
  { id: 'android', href: 'https://play.google.com/store/apps/details?id=de.healio.tree', Mark: PlayStoreMark, name: 'Google Play', geraet: 'für Android' },
];

const PUNKTE = [
  {
    bild: '/images/tree/ausprobieren.webp',
    titel: 'Ausprobieren statt ausfüllen',
    text: 'Du änderst einen Wert und siehst sofort, was sich bewegt. Zum Reinkommen gibt es fertige Beispiele.',
  },
  {
    bild: '/images/tree/sparschwein.webp',
    titel: 'Vom Gehalt bis zur Rente',
    text: 'Arbeit, Familie, Wohnen, Vorsorge, eigene Firma: Du fängst dort an, wo du gerade eine Frage hast.',
  },
  {
    bild: '/images/friendly-icons/privacy-lock.webp',
    titel: 'Deine Zahlen bleiben bei dir',
    text: 'Sie liegen nur auf deinem Handy. Wir sehen nichts von dem, was du eintippst.',
  },
];

const TreePage = () => (
  <CampaignShell trustNote="Kostenlos, ohne Anmeldung">
    <SEOHead
      title="Healio Tree: Rente, Steuern und Absicherung durchspielen | Healio"
      description="Kostenlose App von Healio, ohne Anmeldung. Du spielst Rente, Steuern und Absicherung mit deinen eigenen Werten durch. Deine Zahlen bleiben auf deinem Handy."
      canonicalUrl="https://healio.de/tree"
      robots="noindex, follow"
      ogImage="https://healio.de/images/tree/healio-tree-linkvorschau.jpg"
      ogImageAlt="Healio Tree: leuchtender Baum und die Zeile „Fünf Minuten für dich.“"
    />

    <main data-tree-seite>
      <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-12 pt-8 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:pb-16 md:pt-12">
        <div>
          <img src="/images/tree/healio-tree-logo.svg" alt="Healio Tree" width="1459" height="330" className="-ml-2 h-14 w-auto sm:h-16" />
          <h1 className="mt-5 font-display text-[2rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-slate-950 sm:text-4xl lg:text-5xl">
            Rente, Steuern, Absicherung: Spiel es einfach mal durch.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Was ändert sich mit mehr Gehalt, einem Kind oder einem früheren Ruhestand? In unserer App
            Healio Tree probierst du es mit deinen eigenen Zahlen aus. Fünf Minuten reichen für den Anfang.
          </p>

          <div className="mt-8 hidden max-w-xl items-center gap-6 rounded-2xl border border-emerald-100 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.06)] md:flex">
            <img src="/images/tree/qr-healio-tree.svg" alt="QR-Code zu healio.de/tree" width="176" height="176" className="h-44 w-44 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-950">Mit dem Handy scannen</h2>
              <p className="mt-2 leading-7 text-slate-600">
                Kamera öffnen, auf den Code halten, App laden. Du landest gleich im richtigen Store.
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row md:mt-5" aria-label="Healio Tree laden">
            {STORES.map(({ id, href, Mark, name, geraet }) => (
              <a
                key={id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Healio Tree bei ${name} laden, ${geraet}`}
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#07111f] px-6 py-3 text-white transition hover:bg-[#1a2332] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25c990] focus-visible:ring-offset-2"
              >
                <Mark />
                <span className="text-left leading-tight">
                  <span className="block font-display text-base font-bold">{name}</span>
                  <span className="block text-xs text-slate-300">{geraet}</span>
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[17rem] md:max-w-[19rem]">
          <div className="overflow-hidden rounded-[2.4rem] border-[7px] border-[#07111f] bg-[#07111f] shadow-[0_30px_70px_rgba(7,17,31,0.28)]">
            <img
              src="/images/tree/app-baum-640.webp"
              srcSet="/images/tree/app-baum-360.webp 360w, /images/tree/app-baum-640.webp 640w"
              sizes="(min-width: 768px) 290px, 258px"
              alt="Healio Tree auf dem Handy: ein Baum mit leuchtenden Punkten, jeder Punkt ist ein geklärtes Thema"
              width="640"
              height="1391"
              className="block h-auto w-full"
            />
          </div>
          <img src="/images/tree/funke-winkt.webp" alt="" width="259" height="280" className="absolute -bottom-5 -left-9 w-24 drop-shadow-[0_12px_18px_rgba(7,17,31,0.25)] md:-left-14 md:w-32" />
        </div>
      </section>

      <section className="border-t border-emerald-100 bg-white">
        <ul className="mx-auto grid max-w-5xl gap-8 px-5 py-12 sm:px-6 md:grid-cols-3 md:gap-10">
          {PUNKTE.map((punkt) => (
            <li key={punkt.titel} className="flex gap-4 md:block">
              <img src={punkt.bild} alt="" width="80" height="80" loading="lazy" decoding="async" className="h-16 w-16 shrink-0 object-contain md:h-20 md:w-20" />
              <div>
                <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-950 md:mt-4">{punkt.titel}</h2>
                <p className="mt-1.5 leading-7 text-slate-600">{punkt.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mx-auto max-w-5xl px-5 pb-10 text-sm leading-6 text-slate-500 sm:px-6">
          Healio Tree zeigt dir einen Überschlag nach festen Regeln, keine Steuerberatung. Wie die App mit deinen
          Daten umgeht, steht im{' '}
          <a href="/datenschutz#healio-tree" className="font-semibold text-slate-600 underline underline-offset-2">Datenschutz zu Healio Tree</a>.
        </p>
      </section>
    </main>
  </CampaignShell>
);

export default TreePage;
