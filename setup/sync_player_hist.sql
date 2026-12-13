-- v3.36 · Vueltas anteriores rejugables: se guarda el detalle de cada vuelta terminada
alter table public.scores add column if not exists hist jsonb not null default '[]'::jsonb;

create or replace function public.sync_player(p_id uuid, p_secret uuid, p jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare
  s scores%rowtype;
  v_name  text := left(btrim(regexp_replace(coalesce(p->>'name',''), '\s+', ' ', 'g')), 24);
  v_full  boolean := coalesce((p->>'full')::boolean, true);
  v_tok   text := left(coalesce(p->>'tok',''), 40);
  c_round int := least(greatest(coalesce((p->>'round')::int,0),0),1000);
  c_best  int[] := array(select least(greatest(coalesce(x::int,0),0),200000) from jsonb_array_elements_text(coalesce(p->'best','[]')) x limit 50);
  c_stars int[] := array(select least(greatest(coalesce(x::int,0),0),3) from jsonb_array_elements_text(coalesce(p->'stars','[]')) x limit 50);
  c_inv   int[] := array(select least(greatest(coalesce((p->'inv'->>i)::int,0),-999),999) from generate_series(0,4) i);
  c_wheat int := least(greatest(coalesce((p->>'wheat')::int,0),-100000),100000);
  v_ok    text[] := array['clasico','rustico','lena','hojaldre','choco','fresa','donut','vintage','oro','navidad','diamante','arcoiris','galactico','shiny'];
  c_skins text[] := array(select distinct x from jsonb_array_elements_text(coalesce(p->'skins','[]')) x where x = any(v_ok));
  c_spun  text[] := array(select left(x,12) from jsonb_array_elements_text(coalesce(p->'spun','[]')) x limit 300);
  c_hist  jsonb := case when jsonb_typeof(p->'hist') = 'array' then p->'hist' else '[]'::jsonb end;
  n_hist  jsonb;
  n_best int[]; n_stars int[]; n_round int; n_inv int[]; n_wheat int; n_golds int; n_pstars int; n_ptotal int;
  n_week text; n_wb int; n_day text; n_tries int; n_skins text[]; n_spun text[]; n_skin text; n_toks text[]; t_stars int; t_total int;
begin
  if v_name = '' then return null; end if;
  select * into s from scores where id = p_id for update;
  if found and s.secret <> p_secret then return json_build_object('error','forbidden'); end if;
  if exists (select 1 from scores where lower(name) = lower(v_name) and id <> p_id) then return json_build_object('error','name_taken'); end if;
  if not found then
    insert into scores (id, secret, name, code) values (p_id, p_secret, v_name, gen_code()) returning * into s;
    v_full := true;
  end if;

  n_round := greatest(s.round, c_round);
  if c_round > s.round then n_best := c_best; n_stars := c_stars;
  elsif c_round < s.round then n_best := s.best; n_stars := s.stars;
  else
    n_best  := array(select greatest(coalesce(s.best[i],0),  coalesce(c_best[i],0))  from generate_series(1, greatest(coalesce(array_length(s.best,1),0),  coalesce(array_length(c_best,1),0)))  i order by i);
    n_stars := array(select greatest(coalesce(s.stars[i],0), coalesce(c_stars[i],0)) from generate_series(1, greatest(coalesce(array_length(s.stars,1),0), coalesce(array_length(c_stars,1),0))) i order by i);
  end if;
  n_golds  := greatest(s.golds, least(greatest(coalesce((p->>'golds')::int,0),0),6));
  n_pstars := greatest(s.prev_stars, least(greatest(coalesce((p->>'prev_stars')::int,0),0),150*n_round));
  n_ptotal := greatest(s.prev_total, least(greatest(coalesce((p->>'prev_total')::int,0),0),10000000*least(n_round,100)));

  n_week := greatest(s.week, left(coalesce(p->>'week',''),10));
  n_wb := greatest(case when s.week = n_week then s.week_best else 0 end,
                   case when p->>'week' = n_week then least(greatest(coalesce((p->>'week_best')::int,0),0),200000) else 0 end);
  n_day := greatest(s.day, left(coalesce(p->>'day',''),10));
  n_tries := least(3, greatest(case when s.day = n_day then s.tries else 0 end,
                               case when p->>'day' = n_day then greatest(coalesce((p->>'tries')::int,0),0) else 0 end));

  if v_full then
    n_wheat := greatest(coalesce(s.wheat,0), c_wheat);
    n_inv := array(select greatest(coalesce(s.inv[i],0), coalesce(c_inv[i],0)) from generate_series(1,5) i order by i);
  elsif v_tok <> '' and v_tok = any(s.sync_tokens) then
    n_wheat := coalesce(s.wheat,0);
    n_inv := array(select coalesce(s.inv[i],0) from generate_series(1,5) i order by i);
  else
    n_wheat := coalesce(s.wheat,0) + c_wheat;
    n_inv := array(select coalesce(s.inv[i],0) + c_inv[i] from generate_series(1,5) i order by i);
  end if;
  n_wheat := least(greatest(n_wheat,0),100000);
  n_inv := array(select least(greatest(x,0),99) from unnest(n_inv) with ordinality u(x,i) order by i);
  n_inv[4] := least(n_inv[4] + coalesce(s.inv[6],0), 99);
  n_inv[5] := least(n_inv[5] + coalesce(s.inv[7],0), 99);
  n_inv := n_inv || array[0,0];
  n_toks := case when v_tok = '' or v_tok = any(s.sync_tokens) then s.sync_tokens else (array[v_tok] || s.sync_tokens[1:39]) end;

  n_skins := array(select distinct x from unnest(coalesce(s.skins,'{}') || c_skins || array['clasico']) x);
  n_skin := coalesce(case when p->>'skin' = any(n_skins) then p->>'skin' else s.skin end, 'clasico');
  n_spun := array(select distinct x from unnest(coalesce(s.spun,'{}') || c_spun) x);

  -- Vueltas terminadas: estrellas (s) y mejor marca (b) de cada pedido; se queda lo mejor de cada móvil
  n_hist := (
    select coalesce(jsonb_agg(jsonb_build_object(
      's', (select jsonb_agg(least(3, greatest(coalesce((a->'s'->>q)::int,0), coalesce((c->'s'->>q)::int,0)))) from generate_series(0,49) q),
      'b', (select jsonb_agg(least(200000, greatest(coalesce((a->'b'->>q)::int,0), coalesce((c->'b'->>q)::int,0)))) from generate_series(0,49) q)
    ) order by k), '[]'::jsonb)
    from generate_series(0, least(n_round, 100, greatest(jsonb_array_length(coalesce(s.hist,'[]'::jsonb)), jsonb_array_length(c_hist))) - 1) k,
         lateral (select coalesce(s.hist,'[]'::jsonb)->k a, c_hist->k c) x);
  -- las estrellas y puntos de vueltas anteriores nunca bajan de lo que suman sus pedidos
  n_pstars := greatest(n_pstars, (select coalesce(sum((e->>q)::int),0) from jsonb_array_elements(n_hist) h, lateral (select h->'s' e) y, generate_series(0,49) q));
  n_ptotal := greatest(n_ptotal, (select coalesce(sum((e->>q)::int),0) from jsonb_array_elements(n_hist) h, lateral (select h->'b' e) y, generate_series(0,49) q));
  t_stars := n_pstars + (select coalesce(sum(x),0) from unnest(n_stars) x);
  t_total := n_ptotal + (select coalesce(sum(x),0) from unnest(n_best) x);

  update scores set name = v_name, best = n_best, stars = n_stars, round = n_round, golds = n_golds,
    prev_stars = n_pstars, prev_total = n_ptotal, total_stars = t_stars, total = t_total,
    rank = n_golds::bigint * 100000000000 + t_stars::bigint * 10000000 + t_total,
    week = n_week, week_best = n_wb, day = n_day, tries = n_tries,
    wheat = n_wheat, inv = n_inv, skins = n_skins, skin = n_skin, spun = n_spun, sync_tokens = n_toks, hist = n_hist, updated_at = now()
  where id = p_id;

  return json_build_object('code', s.code, 'name', v_name, 'best', n_best, 'stars', n_stars, 'round', n_round, 'golds', n_golds,
    'prev_stars', n_pstars, 'prev_total', n_ptotal, 'week', n_week, 'week_best', n_wb, 'day', n_day, 'tries', n_tries,
    'wheat', n_wheat, 'inv', n_inv, 'skins', n_skins, 'skin', n_skin, 'spun', n_spun, 'hist', n_hist);
end $$;
