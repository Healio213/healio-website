import React from 'react';
import { Link } from 'react-router-dom';
import { KURZCHECK_EINSTIEGE, KURZCHECK_EINSTIEG_DACHZEILE, KURZCHECK_EINSTIEG_KLEINZEILE } from '@/content/kurzcheck-themen';

/**
 * Kurzcheck-Einstieg mitten im Ratgeber (Blocktyp kurzcheck, 02.12.2026).
 *
 * Eine Frage an den Leser mit den vier Antworten der ersten Kurzcheck-Frage.
 * Ein Tipp führt auf /check/naturheilkunde; die gewählte Antwort und der
 * Ratgeber, aus dem der Leser kommt, gehen nur über den Router-State mit,
 * nie über die Adresse. Im vorgerenderten HTML bleibt es ein normaler Link,
 * der auch ohne Vorauswahl funktioniert. Statisch: kein Check, kein Versand,
 * keine Messung in dieser Karte.
 */

const KNOPF_CLASS = 'flex min-h-[4.25rem] w-full items-center justify-center rounded-2xl border-2 border-slate-200 bg-white px-3 py-2.5 text-center font-display sm:min-h-[3.5rem] text-base font-bold leading-snug text-[#07111f] transition-colors hover:border-[#25c990] hover:bg-[#f4faf7] focus:outline-none focus-visible:border-[#07111f] focus-visible:ring-2 focus-visible:ring-[#07111f] focus-visible:ring-offset-2';

const RatgeberKurzcheckEinstieg = ({ block, slug }) => {
  const check = KURZCHECK_EINSTIEGE[block.check];
  if (!check) return null;
  const von = slug ? `/ratgeber/${slug}` : null;

  return (
    <aside
      aria-labelledby="ratgeber-kurzcheck-frage"
      data-ratgeber-kurzcheck={block.check}
      className="mt-8 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(7,17,31,0.07)] sm:mt-10 sm:p-7"
    >
      <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-[#087654] md:text-xs md:tracking-[0.18em]">
        {KURZCHECK_EINSTIEG_DACHZEILE}
      </p>
      <p id="ratgeber-kurzcheck-frage" className="mt-2 break-words font-display text-xl font-extrabold leading-snug tracking-[-0.01em] text-[#07111f] sm:text-2xl">
        {block.title}
      </p>
      {block.text && <p className="mt-3 text-base leading-7 text-slate-700 sm:text-[1.05rem] sm:leading-8">{block.text}</p>}
      <ul className="mt-5 grid grid-cols-2 gap-3">
        {check.optionen.map((option) => (
          <li key={option.value} className="flex">
            <Link
              to={check.to}
              state={{ kurzcheckStart: { thema: option.value, von } }}
              data-kurzcheck-thema={option.value}
              className={KNOPF_CLASS}
            >
              {option.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-6 text-slate-500">{KURZCHECK_EINSTIEG_KLEINZEILE}</p>
    </aside>
  );
};

export default RatgeberKurzcheckEinstieg;
