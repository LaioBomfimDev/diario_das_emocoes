-- Diário das Emoções · banco de dados (Supabase / Postgres)
-- Rode este arquivo uma vez no SQL Editor do projeto Supabase (região São Paulo).

-- Perfil de cada pessoa: consentimento LGPD e lista de medicamentos
create table if not exists public.profiles (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  consent_at     timestamptz,
  terms_version  text,
  meds           jsonb not null default '[]'::jsonb,
  updated_at     timestamptz not null default now()
);

-- Um registro por pessoa por dia
create table if not exists public.entries (
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null,
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, date)
);

-- Segurança por linha: cada pessoa só lê e escreve os próprios dados
alter table public.profiles enable row level security;
alter table public.entries  enable row level security;

drop policy if exists "perfil próprio" on public.profiles;
create policy "perfil próprio" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "registros próprios" on public.entries;
create policy "registros próprios" on public.entries
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Exclusão da conta pelo próprio app (exigência da Apple e do Google, e direito previsto na LGPD).
-- Apagar o usuário apaga em cascata o perfil e todos os registros.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
