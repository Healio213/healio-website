import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { HEALIO_WHATSAPP_URL } from '@/config/contactChannels';
import { useLanguage } from '@/hooks/useLanguage';
import { trackEvent } from '@/lib/analytics';

// Weg-Karten und seitlich wischbare Tabellen in Ratgeber und Blog, die der Kreis am Handy nicht verdecken darf
// (Ratgeber-Analyse 17.12.2026: der Kreis lag über dem Pfeil der Weg-Karte).
const WEG_KARTEN = '[data-leistungsweg], [data-ratgeber-path], [data-ratgeber-quick] a, [data-ratgeber-internal-cta], [data-ratgeber-rechner] a, .blog-tabelle, [data-ratgeber-wischtabelle]';
// Höhe der Zone am unteren Rand, in der der Kreis sitzt (48 px plus Abstand).
const KREIS_ZONE_PX = 88;

// Solange eine Weg-Karte unten durch die Zone des Kreises läuft, tritt der
// Kreis zurück. Nur auf Ratgeber- und Blogseiten und nur am Handy (CSS).
const useWegKarteUnten = (aktiv) => {
  const [verdeckt, setVerdeckt] = useState(false);
  useEffect(() => {
    if (!aktiv || typeof window === 'undefined' || typeof IntersectionObserver !== 'function') {
      setVerdeckt(false);
      return undefined;
    }
    const sichtbar = new Set();
    let beobachter = null;
    const neu = () => {
      beobachter?.disconnect();
      sichtbar.clear();
      beobachter = new IntersectionObserver((eintraege) => {
        eintraege.forEach((eintrag) => {
          if (eintrag.isIntersecting) sichtbar.add(eintrag.target);
          else sichtbar.delete(eintrag.target);
        });
        setVerdeckt(sichtbar.size > 0);
      }, { rootMargin: `-${Math.max(0, window.innerHeight - KREIS_ZONE_PX)}px 0px 0px 0px` });
      document.querySelectorAll(WEG_KARTEN).forEach((karte) => beobachter.observe(karte));
    };
    neu();
    // Artikel laden nach: neue Karten mitbeobachten, gebündelt.
    let zeitgeber = null;
    const aenderung = new MutationObserver(() => {
      window.clearTimeout(zeitgeber);
      zeitgeber = window.setTimeout(neu, 250);
    });
    aenderung.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', neu);
    return () => {
      window.clearTimeout(zeitgeber);
      aenderung.disconnect();
      beobachter?.disconnect();
      window.removeEventListener('resize', neu);
      setVerdeckt(false);
    };
  }, [aktiv]);
  return verdeckt;
};

const WhatsAppContactButton = () => {
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  const isAmbulant = pathname === '/ambulant' || pathname === '/en/outpatient';
  const isArtikel = /^\/(?:ratgeber|blog|en\/blog)\//.test(pathname);
  const wegKarteUnten = useWegKarteUnten(isArtikel);
  const ariaLabel = lang === 'en'
    ? 'Open WhatsApp chat with Healio (new tab)'
    : 'WhatsApp-Chat mit Healio öffnen (neuer Tab)';

  return (
    <>
      <style>{`
        /* Experiment Handy-Conversion 10/2026: Unter md etwas kleiner (48 px statt
           56 px) und näher an der Ecke, damit er weniger Text und Kartenränder
           überdeckt. Ab md (768 px) bleiben Größe und Lage wie zuvor. */
        .healio-whatsapp-floating {
          position: fixed;
          right: max(0.5rem, env(safe-area-inset-right));
          bottom: calc(0.75rem + env(safe-area-inset-bottom));
          z-index: 80;
          transition: opacity 180ms ease, transform 180ms ease, visibility 180ms ease;
        }
        .healio-whatsapp-floating--ambulant {
          bottom: calc(5rem + env(safe-area-inset-bottom));
        }
        html.healio-consent-ui-active .healio-whatsapp-floating,
        html.healio-mobile-menu-active .healio-whatsapp-floating {
          opacity: 0;
          pointer-events: none;
          visibility: hidden;
          transform: translateY(0.5rem);
        }
        @media (max-width: 767px) {
          .healio-whatsapp-floating.healio-whatsapp-floating--zurueck {
            opacity: 0;
            pointer-events: none;
            visibility: hidden;
            transform: translateY(0.5rem);
            /* Sofort weg, ohne Überblendung: Läuft die Seite im Hintergrund oder
               pausiert ihre Animationen, bliebe der Kreis sonst mitten im
               Übergang sichtbar über der Tabelle. */
            transition: none;
          }
        }
        @media (min-width: 768px) {
          .healio-whatsapp-floating,
          .healio-whatsapp-floating--ambulant {
            right: max(1.5rem, env(safe-area-inset-right));
            bottom: calc(1.5rem + env(safe-area-inset-bottom));
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .healio-whatsapp-floating {
            transition: none;
          }
        }
        @media print {
          .healio-whatsapp-floating {
            display: none !important;
          }
        }
      `}</style>

      <a
        href={HEALIO_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-healio-whatsapp="floating"
        onClick={() => trackEvent('whatsapp_contact_click', {
          component: 'whatsapp',
          destination: 'whatsapp',
          placement: 'floating',
        })}
        className={`healio-whatsapp-floating ${isAmbulant ? 'healio-whatsapp-floating--ambulant' : ''} ${wegKarteUnten ? 'healio-whatsapp-floating--zurueck' : ''} group inline-flex h-12 w-12 md:h-14 md:w-14 items-center justify-center rounded-full border border-white/20 bg-[#075E54] p-0 text-white shadow-[0_10px_30px_rgba(2,44,39,0.28)] transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#064E47] hover:shadow-[0_12px_34px_rgba(2,44,39,0.34)] active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075E54] motion-reduce:transform-none motion-reduce:transition-none`}
        aria-label={ariaLabel}
        title={ariaLabel}
      >
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-[#064E47]" aria-hidden="true">
          <MessageCircle className="h-[21px] w-[21px]" strokeWidth={2.4} />
        </span>
      </a>
    </>
  );
};

export default WhatsAppContactButton;
