-- Estado de las páginas públicas de MODO (spec 017, FR-005 y FR-006, data-model.md).
-- `paginas_modo` es solo de la ingesta: RLS activa, sin policies y sin privilegios para anon ni
-- authenticated. La escribe y la lee la service role. Todo se revierte al final.
begin;
select no_plan();

-- ===== Estructura =====
select has_table('public', 'paginas_modo', 'existe paginas_modo');
select col_is_pk('public', 'paginas_modo', 'slug', 'slug es la clave primaria');
select col_not_null('public', 'paginas_modo', 'resultado', 'resultado no admite null');
select col_not_null('public', 'paginas_modo', 'inexistente_seguidas', 'inexistente_seguidas no admite null');
select ok((select relrowsecurity from pg_class where oid = 'public.paginas_modo'::regclass), 'paginas_modo tiene RLS activa');
select is((select count(*)::int from pg_policies where schemaname = 'public' and tablename = 'paginas_modo'), 0, 'paginas_modo no tiene policies');

select is_empty($$
  select privilege_type from information_schema.role_table_grants
  where table_schema = 'public' and table_name = 'paginas_modo' and grantee in ('anon', 'authenticated')
$$, 'anon y authenticated no tienen ningún privilegio sobre paginas_modo');

-- ===== Los checks, como superusuario =====
insert into public.paginas_modo (slug, resultado) values ('promo-de-prueba', 'vista_sin_leer');
select is((select inexistente_seguidas::int from public.paginas_modo where slug = 'promo-de-prueba'), 0, 'inexistente_seguidas arranca en 0');
select throws_ok($$ insert into public.paginas_modo (slug, resultado) values ('../x', 'vigente') $$, '23514', null, 'un slug con ../ se rechaza');
select throws_ok($$ insert into public.paginas_modo (slug, resultado) values ('otra-promo', 'otro') $$, '23514', null, 'un resultado fuera de la lista se rechaza');
select throws_ok($$ insert into public.paginas_modo (slug, resultado, inexistente_seguidas) values ('otra-promo', 'inexistente', -1) $$, '23514', null, 'inexistente_seguidas negativo se rechaza');
select throws_ok($$ insert into public.paginas_modo (slug, resultado, orden_en_sitemap) values ('otra-promo', 'vigente', -1) $$, '23514', null, 'orden_en_sitemap negativo se rechaza');

-- ===== service_role: lee y escribe =====
select set_config('request.jwt.claims', '{"role": "service_role"}', true);
set local role service_role;
select lives_ok($$
  insert into public.paginas_modo (slug, primera_vez_en_sitemap, ultima_vez_en_sitemap, orden_en_sitemap, resultado)
  values ('Promo-Nueva_2.0', '2026-11-28', '2026-11-28', 0, 'vista_sin_leer')
$$, 'service_role inserta una página (el slug admite mayúsculas, punto y guion bajo)');
select is((select resultado from public.paginas_modo where slug = 'Promo-Nueva_2.0'), 'vista_sin_leer', 'service_role lee la página');
select lives_ok($$
  update public.paginas_modo
  set resultado = 'vigente', ultima_lectura_en = now(), fin_de_vigencia = '2026-12-31'
  where slug = 'Promo-Nueva_2.0'
$$, 'service_role actualiza la página');
select is((select resultado from public.paginas_modo where slug = 'Promo-Nueva_2.0'), 'vigente', 'la actualización quedó');
select lives_ok($$ delete from public.paginas_modo where slug = 'Promo-Nueva_2.0' $$, 'service_role borra la página');
select is((select count(*)::int from public.paginas_modo where slug = 'Promo-Nueva_2.0'), 0, 'la página ya no está');
reset role;

-- ===== authenticated: nada =====
insert into auth.users (id, email) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'a@test.local');
select set_config('request.jwt.claims', '{"sub": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", "role": "authenticated"}', true);
set local role authenticated;
select throws_ok($$ select * from public.paginas_modo $$, '42501', null, 'authenticated no lee paginas_modo');
select throws_ok($$ insert into public.paginas_modo (slug, resultado) values ('de-la-app', 'vigente') $$, '42501', null, 'authenticated no inserta en paginas_modo');
select throws_ok($$ update public.paginas_modo set resultado = 'terminada' $$, '42501', null, 'authenticated no actualiza paginas_modo');
select throws_ok($$ delete from public.paginas_modo $$, '42501', null, 'authenticated no borra paginas_modo');
reset role;

-- ===== anon: nada =====
select set_config('request.jwt.claims', '', true);
set local role anon;
select throws_ok($$ select * from public.paginas_modo $$, '42501', null, 'anon no lee paginas_modo');
select throws_ok($$ insert into public.paginas_modo (slug, resultado) values ('de-afuera', 'vigente') $$, '42501', null, 'anon no inserta en paginas_modo');
select throws_ok($$ update public.paginas_modo set resultado = 'terminada' $$, '42501', null, 'anon no actualiza paginas_modo');
select throws_ok($$ delete from public.paginas_modo $$, '42501', null, 'anon no borra paginas_modo');
reset role;

-- La fila sembrada al principio sigue intacta: ningún intento de afuera la tocó.
select is((select resultado from public.paginas_modo where slug = 'promo-de-prueba'), 'vista_sin_leer', 'la fila de prueba sigue igual');

select * from finish();
rollback;
