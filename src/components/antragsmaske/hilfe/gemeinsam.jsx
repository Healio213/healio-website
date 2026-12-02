import React, { useEffect, useId, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { FOKUS, cx } from '@/components/antrag/ui';

// Gemeinsame Bausteine der nachgeladenen Hilfe-Teile (02.12.2026, vierte Runde). Nur der Rahmen bindet diese Datei ein
// und reicht sie weiter (sie landet so in seinem Baustein). Fenster, Nita und Teile greifen nie aufeinander zu.

export function NeuerTabZeichen() {
  return (
    <>
      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" data-neuer-tab-zeichen="" />
      <span className="sr-only"> (öffnet in neuem Tab)</span>
    </>
  );
}

const BLATT_STIL = `
.healio-hilfe-blatt { margin: auto auto 0; width: 100%; max-width: 100%; max-height: calc(100dvh - 1.5rem); padding: 0; border: 0;
  border-radius: 1.75rem 1.75rem 0 0; background: #fff; color: #07111f; overflow: hidden; box-shadow: 0 -24px 60px -20px rgba(7,17,31,.45); }
.healio-hilfe-blatt::backdrop { background: rgba(7,17,31,.45); }
.healio-hilfe-blatt[open] { display: flex; flex-direction: column; animation: healio-hilfe-hoch 240ms cubic-bezier(.2,.8,.2,1); }
.healio-hilfe-kopfzeile { flex: none; padding: 1rem 1rem .75rem; border-bottom: 1px solid rgba(7,17,31,.08); }
.healio-hilfe-innen { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 1rem 1rem max(1rem, env(safe-area-inset-bottom)); }
@media (min-width: 640px) {
  .healio-hilfe-blatt { margin: auto; width: min(34rem, calc(100vw - 3rem)); max-height: calc(100dvh - 2rem); border-radius: 1.75rem; }
  .healio-hilfe-blatt[open] { animation-name: healio-hilfe-auf; }
  .healio-hilfe-kopfzeile { padding: 1.25rem 1.5rem .875rem; }
  .healio-hilfe-innen { padding: 1rem 1.5rem 1.25rem; }
}
@keyframes healio-hilfe-hoch { from { transform: translateY(24px); opacity: .6; } to { transform: none; opacity: 1; } }
@keyframes healio-hilfe-auf { from { transform: scale(.97); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .healio-hilfe-blatt[open] { animation: none; } }
`;

// Echtes <dialog> mit showModal: Fokus bleibt im Fenster (erster Fokus auf der Überschrift), Escape schließt.
// daneben: Ein Tipp neben das Blatt schließt (nicht bei laufendem Gespräch mit Nita).
export function Blatt({
  titel, schliessenLabel, onClose, children, kennung, bild = null, daneben = true,
}) {
  const dialogRef = useRef(null);
  const titelRef = useRef(null);
  const titelId = useId();
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
    }
    titelRef.current?.focus({ preventScroll: true });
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
      onClick={(event) => { if (daneben && event.target === dialogRef.current) onClose(); }}
      data-hilfe-fenster={kennung}
      data-zaehler-ignorieren=""
    >
      <style>{BLATT_STIL}</style>
      <div className="healio-hilfe-kopfzeile flex items-center gap-3">
        {bild}
        <h2 id={titelId} ref={titelRef} tabIndex={-1} className="min-w-0 flex-1 font-display text-xl font-extrabold leading-tight text-home-midnight outline-none sm:text-2xl">{titel}</h2>
        <button type="button" onClick={onClose} aria-label={schliessenLabel} title={schliessenLabel} className={cx(FOKUS, '-mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-home-slate [@media(hover:hover)]:hover:bg-home-ice')} data-hilfe-schliessen="">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="healio-hilfe-innen">{children}</div>
    </dialog>
  );
}

