-- Dit à l'application si l'offre « 1 mois gratuit » est en cours (le déclencheur mois_gratuit existe).
-- Quand app.rebrancher_chariow() supprime le déclencheur, la réponse passe à false et les tarifs réapparaissent.
create or replace function public.offre_mois_gratuit() returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from pg_catalog.pg_trigger
                 where tgname = 'mois_gratuit' and tgrelid = 'public.abonnements'::regclass and tgenabled <> 'D');
$$;
revoke all on function public.offre_mois_gratuit() from public;
grant execute on function public.offre_mois_gratuit() to anon, authenticated;
