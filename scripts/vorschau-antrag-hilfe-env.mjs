// Umgebung der Vorschau der Hilfe im Antrag (02.12.2026). Die VITE_-Werte wirken nur im Entwicklungsbetrieb (vite),
// im Produktionsbau nie (scripts/check-antrag-hilfe.mjs).
export const API = 'http://127.0.0.1:8842';
export const SEITE = 'http://127.0.0.1:3078';

export const VORSCHAU_ENV = Object.freeze({
  VITE_ANTRAG_API: `${API}/antrag/api`,
  VITE_ANTRAG_GESPRAECH_API: `${API}/nita/antrag`,
  VITE_ANFRAGEN_ZENTRALE_URL: 'aus',
  VITE_ANTRAGSMASKE: '1',
  VITE_ANTRAGSWAHL: '1',
  VITE_ANTRAGSMASKE_UKV_ZAHN: '1',
  VITE_ANTRAG_TELEFON: '0',
  VITE_ANTRAG_HILFE: '1',
  VITE_ANTRAG_HILFE_TEILE: '1',
  VITE_ANTRAG_HILFE_NITA_ANTRAG: 'ambulant',
  VITE_ANTRAG_HILFE_RUECKRUF_ATTRAPPE: `${API}/hilfe/rueckruf`,
});

