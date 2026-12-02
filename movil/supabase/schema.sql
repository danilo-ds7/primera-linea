-- Esquema de Supabase para la cuenta de Conociendo · Lector.
-- Pégalo en Supabase → SQL Editor → Run, una sola vez.

create table if not exists public.estudios (
  user_id uuid not null references auth.users (id) on delete cascade,
  cita text not null,
  nota text not null default '',
  actualizado timestamptz not null default now(),
  primary key (user_id, cita)
);

alter table public.estudios enable row level security;

-- Cada persona solo ve y cambia sus propios estudios
create policy "leer mis estudios" on public.estudios for select using (auth.uid() = user_id);
create policy "crear mis estudios" on public.estudios for insert with check (auth.uid() = user_id);
create policy "editar mis estudios" on public.estudios for update using (auth.uid() = user_id);
create policy "borrar mis estudios" on public.estudios for delete using (auth.uid() = user_id);

-- Eliminar la propia cuenta (obligatorio en App Store y Google Play)
create or replace function public.eliminar_mi_cuenta()
returns void
language sql
security definer
set search_path = public
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.eliminar_mi_cuenta() from public;
grant execute on function public.eliminar_mi_cuenta() to authenticated;
