import React, { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { HEALIO_WHATSAPP_URL } from '@/config/contactChannels';
import FormHoneypot, { isHoneypotFilled } from '@/components/forms/FormHoneypot';
import {
  FOKUS, FehlerText, NeuerTab, buttonClass, cx, eingabeKlasse,
} from '@/components/antrag/ui';
import { RUECKRUF_FIRST_NAME_MAX, RUECKRUF_PHONE_INPUT_MAX } from '@/lib/rueckruf';
import { baueHilfeRueckruf, pruefeHilfeRueckruf, sendeHilfeRueckruf } from './rueckruf';
import {
  HILFE_DATENSCHUTZ_LINK, HILFE_ICON, HILFE_TERMIN_LINK, NITA_BILD, TEXTE, nitaAntragLink,
} from './texte';

// Hilfe-Fenster und Verlassen-Fenster (02.12.2026), nachgeladen. Echtes <dialog> mit showModal: Fokus bleibt im
// Fenster, Escape schließt, der Rest der Seite ist solange nicht bedienbar. Am Handy ein Blatt von unten, ab 640 px
// ein Fenster in der Mitte. Weniger Bewegung bei prefers-reduced-motion.

const BLATT_STIL = `
.healio-hilfe-blatt { margin: auto auto 0; width: 100%; max-width: 100%; max-height: calc(100dvh - 1.5rem); padding: 0; border: 0;
  border-radius: 1.75rem 1.75rem 0 0; background: #fff; color: #07111f; overflow: hidden; box-shadow: 0 -24px 60px -20px rgba(7,17,31,.45); }
.healio-hilfe-blatt::backdrop { background: rgba(7,17,31,.45); }
.healio-hilfe-blatt[open] { display: flex; flex-direction: column; animation: healio-hilfe-hoch 240ms cubic-bezier(.2,.8,.2,1); }
.healio-hilfe-innen { overflow-y: auto; overscroll-behavior: contain; padding: 1.25rem 1rem max(1rem, env(safe-area-inset-bottom)); }
@media (min-width: 640px) {
  .healio-hilfe-blatt { margin: auto; width: min(34rem, calc(100vw - 3rem)); max-height: calc(100dvh - 2rem); border-radius: 1.75rem; }
  .healio-hilfe-blatt[open] { animation-name: healio-hilfe-auf; }
  .healio-hilfe-innen { padding: 1.375rem 1.5rem 1rem; }
}
@keyframes healio-hilfe-hoch { from { transform: translateY(24px); opacity: .6; } to { transform: none; opacity: 1; } }
@keyframes healio-hilfe-auf { from { transform: scale(.97); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .healio-hilfe-blatt[open] { animation: none; } }
`;

function Blatt({
  titel, onClose, children, kennung, ...props
}) {
  const dialogRef = useRef(null);
  const titelId = useId();
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
    }
    const root = document.documentElement;
    const vorher = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = vorher; if (dialog?.open) dialog.close(); };
  }, []);
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titelId}
      className="healio-hilfe-blatt"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
      data-hilfe-fenster={kennung}
      {...props}
    >
      <style>{BLATT_STIL}</style>
      <div className="healio-hilfe-innen">
        <div className="flex items-start gap-3">
          <img src={HILFE_ICON} alt="" width="96" height="96" className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14" />
          <h2 id={titelId} className="min-w-0 flex-1 pt-2 font-display text-xl font-extrabold leading-tight text-home-midnight sm:text-2xl">{titel}</h2>
          <button type="button" onClick={onClose} aria-label={TEXTE.fenster.schliessen} title={TEXTE.fenster.schliessen} className={cx(FOKUS, '-mr-1 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-home-slate [@media(hover:hover)]:hover:bg-home-ice')} data-hilfe-schliessen="">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function Weg({
  titel, text, children, hervor = false, ...props
}) {
  return (
    <li className={cx('rounded-[1.2rem] p-4 sm:px-4 sm:py-3.5', hervor ? 'bg-home-ice ring-2 ring-home-mint' : 'ring-1 ring-home-midnight/15')} {...props}>
      {titel && <p className="font-display text-base font-extrabold leading-snug text-home-midnight">{titel}</p>}
      {text && <p className="mt-0.5 text-base leading-6 text-home-slate">{text}</p>}
      {children}
    </li>
  );
}

function RueckrufFormular({ hilfe }) {
  const start = hilfe.meldung();
  const [vorname, setVorname] = useState(String(start.vorname || '').slice(0, RUECKRUF_FIRST_NAME_MAX));
  const [telefon, setTelefon] = useState(String(start.telefon || '').slice(0, RUECKRUF_PHONE_INPUT_MAX));
  const [einwilligung, setEinwilligung] = useState(false);
  const [fehler, setFehler] = useState({});
  const [status, setStatus] = useState('bereit');
  const nameRef = useRef(null);
  const telRef = useRef(null);
  const hakenRef = useRef(null);
  const dankeRef = useRef(null);
  const kennung = useId();
  useEffect(() => { (vorname ? telefon ? hakenRef : telRef : nameRef).current?.focus(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (status === 'gesendet') dankeRef.current?.focus(); }, [status]);

  const senden = async (event) => {
    event.preventDefault();
    if (isHoneypotFilled(event.currentTarget) || status === 'sendet') return;
    const neu = pruefeHilfeRueckruf({ vorname, telefon, einwilligung });
    setFehler(neu);
    const erster = (neu.vorname && nameRef) || (neu.telefon && telRef) || (neu.einwilligung && hakenRef);
    if (erster) { erster.current?.focus(); return; }
    setStatus('sendet');
    try {
      await sendeHilfeRueckruf(baueHilfeRueckruf({
        sparte: hilfe.sparte, schritt: hilfe.meldung().schritt, vorname, telefon,
      }));
      hilfe.zaehleKanal('rueckruf');
      setStatus('gesendet');
    } catch {
      setStatus('fehler');
    }
  };

  if (status === 'gesendet') {
    return (
      <div ref={dankeRef} tabIndex={-1} role="status" className="mt-3 rounded-[1rem] bg-home-ice p-4 outline-none ring-1 ring-emerald-900/10" data-hilfe-rueckruf-danke="">
        <p className="font-display text-base font-extrabold text-home-midnight">{TEXTE.rueckruf.dankeTitel}</p>
        <p className="mt-0.5 text-base leading-6 text-home-midnight">{TEXTE.rueckruf.dankeText}</p>
      </div>
    );
  }
  const id = (name) => `${kennung}-${name}`;
  return (
    <form noValidate onSubmit={senden} className="mt-3 space-y-3" data-hilfe-rueckruf-formular="">
      <FormHoneypot id={id('website')} />
      <div>
        <label htmlFor={id('vorname')} className="block font-display text-base font-extrabold text-home-midnight">{TEXTE.rueckruf.vorname}</label>
        <input ref={nameRef} id={id('vorname')} name="vorname" type="text" autoComplete="given-name" maxLength={RUECKRUF_FIRST_NAME_MAX} value={vorname} onChange={(event) => setVorname(event.target.value)} aria-invalid={fehler.vorname || undefined} aria-describedby={fehler.vorname ? id('vorname-fehler') : undefined} className={cx(eingabeKlasse, 'mt-1.5')} />
        <FehlerText id={id('vorname-fehler')}>{fehler.vorname ? TEXTE.rueckruf.fehlerName : null}</FehlerText>
      </div>
      <div>
        <label htmlFor={id('telefon')} className="block font-display text-base font-extrabold text-home-midnight">{TEXTE.rueckruf.telefon}</label>
        <input ref={telRef} id={id('telefon')} name="telefon" type="tel" inputMode="tel" autoComplete="tel" maxLength={RUECKRUF_PHONE_INPUT_MAX} value={telefon} onChange={(event) => setTelefon(event.target.value)} aria-invalid={fehler.telefon || undefined} aria-describedby={fehler.telefon ? id('telefon-fehler') : undefined} className={cx(eingabeKlasse, 'mt-1.5')} />
        <FehlerText id={id('telefon-fehler')}>{fehler.telefon ? TEXTE.rueckruf.fehlerTelefon : null}</FehlerText>
      </div>
      <div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base leading-6 text-home-midnight">
          <input ref={hakenRef} type="checkbox" checked={einwilligung} onChange={(event) => setEinwilligung(event.target.checked)} aria-invalid={fehler.einwilligung || undefined} aria-describedby={fehler.einwilligung ? id('haken-fehler') : undefined} className="mt-0.5 h-6 w-6 shrink-0 accent-emerald-700" />
          <span className="min-w-0">{TEXTE.rueckruf.einwilligung}</span>
        </label>
        <FehlerText id={id('haken-fehler')}>{fehler.einwilligung ? TEXTE.rueckruf.fehlerEinwilligung : null}</FehlerText>
        <a href={HILFE_DATENSCHUTZ_LINK} target="_blank" rel="noopener noreferrer" data-zaehler-ignorieren="" className={cx(FOKUS, 'ml-9 inline-flex min-h-11 items-center rounded font-semibold text-emerald-800 underline underline-offset-4')}>
          {TEXTE.rueckruf.datenschutz}<NeuerTab />
        </a>
      </div>
      {status === 'fehler' && <p role="alert" className="text-base font-semibold leading-6 text-rose-700">{TEXTE.rueckruf.fehlerSenden}</p>}
      <button type="submit" disabled={status === 'sendet'} aria-busy={status === 'sendet' || undefined} className={buttonClass('primary', 'w-full')} data-hilfe-rueckruf-senden="">
        {status === 'sendet' ? TEXTE.rueckruf.sendet : TEXTE.rueckruf.senden}
      </button>
    </form>
  );
}

export default function HilfeFenster({ hilfe, onClose }) {
  const { teile, sparte } = hilfe;
  const [rueckrufOffen, setRueckrufOffen] = useState(false);
  const mitNita = teile.nitaAntrag || teile.nitaFragen;
  return (
    <Blatt titel={TEXTE.fenster.titel} onClose={onClose} kennung="hilfe">
      <p className="mt-3 text-base leading-6 text-home-midnight" data-hilfe-erhalten="">{TEXTE.fenster.erhalten}</p>
      <ul className="mt-4 space-y-2.5" data-hilfe-wege="">
        {mitNita && (
          <Weg hervor data-hilfe-weg="nita">
            {/* Bild und Satz nebeneinander: Nita stellt sich vor, ohne eigene Titelzeile. */}
            <div className="flex items-start gap-3">
              <img src={NITA_BILD} alt="" width="48" height="48" decoding="async" className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-home-mint/60" />
              <p className="min-w-0 text-base leading-6 text-home-midnight"><span className="sr-only">{TEXTE.nita.titel}: </span>{teile.nitaAntrag ? TEXTE.nita.antragText : TEXTE.nita.fragenText}</p>
            </div>
            {teile.nitaAntrag && (
              <>
                <a href={nitaAntragLink(sparte)} target="_blank" rel="noopener noreferrer" data-zaehler-ignorieren="" onClick={() => hilfe.zaehleKanal('nita')} className={buttonClass('primary', 'mt-3 w-full')} data-hilfe-nita-antrag="">
                  {TEXTE.nita.antragKnopf}<NeuerTab />
                </a>
              </>
            )}
            {teile.nitaFragen && (
              <>
                <button type="button" onClick={() => { hilfe.zaehleKanal('nita'); hilfe.nitaFragen(); }} className={buttonClass(teile.nitaAntrag ? 'secondary' : 'primary', 'mt-3 w-full')} data-hilfe-nita-fragen="">
                  {TEXTE.nita.fragenKnopf}
                </button>
              </>
            )}
          </Weg>
        )}
        {teile.rueckruf && (
          <Weg titel={TEXTE.rueckruf.titel} text={TEXTE.rueckruf.text} data-hilfe-weg="rueckruf">
            {rueckrufOffen
              ? <RueckrufFormular hilfe={hilfe} />
              : <button type="button" onClick={() => setRueckrufOffen(true)} aria-expanded={false} className={buttonClass('secondary', 'mt-3 w-full')} data-hilfe-rueckruf-oeffnen="">{TEXTE.rueckruf.oeffnen}</button>}
          </Weg>
        )}
        <Weg titel={TEXTE.termin.titel} text={TEXTE.termin.text} data-hilfe-weg="termin">
          <a href={HILFE_TERMIN_LINK} target="_blank" rel="noopener noreferrer" data-zaehler-ignorieren="" onClick={() => hilfe.zaehleKanal('termin')} className={buttonClass('secondary', 'mt-3 w-full')} data-hilfe-termin="">
            {TEXTE.termin.knopf}<NeuerTab />
          </a>
        </Weg>
        {teile.whatsapp && (
          <Weg titel={TEXTE.whatsapp.titel} text={TEXTE.whatsapp.text} data-hilfe-weg="whatsapp">
            <a href={HEALIO_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-zaehler-ignorieren="" onClick={() => hilfe.zaehleKanal('whatsapp')} className={buttonClass('secondary', 'mt-3 w-full')} data-hilfe-whatsapp="">
              {TEXTE.whatsapp.titel}<NeuerTab />
            </a>
          </Weg>
        )}
      </ul>
      <button type="button" onClick={onClose} className={cx(FOKUS, 'mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-full font-display text-base font-extrabold text-emerald-800 underline underline-offset-4')} data-hilfe-zurueck="">
        {TEXTE.fenster.zurueck}
      </button>
    </Blatt>
  );
}

// „Dein Antrag ist noch nicht abgeschickt“: an Ausgängen der Seite (mitGehen) oder beim Verlassen nach oben (ohne Gehen).
export function VerlassenFenster({
  mitGehen, onWeiter, onHilfe, onGehen,
}) {
  return (
    <Blatt titel={TEXTE.verlassen.titel} onClose={onWeiter} kennung="verlassen">
      <p className="mt-3 text-base leading-6 text-home-midnight">{TEXTE.verlassen.text}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={onWeiter} className={buttonClass('primary', 'w-full')} data-verlassen-weiter="">{TEXTE.verlassen.weiter}</button>
        <button type="button" onClick={onHilfe} className={buttonClass('secondary', 'w-full')} data-verlassen-hilfe="">{TEXTE.verlassen.hilfe}</button>
      </div>
      {mitGehen && (
        <button type="button" onClick={onGehen} className={cx(FOKUS, 'mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full font-semibold text-home-slate underline underline-offset-4')} data-verlassen-gehen="">
          {TEXTE.verlassen.gehen}
        </button>
      )}
    </Blatt>
  );
}
