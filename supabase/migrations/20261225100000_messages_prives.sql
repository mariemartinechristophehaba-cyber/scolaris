-- Messages privés : un mot personnel affiché à un seul compte, et seulement sur l'appareil
-- qui a ouvert le lien secret (le code n'est jamais stocké en clair).
create table if not exists public.messages_prives (
  id uuid primary key default gen_random_uuid(),
  profil_id uuid not null references public.profils(id) on delete cascade,
  code_sha256 text not null unique,
  titre text not null,
  corps text not null,
  signature text,
  actif boolean not null default true,
  cree_le timestamptz not null default now(),
  vu_le timestamptz,
  nb_vues integer not null default 0
);
alter table public.messages_prives enable row level security;
revoke all on public.messages_prives from public, anon, authenticated;

create or replace function public.message_prive(p_code text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('id', id, 'titre', titre, 'corps', corps, 'signature', signature)
  from public.messages_prives
  where actif and profil_id = auth.uid()
    and code_sha256 = encode(sha256(convert_to(coalesce(p_code, ''), 'UTF8')), 'hex')
  limit 1;
$$;

create or replace function public.message_prive_vu(p_code text)
returns void language sql security definer set search_path = public as $$
  update public.messages_prives set vu_le = now(), nb_vues = nb_vues + 1
  where actif and profil_id = auth.uid()
    and code_sha256 = encode(sha256(convert_to(coalesce(p_code, ''), 'UTF8')), 'hex');
$$;

revoke all on function public.message_prive(text) from public, anon;
revoke all on function public.message_prive_vu(text) from public, anon;
grant execute on function public.message_prive(text) to authenticated;
grant execute on function public.message_prive_vu(text) to authenticated;
