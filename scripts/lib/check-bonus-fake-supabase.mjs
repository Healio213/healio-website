/**
 * Nachbildung der Datenbankfunktionen aus
 * docs/supabase/2026-12-09_check_bonus_eintragungen.sql für Tests und den
 * lokalen Durchlauf. Hält alles im Arbeitsspeicher und spricht dieselbe
 * Schnittstelle wie Supabase (POST /rest/v1/rpc/<name>). Jede Abweichung vom
 * SQL ist ein Fehler in dieser Datei; die SQL-Datei bleibt maßgeblich.
 */

import crypto from 'node:crypto';

const sha256Hex = (wert) => crypto.createHash('sha256').update(wert).digest('hex');
const tagBerlin = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date(ms));
const tageZwischen = (von, bis) => Math.round((Date.parse(tagBerlin(bis)) - Date.parse(tagBerlin(von))) / 86400000);
const PLAN = { 2: 1, 3: 2, 4: 3, 5: 5 };
const H = 3600000;

export const createFakeSupabase = ({ token, now = Date.now, url = 'https://fake.supabase.test' } = {}) => {
  const eintraege = new Map();
  const nachweise = new Map();
  const sperrliste = new Map();
  const versuche = [];
  // Nur für Tests: lässt die nächsten n Aufrufe dieser Funktion scheitern.
  const stoerungen = new Map();
  const aufrufe = [];

  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const fehler = (status, message) => json(status, { message });
  const gesperrt = (email) => sperrliste.has(sha256Hex(String(email).trim().toLowerCase()));
  const frist = (ms) => Date.UTC(new Date(ms).getUTCFullYear() + 4, 0, 1);

  const funktionen = {
    check_bonus_eintragen: ({ p_eintrag: e }) => {
      // Bremse wie private.check_bonus_bremse: jeder Versuch zählt.
      const frisch = versuche.filter((v) => v.am > now() - 600000);
      if (frisch.length >= 2000 || (e.ip_hash && frisch.filter((v) => v.ip_hash === e.ip_hash).length >= 5)) {
        throw Object.assign(new Error('check_bonus_rate_limited'), { status: 400 });
      }
      if (e.ip_hash) versuche.push({ ip_hash: e.ip_hash, am: now() });
      const email = String(e.email).trim().toLowerCase();
      if (gesperrt(email)) return { senden: false, id: null };
      const bestehend = [...eintraege.values()].find((row) => row.email === email);
      if (!bestehend) {
        const id = e.id || crypto.randomUUID();
        eintraege.set(id, {
          id, created_at: now(), first_name: e.first_name.trim(), email, serie: e.serie,
          einwilligung_fassung: e.einwilligung_fassung, einwilligung_am: now(),
          zuschuss: e.zuschuss, jahresbeitrag: e.jahresbeitrag, geldbonus: e.geldbonus,
          utm: e.utm ?? null, ip_hash: e.ip_hash ?? null,
          bestaetigung_sha256: e.bestaetigung_sha256, bestaetigung_bis: now() + 48 * H,
          bestaetigung_gesendet_am: null, bestaetigungen_gesendet: 0,
          bestaetigt_am: null, serie_stand: 0, serie_letzte_am: null, versand_seit: null, versand_versuche: 0,
        });
        return { senden: true, id };
      }
      if (bestehend.bestaetigt_am !== null) return { senden: false, id: null };
      if ((bestehend.bestaetigungen_gesendet >= 3 && bestehend.bestaetigung_gesendet_am > now() - 24 * H)
        || (bestehend.bestaetigung_gesendet_am !== null && bestehend.bestaetigung_gesendet_am > now() - 600000)) {
        return { senden: false, id: null };
      }
      if (bestehend.bestaetigungen_gesendet >= 3) bestehend.bestaetigungen_gesendet = 0;
      Object.assign(bestehend, {
        first_name: e.first_name.trim(), serie: e.serie, einwilligung_fassung: e.einwilligung_fassung, einwilligung_am: now(),
        zuschuss: e.zuschuss, jahresbeitrag: e.jahresbeitrag, geldbonus: e.geldbonus, utm: e.utm ?? null,
        bestaetigung_sha256: e.bestaetigung_sha256, bestaetigung_bis: now() + 48 * H,
      });
      return { senden: true, id: bestehend.id };
    },

    check_bonus_bestaetigung_vermerken: ({ p_id, p_ok }) => {
      const row = eintraege.get(p_id);
      if (p_ok && row && row.bestaetigt_am === null) {
        row.bestaetigung_gesendet_am = now();
        row.bestaetigungen_gesendet = Math.min(row.bestaetigungen_gesendet + 1, 10);
      }
      return null;
    },

    check_bonus_bestaetigen: ({ p_bestaetigung_sha256: hash }) => {
      if (!/^[0-9a-f]{64}$/.test(String(hash))) return { ok: false };
      const row = [...eintraege.values()].find((r) => r.bestaetigung_sha256 === hash);
      if (!row) {
        const benutzt = [...eintraege.values()].some((r) => r.bestaetigung_verbraucht_sha256 === hash && r.bestaetigung_bis >= now());
        return benutzt ? { ok: true, neu: false } : { ok: false };
      }
      if (gesperrt(row.email)) return { ok: false };
      if (row.bestaetigung_bis < now()) return { ok: false, abgelaufen: true };
      row.bestaetigt_am = now();
      row.bestaetigung_verbraucht_sha256 = row.bestaetigung_sha256;
      row.bestaetigung_sha256 = null;
      if (!nachweise.has(row.id)) {
        nachweise.set(row.id, {
          eintrag_id: row.id, email: row.email, einwilligung_fassung: row.einwilligung_fassung, serie: row.serie,
          eingetragen_am: row.einwilligung_am, bestaetigt_am: now(), letzte_mail_am: null, widerrufen_am: null, delete_after: frist(now()),
        });
      }
      return {
        ok: true, neu: true, id: row.id, first_name: row.first_name, email: row.email,
        zuschuss: row.zuschuss, jahresbeitrag: row.jahresbeitrag, geldbonus: row.geldbonus, mail_1_offen: row.serie_stand === 0,
      };
    },

    check_bonus_reservieren: ({ p_id, p_nr }) => {
      const row = eintraege.get(p_id);
      if (!row || row.serie_stand !== p_nr - 1 || row.bestaetigt_am === null || row.bestaetigt_am <= now() - 60 * 24 * H
        || !(p_nr === 1 || row.serie) || (row.versand_seit !== null && row.versand_seit >= now() - H)
        || row.versand_versuche >= 5 || gesperrt(row.email)) return false;
      row.versand_seit = now();
      row.versand_versuche += 1;
      return true;
    },

    check_bonus_freigeben: ({ p_id, p_nr }) => {
      const row = eintraege.get(p_id);
      if (row && row.serie_stand === p_nr - 1) row.versand_seit = null;
      return null;
    },

    check_bonus_mail_vermerken: ({ p_id, p_nr }) => {
      const row = eintraege.get(p_id);
      if (!row || row.serie_stand !== p_nr - 1 || row.bestaetigt_am === null || !(p_nr === 1 || row.serie)) return false;
      row.serie_stand = p_nr;
      row.serie_letzte_am = now();
      row.versand_seit = null;
      row.versand_versuche = 0;
      const nachweis = nachweise.get(p_id);
      if (nachweis) { nachweis.letzte_mail_am = now(); nachweis.delete_after = frist(now()); }
      return true;
    },

    check_bonus_faellige: ({ p_grenze }) => [...eintraege.values()]
      .filter((e) => e.bestaetigt_am !== null && e.bestaetigt_am > now() - 60 * 24 * H && e.versand_versuche < 5
        && (e.versand_seit === null || e.versand_seit < now() - H) && !gesperrt(e.email))
      .filter((e) => e.serie_stand === 0 || (
        e.serie && e.serie_stand >= 1 && e.serie_stand <= 4
        && e.serie_letzte_am < now() - 12 * H
        && tageZwischen(e.bestaetigt_am, now()) >= PLAN[e.serie_stand + 1]
      ))
      .sort((a, b) => a.bestaetigt_am - b.bestaetigt_am)
      .slice(0, Math.min(Math.max(p_grenze, 1), 200))
      .map((e) => ({
        id: e.id, first_name: e.first_name, email: e.email, nr: e.serie_stand + 1,
        zuschuss: e.zuschuss, jahresbeitrag: e.jahresbeitrag, geldbonus: e.geldbonus,
      })),

    check_bonus_abmelden: ({ p_id }) => {
      let email = eintraege.get(p_id)?.email ?? null;
      eintraege.delete(p_id);
      if (!email) email = nachweise.get(p_id)?.email ?? null;
      if (!email) return null;
      const hash = sha256Hex(email);
      if (!sperrliste.has(hash)) sperrliste.set(hash, { grund: 'abmeldung', eingetragen_am: now() });
      const nachweis = nachweise.get(p_id);
      if (nachweis) { nachweis.widerrufen_am = nachweis.widerrufen_am ?? now(); nachweis.delete_after = frist(now()); }
      return null;
    },
  };

  const fetchImpl = async (adresse, optionen = {}) => {
    const pfad = String(adresse);
    if (!pfad.startsWith(`${url}/rest/v1/rpc/`)) throw new Error(`unerwartete Adresse: ${pfad}`);
    const name = pfad.slice(`${url}/rest/v1/rpc/`.length);
    const args = JSON.parse(optionen.body || '{}');
    aufrufe.push({ name, args });
    if (args.p_token !== token) return fehler(401, 'check_bonus_forbidden');
    if ((stoerungen.get(name) || 0) > 0) { stoerungen.set(name, stoerungen.get(name) - 1); return fehler(500, 'gestoert'); }
    const funktion = funktionen[name];
    if (!funktion) return fehler(404, 'unknown_function');
    try {
      return json(200, funktion(args));
    } catch (error) {
      return fehler(error.status || 500, error.message);
    }
  };

  // Löschlauf wie private.purge_check_bonus().
  const loeschlauf = () => {
    for (const [id, e] of eintraege) {
      if (e.bestaetigt_am === null && e.created_at < now() - 7 * 24 * H) eintraege.delete(id);
      else if (e.bestaetigt_am !== null && e.serie_letzte_am !== null && e.serie_letzte_am < now() - 30 * 24 * H
        && (e.serie_stand === 5 || (!e.serie && e.serie_stand >= 1))) eintraege.delete(id);
      else if (e.bestaetigt_am !== null && e.bestaetigt_am < now() - 60 * 24 * H) eintraege.delete(id);
      else if ((e.bestaetigung_sha256 || e.bestaetigung_verbraucht_sha256) && e.bestaetigung_bis < now()) {
        e.bestaetigung_sha256 = null;
        e.bestaetigung_verbraucht_sha256 = null;
      }
    }
    // private.purge_check_bonus_nachweise
    for (const [id, n] of nachweise) if (n.delete_after < now()) nachweise.delete(id);
  };

  return { url, fetchImpl, eintraege, nachweise, sperrliste, versuche, stoerungen, aufrufe, loeschlauf };
};
