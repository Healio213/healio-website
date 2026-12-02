// Vorschau der Hilfe im Antrag (02.12.2026): Attrappe des Antragsdienstes auf 8842 und Vite auf 3078, alle Schalter
// der Hilfe über VITE_-Werte an (wirken nur im Entwicklungsbetrieb). Nichts geht an voice-pilot.healio.de, EmailJS oder
// die Anfragen-Zentrale: Antrag, Beitrag und Rückruf laufen gegen die Attrappe, das Antragsgespräch zeigt auf die
// Attrappe, Nitas Sprachverbindung startet außerhalb von healio.de nie.
//
// Aufruf: node scripts/vorschau-antrag-hilfe.mjs   (Strg+C beendet beide)
// Dann: http://127.0.0.1:3078/antrag/ambulant, /antrag/stationaer, /antrag/zahn
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { API, SEITE, VORSCHAU_ENV } from './vorschau-antrag-hilfe-env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');


const kinder = [
  spawn(process.execPath, ['scripts/antrag-selbst-mock.mjs'], {
    cwd: ROOT, env: { ...process.env, ANTRAG_SELBST_MOCK_PORT: '8842', ANTRAG_ERLAUBTE_HERKUNFT: SEITE }, stdio: 'inherit',
  }),
  spawn(path.join(ROOT, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', '3078', '--strictPort'], {
    cwd: ROOT, env: { ...process.env, ...VORSCHAU_ENV }, stdio: 'inherit',
  }),
];
const ende = () => { kinder.forEach((kind) => { try { kind.kill('SIGTERM'); } catch { /* schon weg */ } }); process.exit(0); };
process.on('SIGINT', ende);
process.on('SIGTERM', ende);
kinder.forEach((kind) => kind.on('exit', ende));
console.log(`Vorschau: ${SEITE}/antrag/ambulant  (Attrappe ${API})`);
