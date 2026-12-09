-- Obrador · clasificación del equipo
-- Pega este archivo entero en Supabase → SQL Editor → New query → Run.

create table if not exists public.scores (
  id          uuid primary key,
  secret      uuid not null,
  name        text not null check (char_length(name) between 1 and 24),
  best        int[] not null default '{}',
  stars       int[] not null default '{}',
  total       int not null default 0,
  total_stars int not null default 0,
  rank        bigint not null default 0,
  week        text not null default '',
  week_best   int not null default 0 check (week_best between 0 and 200000),
  day         text not null default '',
  tries       int not null default 0,
  updated_at  timestamptz not null default now()
);

-- Nadie accede a la tabla directamente: ni leer ni escribir.
alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;

-- Vista pública de la clasificación (sin la clave secreta de cada jugador).
create or replace view public.leaderboard as
  select id, name, total, total_stars, rank, week, week_best from public.scores;
grant select on public.leaderboard to anon, authenticated;

-- Única forma de guardar: cada dispositivo solo puede actualizar su propia fila (comprueba la clave secreta).
create or replace function public.submit_score(
  p_id uuid, p_secret uuid, p_name text, p_best int[], p_stars int[],
  p_week text, p_week_best int, p_day text, p_tries int
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_total int := (select coalesce(sum(least(greatest(x, 0), 200000)), 0) from unnest(p_best) x);
  v_stars int := (select coalesce(sum(least(greatest(x, 0), 3)), 0) from unnest(p_stars) x);
  v_name  text := left(btrim(coalesce(p_name, '')), 24);
begin
  if v_name = '' then return; end if;
  insert into public.scores as s (id, secret, name, best, stars, total, total_stars, rank, week, week_best, day, tries, updated_at)
  values (p_id, p_secret, v_name, p_best, p_stars, v_total, v_stars, v_stars::bigint * 10000000 + v_total,
          left(p_week, 10), least(greatest(p_week_best, 0), 200000), left(p_day, 10), least(greatest(p_tries, 0), 3), now())
  on conflict (id) do update set
    name = excluded.name, best = excluded.best, stars = excluded.stars,
    total = excluded.total, total_stars = excluded.total_stars, rank = excluded.rank,
    week = excluded.week, week_best = excluded.week_best, day = excluded.day, tries = excluded.tries,
    updated_at = now()
  where s.secret = p_secret;
end $$;

revoke all on function public.submit_score from public;
grant execute on function public.submit_score to anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- v1.3 · Un nombre = un jugador, y código para recuperar el jugador en otro móvil
-- ─────────────────────────────────────────────────────────────
create or replace function public.gen_code() returns text
language sql volatile set search_path = public as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  from generate_series(1, 6)
$$;
revoke all on function public.gen_code() from public, anon, authenticated;

alter table public.scores add column if not exists code text;
update public.scores set code = public.gen_code() where code is null;
alter table public.scores alter column code set not null;
create unique index if not exists scores_name_unique on public.scores (lower(name));

create or replace function public.claim_name(p_id uuid, p_secret uuid, p_name text) returns text
language plpgsql security definer set search_path = public as $$
declare v_name text := left(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), 24);
begin
  if v_name = '' then return 'invalid'; end if;
  if exists (select 1 from scores where lower(name) = lower(v_name) and id <> p_id) then return 'taken'; end if;
  if exists (select 1 from scores where id = p_id) then
    update scores set name = v_name, updated_at = now() where id = p_id and secret = p_secret;
    if not found then return 'forbidden'; end if;
  else
    insert into scores (id, secret, name, code) values (p_id, p_secret, v_name, gen_code());
  end if;
  return 'ok';
exception when unique_violation then
  return 'taken';
end $$;

create or replace function public.my_code(p_id uuid, p_secret uuid) returns text
language sql stable security definer set search_path = public as $$
  select code from scores where id = p_id and secret = p_secret
$$;

create or replace function public.restore_player(p_name text, p_code text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', id, 'secret', secret, 'name', name, 'code', code, 'best', best, 'stars', stars,
                           'week', week, 'week_best', week_best, 'day', day, 'tries', tries)
  from scores
  where lower(name) = lower(btrim(p_name))
    and code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
$$;

create or replace function public.submit_score(
  p_id uuid, p_secret uuid, p_name text, p_best int[], p_stars int[],
  p_week text, p_week_best int, p_day text, p_tries int
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_total int := (select coalesce(sum(least(greatest(x, 0), 200000)), 0) from unnest(p_best) x);
  v_stars int := (select coalesce(sum(least(greatest(x, 0), 3)), 0) from unnest(p_stars) x);
  v_name  text := left(btrim(coalesce(p_name, '')), 24);
begin
  if v_name = '' then return; end if;
  if exists (select 1 from scores where lower(name) = lower(v_name) and id <> p_id) then
    raise exception 'name_taken';
  end if;
  insert into scores as s (id, secret, name, code, best, stars, total, total_stars, rank, week, week_best, day, tries, updated_at)
  values (p_id, p_secret, v_name, gen_code(), p_best, p_stars, v_total, v_stars, v_stars::bigint * 10000000 + v_total,
          left(p_week, 10), least(greatest(p_week_best, 0), 200000), left(p_day, 10), least(greatest(p_tries, 0), 3), now())
  on conflict (id) do update set
    name = excluded.name, best = excluded.best, stars = excluded.stars,
    total = excluded.total, total_stars = excluded.total_stars, rank = excluded.rank,
    week = excluded.week,
    week_best = case when s.week = excluded.week then greatest(s.week_best, excluded.week_best) else excluded.week_best end,
    day = excluded.day,
    tries = case when s.day = excluded.day then greatest(s.tries, excluded.tries) else excluded.tries end,
    updated_at = now()
  where s.secret = p_secret;
end $$;

revoke all on function public.claim_name(uuid, uuid, text), public.my_code(uuid, uuid), public.restore_player(text, text), public.submit_score(uuid, uuid, text, int[], int[], text, int, text, int) from public;
grant execute on function public.claim_name(uuid, uuid, text), public.my_code(uuid, uuid), public.restore_player(text, text), public.submit_score(uuid, uuid, text, int[], int[], text, int, text, int) to anon, authenticated;

-- v3.9 · Camiones, inventario ampliado y ruletas guardados en el servidor
alter table public.scores
  add column if not exists skins text[] not null default array['clasico'],
  add column if not exists skin text not null default 'clasico',
  add column if not exists spun text[] not null default '{}';
-- submit_score(…, p_golds, p_round, p_skins text[], p_skin text, p_spun text[]):
--   inv pasa a 7 posiciones [cuchara, amasador, +5, horno, bandeja, horno regalado, bandeja regalada]
--   los camiones se suman a los ya guardados (nunca se pierden)
-- restore_player devuelve también skins, skin y spun.
-- v3.11 · La vista leaderboard incluye skin (camión de cada jugador para la clasificación)
-- v3.12 · daily_results (mejor marca por día y jugador, rellenada por trigger) y claim_daily_spins(p_id, p_secret, p_today): tirada de ruleta para el ganador de cada reto diario
-- v3.13 · daily_winner(p_day): nombre, puntos y camión del ganador de un reto diario cerrado (pantalla de ganador al abrir)
-- v3.28 · prev_stars y prev_total: estrellas y puntos de vueltas terminadas; submit_score(…, p_prev_stars, p_prev_total); recuperación mínima: 50 estrellas por vuelta terminada
-- v3.33 · sync_player(p_id, p_secret, p jsonb): un jugador en varios móviles (ver setup/sync_player.sql); la app ya no usa submit_score
