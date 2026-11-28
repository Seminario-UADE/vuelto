-- Registro de páginas de promo de MODO (spec 017, FR-005 y FR-006, data-model.md).
-- Una fila por slug visto en el sitemap o en la base: decide qué páginas pide cada corrida
-- de la ingesta (revisión diaria y barrido lento), sin recorrer todo el sitio.

create table public.paginas_modo (
  -- El slug de `/promos/<slug>`, con la misma regla que SLUG_SEGURO de la ingesta.
  slug text primary key check (slug ~* '^[a-z0-9][a-z0-9._-]*$'),
  -- null si entró por la base y nunca se vio en el sitemap.
  primera_vez_en_sitemap date,
  ultima_vez_en_sitemap date,
  -- Posición en el último sitemap leído (0 = primera).
  orden_en_sitemap integer check (orden_en_sitemap >= 0),
  -- null = nunca se pidió.
  ultima_lectura_en timestamptz,
  resultado text not null check (
    resultado in ('vigente', 'por_empezar', 'terminada', 'inexistente', 'no_es_promo', 'no_se_pudo_leer', 'vista_sin_leer')
  ),
  -- Lecturas seguidas con 404, 410 o redirección fuera de /promos/<slug>.
  inexistente_seguidas smallint not null default 0 check (inexistente_seguidas >= 0),
  -- stop_date de la última lectura buena.
  fin_de_vigencia date
);

-- Sin policies a propósito, como capturas_crudas: con RLS activa y ninguna policy, ningún
-- rol de la app (anon / authenticated) lee ni escribe. Solo la service role de la ingesta.
alter table public.paginas_modo enable row level security;

revoke all on table public.paginas_modo from anon, authenticated;
-- La ingesta escribe con la service role (salta RLS, pero necesita el privilegio).
grant all on table public.paginas_modo to service_role;
