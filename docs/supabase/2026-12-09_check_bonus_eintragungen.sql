begin;

-- ---------------------------------------------------------------------------
-- Eintragung auf /check/bonus mit Bestätigungsmail (Double-Opt-in)
--
-- Stand: 09.12.2026. VORBEREITET, NICHT AUSGEFÜHRT. Einspielen nur nach Franks
-- Go, im Projekt „HEALIO Production“ (eu-central-1, Frankfurt), z. B. über den
-- Supabase-MCP mit apply_migration (name: check_bonus_eintragungen). Ablauf
-- und Rückweg: Healio/Marketing/funnel-vorschau-2026-12-08/EINSPIELEN-HEALIO.md.
--
-- Setzt voraus: docs/supabase/2026-10-19_kurzcheck_leads.sql ist eingespielt.
-- Der Schreibweg nutzt dieselbe Tokenprüfung (private.kurzcheck_token_valid)
-- und dasselbe KURZCHECK_INGEST_TOKEN, damit kein zweites Geheimnis entsteht.
--
-- Grundregeln:
--   * anon und authenticated haben auf keiner Tabelle Rechte (RLS + FORCE RLS,
--     keine Policy). Lesen geht nur im Supabase-Dashboard.
--   * Alles läuft über token-geschützte Funktionen. Keine Funktion verrät nach
--     außen, ob eine Adresse schon eingetragen ist; die Website antwortet immer
--     gleich.
--   * Gespeichert werden nur Vorname, Mailadresse, Häkchen für die Serie,
--     Fassung und Zeitpunkt der Einwilligung, Bestätigung, drei Beträge aus dem
--     Rechner, utm-Herkunft und Versandstand. Keine angekreuzten Aktivitäten,
--     keine IP (nur ein HMAC-Prüfwert für die Bremse, gelöscht mit dem Eintrag).
--   * Der Bestätigungsschlüssel steht nur als SHA-256 in der Tabelle, gilt 48
--     Stunden und wird nach der Bestätigung oder nach Ablauf geleert.
--   * Versand mit Reservierung: Vor jeder Mail wird der Eintrag per
--     check_bonus_reservieren für eine Stunde belegt. Nur wer reserviert hat,
--     sendet. So geht dieselbe Mail auch bei gleichzeitigen Läufen nur einmal
--     hinaus. Höchstens fünf Versuche je Mail.
--
-- Löschfristen:
--   * Unbestätigte Einträge: nach 7 Tagen (Link gilt 48 Stunden).
--   * Bestätigte Einträge: 30 Tage nach der letzten Mail der Reihe, bei
--     Abmeldung sofort, in jedem Fall 60 Tage nach der Bestätigung (auch wenn
--     eine Mail dauerhaft scheitert).
--   * Einwilligungsnachweis (private.check_bonus_nachweise, ohne Beträge und
--     ohne Herkunft): bis Ende des dritten Kalenderjahres nach der letzten
--     Verwendung (letzte Mail oder Widerruf), §§ 195, 199 BGB.
--   * Sperrliste: nur SHA-256 der Adresse, so lange Healio Mails aus dieser
--     Reihe verschickt. Ohne sie ließe sich eine Abmeldung nicht dauerhaft
--     einhalten.
-- ---------------------------------------------------------------------------

create table if not exists public.check_bonus_eintragungen (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  first_name text not null
    check (char_length(first_name) between 1 and 40),
  email text not null
    check (
      char_length(email) between 5 and 254
      and email = lower(email)
      and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),
  serie boolean not null,
  einwilligung_fassung text not null
    check (char_length(einwilligung_fassung) between 3 and 60),
  einwilligung_am timestamptz not null default now(),
  zuschuss numeric(8, 2) not null check (zuschuss between 0 and 5000),
  jahresbeitrag numeric(8, 2) not null check (jahresbeitrag between 0 and 5000),
  geldbonus numeric(8, 2) not null check (geldbonus between 0 and 5000),
  utm jsonb
    check (
      utm is null
      or (
        jsonb_typeof(utm) = 'object'
        and (utm - array['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) = '{}'::jsonb
        and pg_column_size(utm) <= 2048
      )
    ),
  ip_hash text
    check (ip_hash is null or ip_hash ~ '^[0-9a-f]{64}$'),
  bestaetigung_sha256 bytea
    check (bestaetigung_sha256 is null or octet_length(bestaetigung_sha256) = 32),
  bestaetigung_bis timestamptz,
  -- Prüfwert des schon benutzten Schlüssels, nur bis bestaetigung_bis: ein
  -- zweiter Klick zeigt „schon bestätigt“ statt „ungültig“.
  bestaetigung_verbraucht_sha256 bytea
    check (bestaetigung_verbraucht_sha256 is null or octet_length(bestaetigung_verbraucht_sha256) = 32),
  bestaetigung_gesendet_am timestamptz,
  bestaetigungen_gesendet smallint not null default 0
    check (bestaetigungen_gesendet between 0 and 10),
  bestaetigt_am timestamptz,
  serie_stand smallint not null default 0
    check (serie_stand between 0 and 5),
  serie_letzte_am timestamptz,
  -- Reservierung des nächsten Versands (check_bonus_reservieren).
  versand_seit timestamptz,
  versand_versuche smallint not null default 0
    check (versand_versuche between 0 and 20),
  constraint check_bonus_stand_braucht_bestaetigung
    check (serie_stand = 0 or bestaetigt_am is not null),
  constraint check_bonus_ohne_haekchen_nur_mail_1
    check (serie or serie_stand <= 1)
);

-- Zweiter Lauf über eine ältere Fassung dieser Datei: neue Spalten nachziehen.
alter table public.check_bonus_eintragungen
  add column if not exists bestaetigung_verbraucht_sha256 bytea
    check (bestaetigung_verbraucht_sha256 is null or octet_length(bestaetigung_verbraucht_sha256) = 32),
  add column if not exists versand_seit timestamptz,
  add column if not exists versand_versuche smallint not null default 0
    check (versand_versuche between 0 and 20);

comment on table public.check_bonus_eintragungen is
  'Eintragungen aus /check/bonus. Schreiben nur über die Funktionen check_bonus_* mit Token. Keine Aktivitäten aus dem Rechner, nur drei Beträge.';

-- Eine aktive Eintragung je Adresse. Abgemeldete Einträge werden gelöscht.
create unique index if not exists check_bonus_eintragungen_email_idx
  on public.check_bonus_eintragungen (email);
create unique index if not exists check_bonus_eintragungen_bestaetigung_idx
  on public.check_bonus_eintragungen (bestaetigung_sha256)
  where bestaetigung_sha256 is not null;
create index if not exists check_bonus_eintragungen_verbraucht_idx
  on public.check_bonus_eintragungen (bestaetigung_verbraucht_sha256)
  where bestaetigung_verbraucht_sha256 is not null;
create index if not exists check_bonus_eintragungen_ip_idx
  on public.check_bonus_eintragungen (ip_hash, created_at)
  where ip_hash is not null;

alter table public.check_bonus_eintragungen enable row level security;
alter table public.check_bonus_eintragungen force row level security;
revoke all on table public.check_bonus_eintragungen from public, anon, authenticated;
grant select, insert, update, delete on table public.check_bonus_eintragungen to service_role;

-- ---------------------------------------------------------------------------
-- Einwilligungsnachweis (Art. 7 Abs. 1 DSGVO), getrennt und ohne Beträge
-- ---------------------------------------------------------------------------

create table if not exists private.check_bonus_nachweise (
  eintrag_id uuid primary key,
  email text not null
    check (char_length(email) between 5 and 254),
  einwilligung_fassung text not null
    check (char_length(einwilligung_fassung) between 3 and 60),
  serie boolean not null,
  eingetragen_am timestamptz not null,
  bestaetigt_am timestamptz not null,
  letzte_mail_am timestamptz,
  widerrufen_am timestamptz,
  delete_after timestamptz not null
);

comment on table private.check_bonus_nachweise is
  'Nachweis: welche Adresse wann welcher Fassung zugestimmt und sie per Link bestätigt hat, letzte Mail, Widerruf. Frist bis Ende des dritten Kalenderjahres nach letzter Verwendung.';

create index if not exists check_bonus_nachweise_delete_after_idx
  on private.check_bonus_nachweise (delete_after);

alter table private.check_bonus_nachweise enable row level security;
alter table private.check_bonus_nachweise force row level security;
revoke all on table private.check_bonus_nachweise from public, anon, authenticated;
grant select, insert, update, delete on table private.check_bonus_nachweise to service_role;

-- ---------------------------------------------------------------------------
-- Sperrliste: wer sich abgemeldet hat oder gelöscht werden will, bekommt aus
-- dieser Reihe nie wieder eine Mail. Nur der SHA-256 der Adresse.
-- ---------------------------------------------------------------------------

create table if not exists private.check_bonus_sperrliste (
  email_sha256 text primary key
    check (email_sha256 ~ '^[0-9a-f]{64}$'),
  eingetragen_am timestamptz not null default now(),
  grund text not null
    check (grund in ('abmeldung', 'loeschung', 'import'))
);

alter table private.check_bonus_sperrliste enable row level security;
alter table private.check_bonus_sperrliste force row level security;
revoke all on table private.check_bonus_sperrliste from public, anon, authenticated;
grant select, insert, update, delete on table private.check_bonus_sperrliste to service_role;

create or replace function private.check_bonus_email_sha256(p_email text)
returns text
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(lower(trim(p_email)), 'UTF8')), 'hex');
$$;

revoke all on function private.check_bonus_email_sha256(text) from public, anon, authenticated;

create or replace function private.check_bonus_gesperrt(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.check_bonus_sperrliste
     where email_sha256 = private.check_bonus_email_sha256(p_email)
  );
$$;

revoke all on function private.check_bonus_gesperrt(text) from public, anon, authenticated;

create or replace function private.check_bonus_frist(p_zuletzt timestamptz)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  -- Ende des dritten Kalenderjahres nach dem Jahr der letzten Verwendung.
  select pg_catalog.date_trunc('year', p_zuletzt) + interval '4 years';
$$;

revoke all on function private.check_bonus_frist(timestamptz) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Bremse: jeder Eintragungsversuch zählt, egal ob die Adresse neu oder bekannt
-- ist (sonst verriete die Bremse, welche Adressen schon eingetragen sind).
-- Je IP-Prüfwert 5 in 10 Minuten, gesamt 2000 in 10 Minuten.
-- ---------------------------------------------------------------------------

create table if not exists private.check_bonus_versuche (
  ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  am timestamptz not null default now()
);

create index if not exists check_bonus_versuche_idx on private.check_bonus_versuche (ip_hash, am);
-- Gesamtgrenze und Löschlauf filtern nur nach Zeit.
create index if not exists check_bonus_versuche_am_idx on private.check_bonus_versuche (am);

alter table private.check_bonus_versuche enable row level security;
alter table private.check_bonus_versuche force row level security;
revoke all on table private.check_bonus_versuche from public, anon, authenticated;
grant select, insert, update, delete on table private.check_bonus_versuche to service_role;

create or replace function private.check_bonus_bremse(p_ip_hash text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Unbekannte Absenderadresse (wie beim Kurzcheck): nur die Gesamtgrenze.
  if p_ip_hash is not null and p_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'check_bonus_invalid' using errcode = '22023';
  end if;
  if (select count(*) from private.check_bonus_versuche
       where am > now() - interval '10 minutes') >= 2000
     or (p_ip_hash is not null and (select count(*) from private.check_bonus_versuche
       where ip_hash = p_ip_hash and am > now() - interval '10 minutes') >= 5) then
    raise exception 'check_bonus_rate_limited' using errcode = 'P0001';
  end if;
  if p_ip_hash is not null then
    insert into private.check_bonus_versuche (ip_hash) values (p_ip_hash);
  end if;
end;
$$;

revoke all on function private.check_bonus_bremse(text) from public, anon, authenticated;

-- Frühere Fassung dieser Datei hatte einen Trigger; falls eingespielt, weg damit.
drop trigger if exists check_bonus_eintragungen_rate_limit on public.check_bonus_eintragungen;
drop function if exists private.limit_check_bonus_eintragungen();

-- ---------------------------------------------------------------------------
-- 1. Eintragen. Antwort: { senden: bool, id: uuid|null }. „senden“ sagt nur der
--    Website, ob sie eine Bestätigungsmail schicken soll; der Besucherin zeigt
--    sie in jedem Fall dieselbe Antwort.
-- ---------------------------------------------------------------------------

create or replace function public.check_bonus_eintragen(p_token text, p_eintrag jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_row public.check_bonus_eintragungen%rowtype;
  v_id uuid;
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;
  if p_eintrag is null or pg_catalog.jsonb_typeof(p_eintrag) <> 'object' then
    raise exception 'check_bonus_invalid' using errcode = '22023';
  end if;

  -- Bremse für jeden Versuch, vor jeder Unterscheidung.
  perform private.check_bonus_bremse(p_eintrag ->> 'ip_hash');

  v_email := lower(trim(p_eintrag ->> 'email'));

  -- Gesperrt: still nichts tun.
  if private.check_bonus_gesperrt(v_email) then
    return pg_catalog.jsonb_build_object('senden', false, 'id', null);
  end if;

  select * into v_row from public.check_bonus_eintragungen where email = v_email for update;

  if not found then
    begin
      insert into public.check_bonus_eintragungen (
        id, first_name, email, serie, einwilligung_fassung,
        zuschuss, jahresbeitrag, geldbonus, utm, ip_hash,
        bestaetigung_sha256, bestaetigung_bis
      ) values (
        coalesce((p_eintrag ->> 'id')::uuid, pg_catalog.gen_random_uuid()),
        trim(p_eintrag ->> 'first_name'),
        v_email,
        (p_eintrag ->> 'serie')::boolean,
        p_eintrag ->> 'einwilligung_fassung',
        (p_eintrag ->> 'zuschuss')::numeric,
        (p_eintrag ->> 'jahresbeitrag')::numeric,
        (p_eintrag ->> 'geldbonus')::numeric,
        case when pg_catalog.jsonb_typeof(p_eintrag -> 'utm') = 'object' then p_eintrag -> 'utm' end,
        p_eintrag ->> 'ip_hash',
        pg_catalog.decode(p_eintrag ->> 'bestaetigung_sha256', 'hex'),
        now() + interval '48 hours'
      )
      returning id into v_id;
    exception when unique_violation then
      -- Gleichzeitige zweite Eintragung derselben Adresse: nichts senden.
      return pg_catalog.jsonb_build_object('senden', false, 'id', null);
    end;
    return pg_catalog.jsonb_build_object('senden', true, 'id', v_id);
  end if;

  -- Schon bestätigt: nichts ändern, nichts senden.
  if v_row.bestaetigt_am is not null then
    return pg_catalog.jsonb_build_object('senden', false, 'id', null);
  end if;

  -- Unbestätigt: frühestens alle 10 Minuten, höchstens drei Bestätigungsmails
  -- in 24 Stunden. Danach beginnt der Zähler neu, damit niemand eine fremde
  -- Adresse durch dreimaliges Eintragen für Tage aussperren kann.
  if (v_row.bestaetigungen_gesendet >= 3 and v_row.bestaetigung_gesendet_am > now() - interval '24 hours')
     or (v_row.bestaetigung_gesendet_am is not null and v_row.bestaetigung_gesendet_am > now() - interval '10 minutes') then
    return pg_catalog.jsonb_build_object('senden', false, 'id', null);
  end if;

  update public.check_bonus_eintragungen
     set first_name = trim(p_eintrag ->> 'first_name'),
         serie = (p_eintrag ->> 'serie')::boolean,
         einwilligung_fassung = p_eintrag ->> 'einwilligung_fassung',
         einwilligung_am = now(),
         zuschuss = (p_eintrag ->> 'zuschuss')::numeric,
         jahresbeitrag = (p_eintrag ->> 'jahresbeitrag')::numeric,
         geldbonus = (p_eintrag ->> 'geldbonus')::numeric,
         utm = case when pg_catalog.jsonb_typeof(p_eintrag -> 'utm') = 'object' then p_eintrag -> 'utm' end,
         bestaetigung_sha256 = pg_catalog.decode(p_eintrag ->> 'bestaetigung_sha256', 'hex'),
         bestaetigung_bis = now() + interval '48 hours',
         bestaetigungen_gesendet = case when bestaetigungen_gesendet >= 3 then 0 else bestaetigungen_gesendet end
   where id = v_row.id;

  return pg_catalog.jsonb_build_object('senden', true, 'id', v_row.id);
end;
$$;

revoke all on function public.check_bonus_eintragen(text, jsonb) from public, anon, authenticated;
grant execute on function public.check_bonus_eintragen(text, jsonb) to anon;

create or replace function public.check_bonus_bestaetigung_vermerken(p_token text, p_id uuid, p_ok boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;
  if p_ok then
    update public.check_bonus_eintragungen
       set bestaetigung_gesendet_am = now(),
           bestaetigungen_gesendet = least(bestaetigungen_gesendet + 1, 10)
     where id = p_id and bestaetigt_am is null;
  end if;
end;
$$;

revoke all on function public.check_bonus_bestaetigung_vermerken(text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.check_bonus_bestaetigung_vermerken(text, uuid, boolean) to anon;

-- ---------------------------------------------------------------------------
-- 2. Bestätigen. Antwort: { ok, neu, id, first_name, email, zuschuss,
--    jahresbeitrag, geldbonus, mail_1_offen } oder { ok: false, abgelaufen }.
-- ---------------------------------------------------------------------------

create or replace function public.check_bonus_bestaetigen(p_token text, p_bestaetigung_sha256 text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.check_bonus_eintragungen%rowtype;
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;
  if p_bestaetigung_sha256 is null or p_bestaetigung_sha256 !~ '^[0-9a-f]{64}$' then
    return pg_catalog.jsonb_build_object('ok', false);
  end if;

  select * into v_row from public.check_bonus_eintragungen
   where bestaetigung_sha256 = pg_catalog.decode(p_bestaetigung_sha256, 'hex')
   for update;

  if not found then
    -- Zweiter Klick auf einen schon benutzten Link innerhalb der 48 Stunden.
    if exists (
      select 1 from public.check_bonus_eintragungen
       where bestaetigung_verbraucht_sha256 = pg_catalog.decode(p_bestaetigung_sha256, 'hex')
         and bestaetigung_bis >= now()
    ) then
      return pg_catalog.jsonb_build_object('ok', true, 'neu', false);
    end if;
    return pg_catalog.jsonb_build_object('ok', false);
  end if;
  if private.check_bonus_gesperrt(v_row.email) then
    return pg_catalog.jsonb_build_object('ok', false);
  end if;
  if v_row.bestaetigung_bis < now() then
    return pg_catalog.jsonb_build_object('ok', false, 'abgelaufen', true);
  end if;

  update public.check_bonus_eintragungen
     set bestaetigt_am = now(),
         bestaetigung_sha256 = null,
         bestaetigung_verbraucht_sha256 = v_row.bestaetigung_sha256
   where id = v_row.id;

  insert into private.check_bonus_nachweise (
    eintrag_id, email, einwilligung_fassung, serie, eingetragen_am, bestaetigt_am, delete_after
  ) values (
    v_row.id, v_row.email, v_row.einwilligung_fassung, v_row.serie, v_row.einwilligung_am, now(),
    private.check_bonus_frist(now())
  )
  on conflict (eintrag_id) do nothing;

  return pg_catalog.jsonb_build_object(
    'ok', true, 'neu', true, 'id', v_row.id, 'first_name', v_row.first_name, 'email', v_row.email,
    'zuschuss', v_row.zuschuss, 'jahresbeitrag', v_row.jahresbeitrag, 'geldbonus', v_row.geldbonus,
    'mail_1_offen', v_row.serie_stand = 0
  );
end;
$$;

revoke all on function public.check_bonus_bestaetigen(text, text) from public, anon, authenticated;
grant execute on function public.check_bonus_bestaetigen(text, text) to anon;

-- ---------------------------------------------------------------------------
-- 3. Versand: reservieren, dann senden, dann vermerken oder freigeben.
--    Reservieren klappt nur, wenn genau diese Mail als nächste dran ist, keine
--    andere Reservierung jünger als eine Stunde besteht und weniger als fünf
--    Versuche gelaufen sind. Antwort: true = diese Ausführung darf senden.
-- ---------------------------------------------------------------------------

create or replace function public.check_bonus_reservieren(p_token text, p_id uuid, p_nr integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;
  update public.check_bonus_eintragungen as e
     set versand_seit = now(), versand_versuche = e.versand_versuche + 1
   where e.id = p_id
     and e.serie_stand = p_nr - 1
     and e.bestaetigt_am is not null
     and e.bestaetigt_am > now() - interval '60 days'
     and (p_nr = 1 or e.serie)
     and (e.versand_seit is null or e.versand_seit < now() - interval '1 hour')
     and e.versand_versuche < 5
     and not private.check_bonus_gesperrt(e.email)
  returning e.id into v_id;
  return v_id is not null;
end;
$$;

revoke all on function public.check_bonus_reservieren(text, uuid, integer) from public, anon, authenticated;
grant execute on function public.check_bonus_reservieren(text, uuid, integer) to anon;

create or replace function public.check_bonus_mail_vermerken(p_token text, p_id uuid, p_nr integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;
  update public.check_bonus_eintragungen
     set serie_stand = p_nr, serie_letzte_am = now(), versand_seit = null, versand_versuche = 0
   where id = p_id
     and serie_stand = p_nr - 1
     and bestaetigt_am is not null
     and (p_nr = 1 or serie)
  returning email into v_email;
  if v_email is null then
    return false;
  end if;
  update private.check_bonus_nachweise
     set letzte_mail_am = now(), delete_after = private.check_bonus_frist(now())
   where eintrag_id = p_id;
  return true;
end;
$$;

revoke all on function public.check_bonus_mail_vermerken(text, uuid, integer) from public, anon, authenticated;
grant execute on function public.check_bonus_mail_vermerken(text, uuid, integer) to anon;

-- Versand sicher gescheitert (Weiterleiter hat abgelehnt): Reservierung lösen,
-- der nächste tägliche Lauf versucht es noch einmal.
create or replace function public.check_bonus_freigeben(p_token text, p_id uuid, p_nr integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;
  update public.check_bonus_eintragungen
     set versand_seit = null
   where id = p_id and serie_stand = p_nr - 1;
end;
$$;

revoke all on function public.check_bonus_freigeben(text, uuid, integer) from public, anon, authenticated;
grant execute on function public.check_bonus_freigeben(text, uuid, integer) to anon;

-- ---------------------------------------------------------------------------
-- 4. Fällige Mails für den täglichen Lauf: Mail 1 als Nachholung, Mails 2 bis 5
--    nach Plan (Kalendertage in Hamburg seit der Bestätigung: 1, 2, 3, 5),
--    nur bestätigt, nur mit Häkchen, nie gesperrt, höchstens eine je Lauf,
--    höchstens 60 Tage nach der Bestätigung und höchstens fünf Versuche je Mail.
--    Die Liste ist nur ein Vorschlag; senden darf erst, wer reserviert hat.
-- ---------------------------------------------------------------------------

create or replace function public.check_bonus_faellige(p_token text, p_grenze integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_liste jsonb;
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
           'id', e.id, 'first_name', e.first_name, 'email', e.email, 'nr', e.serie_stand + 1,
           'zuschuss', e.zuschuss, 'jahresbeitrag', e.jahresbeitrag, 'geldbonus', e.geldbonus)), '[]'::jsonb)
    into v_liste
    from (
      select * from public.check_bonus_eintragungen as e
       where e.bestaetigt_am is not null
         and e.bestaetigt_am > now() - interval '60 days'
         and e.versand_versuche < 5
         and (e.versand_seit is null or e.versand_seit < now() - interval '1 hour')
         and not private.check_bonus_gesperrt(e.email)
         and (
           e.serie_stand = 0
           or (
             e.serie
             and e.serie_stand between 1 and 4
             and e.serie_letzte_am < now() - interval '12 hours'
             and ((now() at time zone 'Europe/Berlin')::date - (e.bestaetigt_am at time zone 'Europe/Berlin')::date)
                 >= case e.serie_stand + 1 when 2 then 1 when 3 then 2 when 4 then 3 when 5 then 5 end
           )
         )
       order by e.bestaetigt_am
       limit least(greatest(p_grenze, 1), 200)
    ) as e;
  return v_liste;
end;
$$;

revoke all on function public.check_bonus_faellige(text, integer) from public, anon, authenticated;
grant execute on function public.check_bonus_faellige(text, integer) to anon;

-- ---------------------------------------------------------------------------
-- 5. Abmelden: Sperrliste, Eintrag löschen, Widerruf im Nachweis.
--    Antwort immer gleich, auch für unbekannte Kennungen.
-- ---------------------------------------------------------------------------

create or replace function public.check_bonus_abmelden(p_token text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
begin
  if not private.kurzcheck_token_valid(p_token) then
    raise exception 'check_bonus_forbidden' using errcode = '42501';
  end if;

  delete from public.check_bonus_eintragungen where id = p_id returning email into v_email;
  if v_email is null then
    select email into v_email from private.check_bonus_nachweise where eintrag_id = p_id;
  end if;
  if v_email is null then
    return;
  end if;

  insert into private.check_bonus_sperrliste (email_sha256, grund)
  values (private.check_bonus_email_sha256(v_email), 'abmeldung')
  on conflict (email_sha256) do nothing;

  update private.check_bonus_nachweise
     set widerrufen_am = coalesce(widerrufen_am, now()),
         delete_after = private.check_bonus_frist(now())
   where eintrag_id = p_id;
end;
$$;

revoke all on function public.check_bonus_abmelden(text, uuid) from public, anon, authenticated;
grant execute on function public.check_bonus_abmelden(text, uuid) to anon;

-- ---------------------------------------------------------------------------
-- Tägliche Löschläufe (pg_cron, wie beim Kurzcheck). Getrennt, damit der Lauf
-- für Nachweise und Bremse auch nach einem Rückweg (siehe unten) weiterläuft.
-- ---------------------------------------------------------------------------

create or replace function private.purge_check_bonus()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Unbestätigt nach 7 Tagen.
  delete from public.check_bonus_eintragungen
   where bestaetigt_am is null and created_at < now() - interval '7 days';
  -- Abgelaufene Schlüssel leeren.
  update public.check_bonus_eintragungen
     set bestaetigung_sha256 = null, bestaetigung_verbraucht_sha256 = null
   where (bestaetigung_sha256 is not null or bestaetigung_verbraucht_sha256 is not null)
     and bestaetigung_bis < now();
  -- Bestätigt: 30 Tage nach der letzten Mail der Reihe.
  delete from public.check_bonus_eintragungen
   where bestaetigt_am is not null
     and serie_letzte_am < now() - interval '30 days'
     and (serie_stand = 5 or (not serie and serie_stand >= 1));
  -- Harte Obergrenze: 60 Tage nach der Bestätigung, auch bei hängender Reihe.
  delete from public.check_bonus_eintragungen
   where bestaetigt_am is not null and bestaetigt_am < now() - interval '60 days';
end;
$$;

revoke all on function private.purge_check_bonus() from public, anon, authenticated;

create or replace function private.purge_check_bonus_nachweise()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from private.check_bonus_nachweise where delete_after < now();
  delete from private.check_bonus_versuche where am < now() - interval '1 day';
end;
$$;

revoke all on function private.purge_check_bonus_nachweise() from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;

select cron.schedule(
  'check-bonus-loeschfrist',
  '25 3 * * *',
  $cron$select private.purge_check_bonus();$cron$
);

select cron.schedule(
  'check-bonus-nachweise-loeschfrist',
  '35 3 * * *',
  $cron$select private.purge_check_bonus_nachweise();$cron$
);

commit;

-- ---------------------------------------------------------------------------
-- Prüfung danach (lesend, ohne Personendaten):
--
--   select table_schema, table_name, grantee, privilege_type
--     from information_schema.role_table_grants
--    where table_name in ('check_bonus_eintragungen', 'check_bonus_nachweise', 'check_bonus_sperrliste', 'check_bonus_versuche')
--      and grantee in ('anon', 'authenticated');
--   Erwartet: keine Zeile.
--
--   select p.proname,
--          has_function_privilege('anon', p.oid, 'execute') as anon_rpc,
--          has_function_privilege('authenticated', p.oid, 'execute') as auth_rpc
--     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public' and p.proname like 'check_bonus_%';
--   Erwartet: acht Funktionen, anon_rpc = true, auth_rpc = false.
--
--   select jobname, schedule, active from cron.job where jobname like 'check-bonus-%';
--   Erwartet: check-bonus-loeschfrist 25 3 * * * und
--   check-bonus-nachweise-loeschfrist 35 3 * * *, beide active = true.
--
-- Rückweg (nur mit Franks Ja, löscht alle Eintragungen dieser Strecke).
-- Als Ganzes in einer Transaktion ausführen. Erst die Tabelle (nimmt Indizes
-- mit), dann die Funktionen. Nachweise, Sperrliste und ihr Löschlauf
-- (private.purge_check_bonus_nachweise, Cron check-bonus-nachweise-loeschfrist)
-- bleiben bewusst stehen, solange Mails verschickt wurden.
--
--   begin;
--   select cron.unschedule('check-bonus-loeschfrist');
--   drop table if exists public.check_bonus_eintragungen;
--   drop function if exists
--     public.check_bonus_eintragen(text, jsonb),
--     public.check_bonus_bestaetigung_vermerken(text, uuid, boolean),
--     public.check_bonus_bestaetigen(text, text),
--     public.check_bonus_reservieren(text, uuid, integer),
--     public.check_bonus_mail_vermerken(text, uuid, integer),
--     public.check_bonus_freigeben(text, uuid, integer),
--     public.check_bonus_faellige(text, integer),
--     public.check_bonus_abmelden(text, uuid),
--     private.purge_check_bonus(),
--     private.check_bonus_bremse(text);
--   commit;
--
-- Wurden noch nie Mails verschickt (kein Eintrag in private.check_bonus_nachweise),
-- kann danach auch der Rest weg:
--   begin;
--   select cron.unschedule('check-bonus-nachweise-loeschfrist');
--   drop table if exists private.check_bonus_nachweise, private.check_bonus_sperrliste, private.check_bonus_versuche;
--   drop function if exists private.purge_check_bonus_nachweise(), private.check_bonus_gesperrt(text),
--     private.check_bonus_email_sha256(text), private.check_bonus_frist(timestamptz);
--   commit;
-- ---------------------------------------------------------------------------
