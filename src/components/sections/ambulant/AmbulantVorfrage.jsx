import React, { useState } from 'react';
import { AMBULANT_VORFRAGE, AMBULANT_VORFRAGE_AKTIV } from '@/content/ambulantVorfrage';

/**
 * Vorfrage am Einstieg von /ambulant (Prüffall W07). Standardmäßig aus
 * (AMBULANT_VORFRAGE_AKTIV). Native Radiofelder: mit Tastatur bedienbar,
 * keine Symbole, vorhandene Stile der Seite.
 */
const AmbulantVorfrage = ({ aktiv = AMBULANT_VORFRAGE_AKTIV, startAntwort = null }) => {
  const [gewaehlt, setGewaehlt] = useState(startAntwort);
  if (!aktiv) return null;
  const t = AMBULANT_VORFRAGE;
  const antwort = t.antworten.find((a) => a.id === gewaehlt);

  return (
    <section data-ambulant-vorfrage="" aria-labelledby="ambulant-vorfrage-frage" className="bg-white px-4 py-8 sm:px-6 md:py-12 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-100 bg-home-ice p-5 sm:p-8">
        <fieldset>
          <legend id="ambulant-vorfrage-frage" className="font-display text-xl font-extrabold tracking-tight text-home-midnight sm:text-2xl">{t.frage}</legend>
          <div className="mt-4 grid gap-3">
            {t.antworten.map((a) => (
              <label
                key={a.id}
                className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-base font-semibold text-home-midnight transition focus-within:ring-2 focus-within:ring-home-mint focus-within:ring-offset-2 ${gewaehlt === a.id ? 'border-home-mint' : 'border-home-midnight/15 hover:border-home-midnight/40'}`}
              >
                <input
                  type="radio"
                  name="ambulant-vorfrage"
                  value={a.id}
                  checked={gewaehlt === a.id}
                  onChange={() => setGewaehlt(a.id)}
                  className="h-5 w-5 shrink-0 accent-[#0b6048]"
                />
                <span>{a.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div aria-live="polite">
          {antwort ? (
            <div data-ambulant-vorfrage-antwort={antwort.id} className="mt-5 rounded-2xl bg-white p-5">
              <p className="text-base leading-7 text-slate-700">{antwort.grenze}</p>
              <p className="mt-3 text-base leading-7 text-slate-700">{antwort.schritt}</p>
              <a
                href={t.weiterZiel}
                className="mt-4 inline-flex min-h-12 items-center justify-center rounded-2xl bg-home-mint px-6 font-display text-base font-extrabold text-home-midnight transition hover:bg-home-mint-active focus:outline-none focus-visible:ring-2 focus-visible:ring-home-mint focus-visible:ring-offset-2"
              >
                {t.weiterText}
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default AmbulantVorfrage;
