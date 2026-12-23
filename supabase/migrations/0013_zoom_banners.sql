-- Editor de banners: la personalización del panel del estudiante admite también «zoom» (número).
-- Solo reemplaza la función de guardado; no toca datos, permisos, planes ni políticas. Compatible con lo ya guardado.
create or replace function public.guardar_panel_estudiante(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t public.profiles; pl text; k text; v jsonb;
begin
  select * into t from public.profiles where id = uid and role = 'teacher';
  if t.id is null then raise exception 'solo-profesores' using errcode = '42501'; end if;
  pl := private.plan_efectivo(t);
  if pl <> 'pro_plus' then raise exception 'solo-pro-plus' using errcode = '42501'; end if;
  if p is not null then
    if jsonb_typeof(p) <> 'object' or exists (select 1 from jsonb_object_keys(p) x where x not in ('imgs', 'v'))
       or jsonb_typeof(coalesce(p->'imgs', '{}'::jsonb)) <> 'object'
       or (select count(*) from jsonb_object_keys(coalesce(p->'imgs', '{}'::jsonb))) > 40 then
      raise exception 'formato' using errcode = '22023';
    end if;
    for k, v in select * from jsonb_each(coalesce(p->'imgs', '{}'::jsonb)) loop
      if k !~ '^[0-9a-z-]{1,24}$' or jsonb_typeof(v) <> 'object'
         or exists (select 1 from jsonb_object_keys(v) x where x not in ('url', 'oculto', 'ajuste', 'pos', 'zoom'))
         or (v ? 'url' and not (v->>'url' ~ ('^' || uid::text || '/panel-[a-z0-9-]{1,60}\.(webp|png|jpe?g)$')))
         or (v ? 'oculto' and jsonb_typeof(v->'oculto') <> 'boolean')
         or (v ? 'ajuste' and v->>'ajuste' not in ('cover', 'contain'))
         or (v ? 'zoom' and case when jsonb_typeof(v->'zoom') = 'number' then (v->>'zoom')::numeric not between 1 and 200 else true end)
         or (v ? 'pos' and v->>'pos' !~ '^[0-9]{1,3}(\.[0-9]+)?% [0-9]{1,3}(\.[0-9]+)?%$') then
        raise exception 'formato' using errcode = '22023';
      end if;
    end loop;
  end if;
  update public.profiles set panel_estudiante = p where id = uid;
  return p;
end $$;
