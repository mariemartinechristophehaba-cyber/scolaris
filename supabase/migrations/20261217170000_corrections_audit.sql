-- Corrections de l'audit du 17/12/2026.

-- 1. Activation Pilotage : un mauvais code ne grille plus le code en attente.
--    5 erreurs en 15 minutes bloquent l'activation 15 minutes (même compteur que la connexion),
--    le code reste valable jusqu'à son expiration (24 h).
create or replace function public.pilotage_activer(p_code text, p_identifiant text, p_mdp text)
 returns boolean
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare a app.pilotage_acces; em text;
begin
  if length(trim(coalesce(p_identifiant,''))) < 3 then raise exception 'L''identifiant doit faire au moins 3 caractères.'; end if;
  if length(coalesce(p_mdp,'')) < 10 then raise exception 'Le mot de passe doit faire au moins 10 caractères.'; end if;
  if public.connexion_bloquee('pilotage:activation') then
    raise exception 'Trop d''essais. Réessaie dans 15 minutes.';
  end if;
  select * into a from app.pilotage_acces x
   where x.code_hash is not null and x.code_expire > now()
     and extensions.crypt(upper(trim(p_code)), x.code_hash) = x.code_hash
   limit 1 for update;
  if a is null then
    perform public.connexion_resultat('pilotage:activation', false);
    return false;
  end if;
  em := app.pilotage_email(p_identifiant);
  if exists (select 1 from auth.users where email = em and id <> a.profil_id) then raise exception 'Cet identifiant est déjà pris.'; end if;
  update auth.users set email = em, encrypted_password = extensions.crypt(p_mdp, extensions.gen_salt('bf')), updated_at = now() where id = a.profil_id;
  update auth.identities set identity_data = identity_data || jsonb_build_object('email', em), updated_at = now() where user_id = a.profil_id and provider = 'email';
  delete from auth.sessions where user_id = a.profil_id;
  update app.pilotage_acces set email = em, identifiant = trim(p_identifiant), code_hash = null, code_expire = null, essais = 0 where profil_id = a.profil_id;
  perform public.connexion_resultat('pilotage:activation', true);
  return true;
end
$function$;

-- 2. Statistiques publiques : plafond par jour et par source, pour qu'un robot ne puisse pas les gonfler sans limite.
create or replace function public.noter_arrivee(p_source text)
 returns void
 language sql
 security definer
 set search_path to ''
as $function$
  insert into public.arrivees (jour, source, visites) values (current_date, app.source_propre(p_source), 1)
  on conflict (jour, source) do update set visites = public.arrivees.visites + 1
  where public.arrivees.visites < 5000;
$function$;

create or replace function public.noter_clic(p_cible text)
 returns void
 language sql
 security definer
 set search_path to ''
as $function$
  insert into public.vitrine_clics (jour, cible, clics)
  select current_date, p_cible, 1
  where p_cible in ('inscription','whatsapp','demo','connexion','video','chaine')
  on conflict (jour, cible) do update set clics = public.vitrine_clics.clics + 1
  where public.vitrine_clics.clics < 5000;
$function$;

-- 3. verifier_carte : noms de tables qualifiés et search_path vide (comme les autres fonctions).
do $$
declare d text;
begin
  d := pg_get_functiondef('public.verifier_carte(text)'::regprocedure);
  d := regexp_replace(d, '\m(from|join)\s+(eleves|etablissements|annees_scolaires|inscriptions|classes|enseignants|notes|matieres)\M', '\1 public.\2', 'gi');
  d := replace(d, 'SET search_path TO ''public''', 'SET search_path TO ''''');
  execute d;
end $$;

-- 4. Plafond global des inscriptions (en plus de la limite par connexion) : lu par la fonction inscription-ecole.
create or replace function public.inscriptions_derniere_heure()
 returns integer
 language sql
 stable
 security definer
 set search_path to ''
as $function$ select count(*)::int from auth.users where created_at > now() - interval '1 hour'; $function$;
revoke all on function public.inscriptions_derniere_heure() from public, anon, authenticated;
grant execute on function public.inscriptions_derniere_heure() to service_role;

-- 5. Comptes du personnel : adresse technique non devinable (avant : <téléphone>@membres.scolaris.app),
--    pour qu'on ne puisse pas essayer des mots de passe directement sur Supabase en contournant le blocage par numéro.
do $$
declare u record; em text;
begin
  for u in select id from auth.users where email like '%@membres.scolaris.app' and email !~ '^m-[0-9a-f]{20}@' loop
    em := 'm-' || encode(extensions.gen_random_bytes(10), 'hex') || '@membres.scolaris.app';
    update auth.users set email = em, updated_at = now() where id = u.id;
    update auth.identities set identity_data = identity_data || jsonb_build_object('email', em), updated_at = now()
     where user_id = u.id and provider = 'email';
    update public.profils set email = em where id = u.id;
  end loop;
end $$;

-- 6. Index des clés étrangères signalés par l'analyseur Supabase.
create index if not exists ix_matieres_etablissement on public.matieres (etablissement_id);
create index if not exists ix_notes_etablissement on public.notes (etablissement_id);
create index if not exists ix_profils_pays on public.profils (pays);
create index if not exists ix_salaires_etablissement on public.salaires (etablissement_id);
create index if not exists ix_chariow_ventes_etablissement on app.chariow_ventes (etablissement_id);
create index if not exists ix_chariow_ventes_paiement on app.chariow_ventes (paiement_id);
