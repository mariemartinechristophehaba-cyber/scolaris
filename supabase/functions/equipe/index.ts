// Gestion de l'équipe d'une école. Réservé au fondateur : le jeton de l'appelant est vérifié ici.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const AN = Deno.env.get('SUPABASE_ANON_KEY')!;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const rep = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const sr = { apikey: SR, Authorization: `Bearer ${SR}`, 'Content-Type': 'application/json' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROLES = ['directeur', 'comptable', 'caissier', 'secretaire'];

function motDePasse() {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => a[x % a.length]).join('');
}
// Adresse technique d'un membre sans e-mail : aléatoire, pour qu'on ne puisse pas la deviner à partir du numéro
// (la connexion passe par le numéro, la fonction connexion-telephone retrouve l'adresse dans profils).
function emailTechnique() {
  const h = Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => x.toString(16).padStart(2, '0')).join('');
  return `m-${h}@membres.scolaris.app`;
}
const lire = async (q: string) => { const r = await fetch(`${URL_}/rest/v1/${q}`, { headers: sr }); return r.ok ? await r.json() : []; };

// Même règle que la base : Guinée sur 9 chiffres, autres pays avec l'indicatif.
function normaliser(v: string, p: any) {
  let d = v.replace(/\D/g, '').replace(/^00/, '');
  if (!p || p.code === 'GN') return d.replace(/^224(?=\d{9}$)/, '');
  const n = d.length - p.indicatif.length;
  if (d.startsWith(p.indicatif) && n >= p.ch_min && n <= p.ch_max) return d;
  if (p.zero_initial && d.startsWith('0') && d.length - 1 >= p.ch_min && d.length - 1 <= p.ch_max) d = d.slice(1);
  return d.length >= p.ch_min && d.length <= p.ch_max ? p.indicatif + d : d;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return rep({ message: 'Méthode non autorisée' }, 405);
  const jeton = req.headers.get('Authorization') ?? '';
  const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: AN, Authorization: jeton } });
  if (!u.ok) return rep({ message: 'Connexion requise' }, 401);
  const moi = await u.json();
  let c: any;
  try { c = await req.json(); } catch { return rep({ message: 'Requête invalide' }, 400); }
  const etab = String(c.etablissement_id ?? '');
  if (!UUID.test(etab) || !UUID.test(moi.id ?? '')) return rep({ message: 'Requête invalide' }, 400);
  const droit = await lire(`membres?etablissement_id=eq.${etab}&profil_id=eq.${moi.id}&actif=is.true&role=eq.fondateur&select=id`);
  if (!droit.length) return rep({ message: 'Seul le fondateur peut gérer l’équipe' }, 403);

  if (c.action === 'ajouter') {
    const prenom = String(c.prenom ?? '').trim(); const nom = String(c.nom ?? '').trim(); const role = String(c.role ?? '');
    const e = (await lire(`etablissements?id=eq.${etab}&select=pays,pays_ref(code,indicatif,ch_min,ch_max,zero_initial)`))[0];
    const pays = e?.pays_ref ?? null;
    const tel = normaliser(String(c.telephone ?? ''), pays);
    const emailSaisi = String(c.email ?? '').trim().toLowerCase();
    if (!prenom || !nom) return rep({ message: 'Indiquez le prénom et le nom' }, 400);
    if (tel.length < 7 || tel.length > 15) return rep({ message: 'Numéro de téléphone invalide' }, 400);
    if (!ROLES.includes(role)) return rep({ message: 'Choisissez un rôle' }, 400);
    if (emailSaisi && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailSaisi)) return rep({ message: 'Adresse e-mail invalide' }, 400);
    let existants = await lire(`profils?telephone=eq.${encodeURIComponent(tel)}&select=id`);
    if (!existants.length && emailSaisi) existants = await lire(`profils?email=eq.${encodeURIComponent(emailSaisi)}&select=id`);
    let profil = existants[0]?.id as string | undefined; let mdp: string | null = null;
    if (profil === moi.id) return rep({ message: 'Ce numéro est celui de votre propre compte' }, 400);
    if (!profil) {
      mdp = motDePasse();
      const email = emailSaisi || emailTechnique();
      const r = await fetch(`${URL_}/auth/v1/admin/users`, { method: 'POST', headers: sr, body: JSON.stringify({ email, password: mdp, email_confirm: true, user_metadata: { prenom, nom, telephone: tel, pays: e?.pays ?? 'GN', mdp_temporaire: true } }) });
      const d = await r.json();
      if (!r.ok) return rep({ message: /already|exists|registered/i.test(JSON.stringify(d)) ? 'Un compte existe déjà avec cette adresse e-mail' : 'Création du compte impossible : vérifiez le numéro de téléphone' }, 400);
      profil = d.id;
    }
    // Inscrit avec le jeton du fondateur : le journal retient qui a ajouté ce membre.
    const m = await fetch(`${URL_}/rest/v1/membres?on_conflict=etablissement_id,profil_id`, { method: 'POST', headers: { apikey: AN, Authorization: jeton, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ etablissement_id: etab, profil_id: profil, role, actif: true }) });
    if (!m.ok) return rep({ message: 'Ajout du membre impossible' }, 400);
    return rep({ ok: true, telephone: tel, mot_de_passe: mdp, existant: !mdp });
  }

  if (c.action === 'reinitialiser') {
    if (!UUID.test(String(c.membre_id ?? ''))) return rep({ message: 'Requête invalide' }, 400);
    const l = await lire(`membres?id=eq.${c.membre_id}&etablissement_id=eq.${etab}&select=profil_id,role,profils(telephone)`);
    const cible = l[0];
    if (!cible || cible.role === 'fondateur') return rep({ message: 'Membre introuvable' }, 404);
    // Un compte présent dans une autre école ne peut pas être repris depuis celle-ci.
    const autres = await lire(`membres?profil_id=eq.${cible.profil_id}&etablissement_id=neq.${etab}&select=id`);
    if (autres.length) return rep({ message: 'Ce compte travaille aussi dans une autre école : il doit utiliser « Mot de passe oublié »' }, 400);
    const mdp = motDePasse();
    const r = await fetch(`${URL_}/auth/v1/admin/users/${cible.profil_id}`, { method: 'PUT', headers: sr, body: JSON.stringify({ password: mdp, user_metadata: { mdp_temporaire: true } }) });
    if (!r.ok) return rep({ message: 'Réinitialisation impossible' }, 400);
    return rep({ ok: true, telephone: cible.profils?.telephone ?? '', mot_de_passe: mdp });
  }
  return rep({ message: 'Action inconnue' }, 400);
});
