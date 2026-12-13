-- 0010: las categorías de la Biblioteca de clases (cfg.cats: [{ id, t }]) llegan también al aula del estudiante
-- y a la vista de estudiante, para que vean el mismo nombre de categoría que su profesora.
-- Solo añade 'cats' a la lista de ajustes públicos (nombres de categorías, sin datos personales).
-- No borra ni modifica datos. Misma firma y mismos permisos.
create or replace function private.cfg_publica(c jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
  from jsonb_each(coalesce(c, '{}'::jsonb)) as e(k, v)
  where k = any (array['photo','pub','about','marca','theme','accent','tz','lang','datef','timef','dens','tsz','big',
                        'mode','tmode','cover','sfit','wbTools','wbGrid','wbSnap','tm','cats'])
$$;
