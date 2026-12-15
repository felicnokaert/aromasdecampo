-- Prueba de sincronizar_eventos en una base Postgres vacía (NO correr en producción).
-- Uso: psql -v ON_ERROR_STOP=1 -d <base_vacia> -f supabase/tests/sync_booking_test.sql
create extension if not exists btree_gist;
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;

create table public.cabanas (id smallint primary key, nombre text not null);
create table public.reservas (
  id bigint generated always as identity primary key, cabana_id smallint not null references public.cabanas(id),
  entrada date not null, salida date not null, estado text not null default 'pendiente', origen text not null default 'web',
  nombre text, codigo text, notas text, creada timestamptz not null default now(), externo_uid text,
  exclude using gist (cabana_id with =, daterange(entrada, salida) with &&) where (estado in ('confirmada','bloqueo')));
create unique index on public.reservas (externo_uid) where externo_uid is not null;
create table public.calendarios_externos (id bigint primary key, cabana_id smallint not null, plataforma text not null, url text,
  ultima_sync timestamptz, ultimo_error text, error_desde timestamptz, eventos int);
create table public.alertas (id bigint generated always as identity primary key, clave text unique, tipo text not null default 'aviso',
  mensaje text not null, creada timestamptz not null default now(), enviada boolean not null default false);

\i supabase/sync_booking.sql

insert into public.cabanas values (1, 'Sofía');
insert into public.calendarios_externos (id, cabana_id, plataforma) values (1, 1, 'booking'), (5, 1, 'airbnb');
-- reserva cargada a mano por WhatsApp
insert into public.reservas (cabana_id, entrada, salida, estado, origen, nombre)
values (1, current_date + 10, current_date + 12, 'confirmada', 'whatsapp', 'Juan');

create function pg_temp.ev(uid text, d1 int, d2 int, res text) returns jsonb language sql as
$$ select jsonb_build_object('uid', uid, 'entrada', current_date + d1, 'salida', current_date + d2, 'resumen', res) $$;
create function pg_temp.check(ok boolean, msg text) returns void language plpgsql as
$$ begin if not ok then raise exception 'FALLÓ: %', msg; end if; raise notice 'ok: %', msg; end $$;

-- 1) Booking: reserva nueva (llega como CLOSED) + eco exacto de la de WhatsApp + una que se pisa con la de WhatsApp
select public.sincronizar_eventos(1, jsonb_build_array(
  pg_temp.ev('b1', 20, 23, 'CLOSED - Not available'),
  pg_temp.ev('b-eco', 10, 12, 'CLOSED - Not available'),
  pg_temp.ev('b-doble', 11, 13, 'CLOSED - Not available')));
select pg_temp.check((select estado = 'confirmada' and nombre = 'Reserva de Booking' from public.reservas where externo_uid = 'booking:1:b1'),
  'Booking: la reserva queda confirmada');
select pg_temp.check(exists (select 1 from public.alertas where clave = 'nueva:booking:1:b1' and mensaje like '%cerraste vos en Booking%'),
  'Booking: aviso de reserva nueva (va por email)');
select pg_temp.check(not exists (select 1 from public.alertas where clave like '%b-eco'), 'Booking: el eco de una reserva nuestra no avisa');
select pg_temp.check(exists (select 1 from public.alertas where clave = 'doble:booking:1:b-doble' and tipo = 'doble'),
  'Booking: si se pisa con una reserva a mano, avisa doble reserva');

-- 2) Booking cancela b1 → se libera y avisa
select public.sincronizar_eventos(1, jsonb_build_array(
  pg_temp.ev('b-eco', 10, 12, 'CLOSED - Not available'), pg_temp.ev('b-doble', 11, 13, 'CLOSED - Not available')));
select pg_temp.check((select estado = 'cancelada' from public.reservas where externo_uid = 'booking:1:b1'), 'Booking: cancelada allá, liberada acá');
select pg_temp.check(exists (select 1 from public.alertas where clave = 'cancel:booking:1:b1'), 'Booking: aviso de cancelación');

-- 3) Airbnb sigue igual: "Not available" es día cerrado (sin aviso), "Reserved" es reserva (con aviso)
select public.sincronizar_eventos(5, jsonb_build_array(
  pg_temp.ev('a-cerrado', 30, 32, 'Airbnb (Not available)'), pg_temp.ev('a-res', 40, 42, 'Reserved')));
select pg_temp.check((select estado = 'bloqueo' from public.reservas where externo_uid = 'airbnb:1:a-cerrado'), 'Airbnb: Not available queda como bloqueo');
select pg_temp.check(not exists (select 1 from public.alertas where clave like '%a-cerrado'), 'Airbnb: el día cerrado no avisa');
select pg_temp.check(exists (select 1 from public.alertas where clave = 'nueva:airbnb:1:a-res'), 'Airbnb: la reserva avisa');
