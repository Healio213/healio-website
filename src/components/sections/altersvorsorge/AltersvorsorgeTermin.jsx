import React, { Suspense, useEffect, useRef, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { trackAltersvorsorgeFunnel } from '@/lib/altersvorsorgeAnalytics';

const AppointmentBooking = React.lazy(() => import('@/components/CalendlyEmbed'));

const KNOPF = 'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#25c990] px-6 py-4 text-center font-display text-base font-extrabold text-[#07111f] shadow-lg shadow-[#25c990]/25 transition hover:bg-[#5ee0b1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:w-auto';

/**
 * Terminknopf der Altersvorsorge-Seiten. Der Kalender öffnet sich an Ort und
 * Stelle und lädt erst nach dem Klick (gleicher Kalender wie /terminvereinbarung,
 * inklusive Zustimmung für den externen Anbieter).
 */
const AltersvorsorgeTermin = ({ placement, dunkel = false, label = 'Termin aussuchen', children = null, className = '' }) => {
  const [offen, setOffen] = useState(false);
  const kalenderRef = useRef(null);
  const gemeldet = useRef(false);

  useEffect(() => {
    if (!offen || !kalenderRef.current) return;
    kalenderRef.current.focus({ preventScroll: true });
    kalenderRef.current.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [offen]);

  const oeffnen = () => {
    if (!gemeldet.current) gemeldet.current = trackAltersvorsorgeFunnel('termin_open', placement);
    setOffen(true);
  };

  return (
    <div className={className} data-altersvorsorge-termin={placement}>
      <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="button" onClick={oeffnen} aria-expanded={offen} className={`${KNOPF} ${dunkel ? 'focus-visible:outline-[#8ee7ca]' : 'focus-visible:outline-emerald-700'}`}>
          <CalendarCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
          {label}
        </button>
        {children}
      </div>
      {offen && (
        <div ref={kalenderRef} tabIndex={-1} role="region" aria-label="Termin aussuchen" className="mt-6 scroll-mt-24 overflow-hidden rounded-2xl border border-emerald-100 bg-white p-2 text-left text-slate-700 focus:outline-none sm:p-4">
          <Suspense fallback={<p className="p-6 text-center text-base">Kalender wird geladen …</p>}>
            <AppointmentBooking title="Kalender zur Terminvereinbarung" />
          </Suspense>
        </div>
      )}
    </div>
  );
};

export default AltersvorsorgeTermin;
