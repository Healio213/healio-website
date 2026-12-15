// Jeder Schlüssel, der in src/ per getPath('...') aufgerufen wird, muss in der deutschen
// Routenliste stehen. Sonst fällt der Link still auf die Startseite zurück
// (Fund 15.12.2026: getPath('schwangerschaft') im Bonusrechner).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { routeMap } from '../src/hooks/useLanguage.js';

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(jsx?|mjs)$/.test(name)) files.push(p);
  }
};
walk('src');

const missing = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/getPath\(\s*['"]([\w-]+)['"]\s*\)/g)) {
    if (!routeMap.de[m[1]]) missing.push(`${file}: getPath('${m[1]}')`);
  }
}
if (routeMap.de.schwangerschaft !== '/schwangerschaft') missing.push("routeMap.de.schwangerschaft muss '/schwangerschaft' sein");
if (missing.length) {
  console.error('Fehlende Routenschlüssel:\n' + [...new Set(missing)].join('\n'));
  process.exit(1);
}
console.log('Route-Keys-Vertrag erfüllt: alle getPath-Schlüssel stehen in der Routenliste.');
