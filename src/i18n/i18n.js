import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { istIkkBonus2027 } from '@/lib/ikkBonusStand';
import { IKK_BONUS_2027_TEXTE } from '@/i18n/ikkBonus2027';

import deCommon from './locales/de/common.json';
import enCommon from './locales/en/common.json';

// Navigation und Kontaktknöpfe liegen außerhalb der Seiten-Suspense. Ihr
// kleiner gemeinsamer Namensraum bleibt sofort verfügbar; die übrigen
// Übersetzungen lädt useTranslation erst für die tatsächlich besuchte Seite.
const localeLoaders = import.meta.glob('./locales/*/*.json');
const initialLanguage = typeof window !== 'undefined' && window.location.pathname.startsWith('/en')
  ? 'en'
  : 'de';

// Ab 01.01.2027 gelten die IKK-Bonuswerte des 81. Satzungsnachtrags; die
// Teilbäume aus ikkBonus2027.js ersetzen dann die Texte von 2026, sowohl im
// sofort gebündelten Namensraum common als auch in jedem nachgeladenen.
const mitTexten = (basis, ueberschreibung) => {
  if (typeof ueberschreibung !== 'object' || ueberschreibung === null) return ueberschreibung;
  const ziel = Array.isArray(basis) ? [...basis] : { ...basis };
  Object.entries(ueberschreibung).forEach(([schluessel, wert]) => {
    ziel[schluessel] = mitTexten(basis?.[schluessel], wert);
  });
  return ziel;
};

const mitIkkTexten = (language, namespace, texte) => {
  const teilbaum = istIkkBonus2027() ? IKK_BONUS_2027_TEXTE[language]?.[namespace] : undefined;
  return teilbaum ? mitTexten(texte, teilbaum) : texte;
};

const localeBackend = {
  type: 'backend',
  read(language, namespace, callback) {
    const load = localeLoaders[`./locales/${language}/${namespace}.json`];
    if (!load) {
      callback(new Error(`Unknown translation namespace: ${language}/${namespace}`), false);
      return;
    }

    load().then(
      (module) => callback(null, mitIkkTexten(language, namespace, module.default)),
      (error) => callback(error, false),
    );
  },
};

i18n
  .use(localeBackend)
  .use(initReactI18next)
  .init({
    resources: {
      de: { common: mitIkkTexten('de', 'common', deCommon) },
      en: { common: mitIkkTexten('en', 'common', enCommon) },
    },
    partialBundledLanguages: true,
    ns: ['common'],
    lng: initialLanguage,
    fallbackLng: 'de',
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
