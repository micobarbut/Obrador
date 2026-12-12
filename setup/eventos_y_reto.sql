-- Registro de partidas (v3.63)
create table if not exists public.events(
  id bigint generated always as identity primary key,
  pid uuid, dev text, ev text not null,
  r smallint, lv smallint, v integer, x jsonb,
  at timestamptz not null default now()
);
create index if not exists events_at on public.events(at);
create index if not exists events_pid on public.events(pid);
alter table public.events enable row level security;  -- sin políticas: nadie lee ni escribe directamente

create or replace function public.log_events(p_id uuid, p_secret uuid, p_dev text, evs jsonb)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  -- si la cuenta existe, la clave tiene que coincidir; las cuentas aún sin nombre se aceptan
  if exists (select 1 from scores where id = p_id) and not exists (select 1 from scores where id = p_id and secret = p_secret) then return; end if;
  insert into events(pid, dev, ev, r, lv, v, x, at)
  select p_id, left(p_dev,16), left(e->>'e',16),
         nullif(e->>'r','')::smallint, nullif(e->>'l','')::smallint, nullif(e->>'v','')::integer,
         case when jsonb_typeof(e->'x')='object' then e->'x' end,
         least(now(), coalesce(to_timestamp((e->>'t')::double precision/1000), now()))
  from jsonb_array_elements(evs) with ordinality as a(e, n)
  where n <= 50 and jsonb_typeof(evs)='array' and coalesce(e->>'e','') <> '';
end $$;
grant execute on function public.log_events(uuid,uuid,text,jsonb) to anon, authenticated;

-- Reto diario: quien hizo el juego aparece en la clasificación pero no gana el día
alter table public.scores add column if not exists staff boolean not null default false;
create or replace view public.leaderboard as select id, name, total, total_stars, rank, week, week_best, golds, skin, staff from scores;
create or replace function public.daily_winner(p_day text)
returns json language sql stable security definer set search_path to 'public' as $$
  select json_build_object('id', s.id, 'name', s.name, 'score', d.score, 'skin', s.skin)
  from daily_results d join scores s on s.id = d.id
  where d.day = left(p_day,10) and not s.staff
    and d.day < to_char((now() at time zone 'Europe/Madrid')::date + 1, 'YYYY-MM-DD')
  order by d.score desc, d.at asc
  limit 1
$$;
create or replace function public.claim_daily_spins(p_id uuid, p_secret uuid, p_today text)
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_days text[];
begin
  if not exists (select 1 from scores where id = p_id and secret = p_secret) then return '[]'::json; end if;
  with w as (
    select distinct on (d.day) d.day, d.id from daily_results d join scores s on s.id = d.id
    where not s.staff and d.day < left(p_today,10) and d.day >= to_char((now() at time zone 'Europe/Madrid')::date - 7, 'YYYY-MM-DD')
      and d.day <= to_char((now() at time zone 'Europe/Madrid')::date, 'YYYY-MM-DD')
    order by d.day, d.score desc, d.at asc
  ), mine as (
    update daily_results d set claimed = true
    from w where d.day = w.day and d.id = w.id and w.id = p_id and not d.claimed
    returning d.day
  )
  select coalesce(array_agg(day order by day), '{}') into v_days from mine;
  return to_json(v_days);
end $$;
-- y después: update scores set staff = true where id = '<id de Xavi>';
