-- Estadísticas: que también se guarden los clics que hoy se pierden
-- (botón Reservar del recorrido 3D, cabaña elegida en 3D, noches buscadas,
-- opiniones abiertas y filtros de la guía). Sin esto, esos clics no se cuentan.
alter table public.eventos drop constraint if exists eventos_tipo_check;
alter table public.eventos add constraint eventos_tipo_check check (tipo in (
  'visita','whatsapp','calendario','cotizacion','solicitud','pregunta','video',
  'reservar_3d','cabana_3d','noches','opiniones','guia_filtro'));

create or replace function public.registrar_evento(p_tipo text, p_detalle text default null, p_fuente text default null)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if p_tipo not in ('visita','whatsapp','calendario','cotizacion','pregunta','video',
                    'reservar_3d','cabana_3d','noches','opiniones','guia_filtro') then return; end if;
  insert into public.eventos (tipo, detalle, fuente)
  values (p_tipo, left(p_detalle, 120), left(p_fuente, 40));
end $$;
