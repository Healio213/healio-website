begin;

-- ---------------------------------------------------------------------------
-- Anonymer Zähler: Seitenaufrufe (public.anonyme_zaehler)
--
-- Stand: 16.12.2026, FERTIG, NICHT AUSGEFÜHRT. Einspielen nur nach Franks Go, im
-- Projekt „HEALIO Production“ (ttgxhvrxepkrjrvmxcsq), VOR dem Ausrollen des
-- Website-Commits (sonst lehnt die Datenbank das neue Ereignis ab; api/zaehler.js
-- antwortet trotzdem 204, die Seite merkt nichts, es gehen nur Zählungen verloren).
-- Legt KEINE neue Tabelle an: ergänzt an public.anonyme_zaehler das Ereignis
-- seitenaufruf in den Prüfungen und in der Einfügeregel für anon (vollständig neu
-- geschrieben, alle bisherigen Ereignisse bleiben erhalten). Spalten, Rechte (nur
-- insert für anon), Zeilensicherheit und Löschfrist (pg_cron, 25 Monate) bleiben
-- unverändert.
--
-- Voraussetzung: 2026-11-02, 2026-11-10, 2026-11-12 und 2026-12-02 sind eingespielt
-- (seit 03.12.2026). Mehrfach gefahrlos ausführbar.
--
-- Neues Ereignis (shared/anonyme-zaehler.js):
--   seitenaufruf   von_pfad = eine von elf festen Seiten (Startseite, /ambulant, /zahn, /stationaer,
--                  /kassenbonus, /schwangerschaft, /hebammen, /partner, /antrag/ambulant, /antrag/zahn,
--                  /antrag/stationaer), ziel leer. Eine Zeile je Seitenwechsel, nur Datum, Pfad, mobil/desktop.
--
-- Was bewusst fehlt: Kennung, IP, Uhrzeit, Browserkennung, Referrer, Suchteil, Person.
-- ---------------------------------------------------------------------------

alter table public.anonyme_zaehler
  drop constraint if exists anonyme_zaehler_ereignis_check;
alter table public.anonyme_zaehler
  add constraint anonyme_zaehler_ereignis_check
    check (ereignis in (
      'leistungsweg_klick', 'sdk_klick', 'kurzcheck_abgeschickt', 'versicherer_klick', 'antragsweg',
      'antrag_schritt', 'antrag_fehler', 'kurzcheck_begonnen', 'formular_begonnen', 'termin_klick', 'antrag_hilfe_klick',
      'seitenaufruf'));

-- Ziel ist leer bei sdk_klick, formular_begonnen, termin_klick und seitenaufruf, sonst gefüllt.
alter table public.anonyme_zaehler
  drop constraint if exists anonyme_zaehler_ziel_passt_check;
alter table public.anonyme_zaehler
  add constraint anonyme_zaehler_ziel_passt_check
    check ((ereignis in ('sdk_klick', 'formular_begonnen', 'termin_klick', 'seitenaufruf')) = (ziel is null));

alter table public.anonyme_zaehler
  drop constraint if exists anonyme_zaehler_ziel_liste_check;
alter table public.anonyme_zaehler
  add constraint anonyme_zaehler_ziel_liste_check
    check (
      (ereignis in ('sdk_klick', 'formular_begonnen', 'termin_klick', 'seitenaufruf') and ziel is null)
      or (ereignis in ('kurzcheck_abgeschickt', 'kurzcheck_begonnen') and ziel in ('naturheilkunde', 'schwangerschaft'))
      or (ereignis = 'versicherer_klick' and ziel in ('bayerische', 'ukv'))
      or (ereignis = 'antragsweg' and ziel in ('ambulant-gezeigt', 'ambulant-allein', 'ambulant-telefon', 'zahn-gezeigt', 'zahn-allein', 'zahn-telefon', 'stationaer-gezeigt', 'stationaer-allein', 'stationaer-telefon'))
      or (ereignis = 'antrag_schritt' and ziel ~ '^(ambulant|zahn|stationaer)-s([1-9]|1[0-2])$')
      or (ereignis = 'antrag_hilfe_klick' and ziel ~ '^(ambulant|zahn|stationaer)-(oeffnen|nita|gespraech|whatsapp|rueckruf|termin)$')
      or (ereignis = 'antrag_fehler' and ziel in ('ambulant', 'zahn', 'stationaer'))
      or (ereignis = 'leistungsweg_klick' and ziel in (
        '/ambulant', '/ambulant/osteopathie', '/zahn', '/zahn/behandlung-steht-an', '/stationaer', '/schwangerschaft', '/schwangerschaft/baby-geplant', '/leistungen',
        '/en/outpatient', '/en/dental', '/en/inpatient', '/en/services'))
    );

-- Seitenaufruf nur für die festen Seiten (Pfad aus der Liste, nichts anderes).
alter table public.anonyme_zaehler
  drop constraint if exists anonyme_zaehler_seitenaufruf_pfad_check;
alter table public.anonyme_zaehler
  add constraint anonyme_zaehler_seitenaufruf_pfad_check
    check (ereignis <> 'seitenaufruf' or von_pfad in (
      '/', '/ambulant', '/zahn', '/stationaer', '/kassenbonus', '/schwangerschaft', '/hebammen', '/partner',
      '/antrag/ambulant', '/antrag/zahn', '/antrag/stationaer'));

comment on table public.anonyme_zaehler is
  'Anonymer Zähler ohne Cookies für healio.de: nur Datum, Ereignis (leistungsweg_klick, sdk_klick, kurzcheck_abgeschickt, versicherer_klick, antragsweg, antrag_schritt, antrag_fehler, kurzcheck_begonnen, formular_begonnen, termin_klick, antrag_hilfe_klick, seitenaufruf), Pfad, Ziel und mobil/desktop. Keine IP, keine Uhrzeit, keine Kennung. Einfügen nur über api/zaehler.js mit dem öffentlichen Schlüssel, Lesen nur im Dashboard. Löschung nach 25 Monaten (pg_cron anonyme-zaehler-loeschfrist).';

drop policy if exists anonyme_zaehler_anon_insert on public.anonyme_zaehler;
create policy anonyme_zaehler_anon_insert on public.anonyme_zaehler
  for insert to anon
  with check (
    tag = current_date
    and ereignis in (
      'leistungsweg_klick', 'sdk_klick', 'kurzcheck_abgeschickt', 'versicherer_klick', 'antragsweg',
      'antrag_schritt', 'antrag_fehler', 'kurzcheck_begonnen', 'formular_begonnen', 'termin_klick', 'antrag_hilfe_klick',
      'seitenaufruf')
    and von_pfad ~ '^[a-z0-9/-]{1,160}$'
    and (ziel is null or ziel ~ '^[a-z0-9/-]{1,160}$')
    and geraet in ('mobil', 'desktop')
    and ((ereignis in ('sdk_klick', 'formular_begonnen', 'termin_klick', 'seitenaufruf')) = (ziel is null))
  );

commit;

-- ---------------------------------------------------------------------------
-- Schritt 0, vor dem Einspielen (nur lesen):
--   select pg_get_constraintdef(oid) from pg_constraint
--    where conname = 'anonyme_zaehler_ereignis_check';                  -- erwartet: enthält antrag_hilfe_klick
-- Prüfung nach dem Einspielen (nur lesen):
--   select conname, pg_get_constraintdef(oid) from pg_constraint
--    where conrelid = 'public.anonyme_zaehler'::regclass order by conname;
--   select polname, pg_get_expr(polwithcheck, polrelid) from pg_policy
--    where polrelid = 'public.anonyme_zaehler'::regclass;               -- erwartet: anon_insert mit seitenaufruf
-- Auswertung (Summen, nie Einzelzeilen weitergeben):
--   select von_pfad, geraet, count(*) from public.anonyme_zaehler
--    where tag >= current_date - 7 and ereignis = 'seitenaufruf' group by 1, 2 order by 1, 2;
-- ---------------------------------------------------------------------------
