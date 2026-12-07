-- Base de datos opcional para el Simulador PIENSE II · Matemáticas (Supabase / PostgreSQL)
-- 1) Cree un proyecto gratuito en https://supabase.com
-- 2) Abra "SQL Editor", pegue este archivo y ejecútelo
-- 3) Copie la URL del proyecto y la clave "anon public" en js/config.js
--
-- Los estudiantes (sin iniciar sesión) solo pueden INSERTAR registros; no pueden leer
-- ni modificar los de nadie. El profesor consulta los resultados en el "Table Editor"
-- de Supabase o los descarga en CSV desde ahí.

create table if not exists public.estudiantes (
  id          text primary key,
  nombre      text not null,
  matricula   text,
  grupo       text,
  creado      timestamptz not null default now()
);

create table if not exists public.intentos (
  id              text primary key,
  estudiante_id   text references public.estudiantes(id) on delete cascade,
  nombre          text,
  matricula       text,
  grupo           text,
  modo            text not null,          -- full | area | topic
  descripcion     text,
  correctas       int  not null,
  total           int  not null,
  porcentaje      numeric(5,1),
  segundos        int,
  limite_segundos int,
  por_area        jsonb,                  -- {"num":{"c":6,"n":8}, ...}
  por_contenido   jsonb,                  -- {"a4":{"c":1,"n":1}, ...}
  fecha           timestamptz not null default now()
);

create index if not exists intentos_grupo_idx on public.intentos (grupo, fecha desc);
create index if not exists intentos_matricula_idx on public.intentos (matricula);

alter table public.estudiantes enable row level security;
alter table public.intentos    enable row level security;

drop policy if exists "anon inserta estudiantes" on public.estudiantes;
create policy "anon inserta estudiantes" on public.estudiantes for insert to anon with check (true);

drop policy if exists "anon inserta intentos" on public.intentos;
create policy "anon inserta intentos" on public.intentos for insert to anon with check (true);

-- Vista práctica para el profesor (se consulta desde el panel de Supabase)
create or replace view public.resumen_por_grupo as
select grupo, matricula, nombre,
       count(*)                                   as intentos,
       round(avg(porcentaje), 1)                  as promedio,
       max(porcentaje)                            as mejor,
       max(fecha)                                 as ultimo
from public.intentos
group by grupo, matricula, nombre
order by grupo, nombre;
