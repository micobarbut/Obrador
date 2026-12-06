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
