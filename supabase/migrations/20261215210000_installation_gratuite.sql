-- École pas encore payée (statut « attente ») : elle peut s'installer gratuitement
-- (classes, élèves, frais, reprise des anciens paiements, réglages).
-- Les nouveaux paiements et les relances restent réservés aux écoles abonnées.

create or replace function app.abonnement_ouvert(p_etab uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select coalesce((select case when a.statut = 'attente' then true
                               else a.statut <> 'suspendu' and a.fin + 7 >= current_date end
                   from public.abonnements a where a.etablissement_id = p_etab), true);
$$;

create or replace function app.tg_activation_requise() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if exists (select 1 from public.abonnements a where a.etablissement_id = new.etablissement_id and a.statut = 'attente')
     and (tg_table_name <> 'paiements' or coalesce(new.origine::text, '') <> 'import') then
    raise exception 'Votre école est prête : activez votre abonnement pour encaisser les paiements et relancer les parents.' using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists activation_requise on public.paiements;
create trigger activation_requise before insert on public.paiements for each row execute function app.tg_activation_requise();
drop trigger if exists activation_requise on public.rappels;
create trigger activation_requise before insert on public.rappels for each row execute function app.tg_activation_requise();

-- L'école en installation n'est plus « en lecture seule ».
do $$
declare d text := pg_get_functiondef('public.abonnement_etat(uuid)'::regprocedure);
begin
  if position($q$v_sit in ('expire','suspendu','attente')$q$ in d) = 0 then raise exception 'abonnement_etat a changé'; end if;
  execute replace(d, $q$v_sit in ('expire','suspendu','attente')$q$, $q$v_sit in ('expire','suspendu')$q$);
end $$;
