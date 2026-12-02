// Basis für „alle Schalter aus = wie vorher“ (02.12.2026): der Stand direkt unter dem ersten eigenen Commit der Hilfe
// im Antrag. Überschreibbar mit HILFE_BASIS=<commit>. Genutzt von check-antrag-hilfe-vergleich.mjs und
// check-antragsmaske-kleinfehler.mjs (Datum alt gegen neu).
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ERSTER_HILFE_COMMIT = 'Hilfe im Antrag: Hilfe-Knopf im Kopf';

export function hilfeBasis() {
  if (process.env.HILFE_BASIS) return process.env.HILFE_BASIS;
  const zeilen = execFileSync('git', ['log', '--format=%H %s'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim().split('\n');
  const erster = zeilen.find((zeile) => zeile.slice(41).startsWith(ERSTER_HILFE_COMMIT));
  if (!erster) throw new Error(`Erster Hilfe-Commit „${ERSTER_HILFE_COMMIT}“ nicht gefunden; HILFE_BASIS setzen.`);
  return execFileSync('git', ['rev-parse', '--short', `${erster.slice(0, 40)}^`], { cwd: ROOT, encoding: 'utf8' }).trim();
}
