const URL_ = Deno.env.get('SUPABASE_URL')!;
const SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const AN = Deno.env.get('SUPABASE_ANON_KEY')!;
// Nombre maximal de comptes créés par heure, toutes connexions confondues (filet de sécurité contre les robots).
const MAX_HEURE = Number(Deno.env.get('INSCRIPTIONS_MAX_HEURE') ?? '30') || 30;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const rep = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const sr = { apikey: SR, Authorization: `Bearer ${SR}`, 'Content-Type': 'application/json' };
const txt = (v: unknown, max = 120) => String(v ?? '').trim().slice(0, max);

async function bloque(cle: string) {
  try {
    const r = await fetch(`${URL_}/rest/v1/rpc/connexion_bloquee`, { method: 'POST', headers: sr, body: JSON.stringify({ p_tel: cle }) });
    return r.ok ? (await r.json()) === true : false;
  } catch { return false; }
}
async function noter(cle: string) {
  try { await fetch(`${URL_}/rest/v1/rpc/connexion_resultat`, { method: 'POST', headers: sr, body: JSON.stringify({ p_tel: cle, p_succes: false }) }); } catch { /* ignoré */ }
}
async function tropDInscriptions() {
  try {
    const r = await fetch(`${URL_}/rest/v1/rpc/inscriptions_derniere_heure`, { method: 'POST', headers: sr, body: '{}' });
    return r.ok ? Number(await r.json()) >= MAX_HEURE : false;
  } catch { return false; }
}
// Adresse du client : l'en-tête posé par Cloudflare (devant Supabase) passe avant x-forwarded-for, que le client
// peut falsifier. Le plafond global (tropDInscriptions) protège même si l'adresse est falsifiée.
function adresse(req: Request) {
  const directe = req.headers.get('cf-connecting-ip');
  if (directe) return directe.trim();
  return (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return rep({ message: 'Méthode non autorisée' }, 405);
  let c: any;
  try { c = await req.json(); } catch { return rep({ message: 'Requête invalide' }, 400); }
  const email = txt(c.email, 200).toLowerCase();
  const mdp = String(c.mot_de_passe ?? '');
  const d = c.data ?? {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return rep({ message: 'Adresse e-mail invalide' }, 400);
  if (mdp.length < 8 || mdp.length > 72 || !/[A-Z]/.test(mdp) || !/[a-z]/.test(mdp) || !/\d/.test(mdp)) return rep({ message: 'Le mot de passe doit avoir 8 caractères, une majuscule, une minuscule et un chiffre' }, 400);
  const eleves = Number(d.eleves); const classes = Number(d.classes);
  const pays = /^[A-Z]{2}$/.test(String(d.pays ?? '')) ? String(d.pays) : 'GN';
  const meta = {
    pays, prenom: txt(d.prenom, 80), nom: txt(d.nom, 80), telephone: String(d.telephone ?? '').replace(/\D/g, '').slice(0, 15),
    etablissement: txt(d.etablissement), ville: txt(d.ville, 80), quartier: txt(d.quartier, 80), tel_ecole: String(d.tel_ecole ?? '').replace(/\D/g, '').slice(0, 15),
    eleves, classes, niveaux: Array.isArray(d.niveaux) ? d.niveaux.map((x: unknown) => txt(x, 30)).slice(0, 6) : [],
    source: /^[a-z]{2,12}$/.test(String(d.source ?? '')) ? String(d.source) : 'direct',
  };
  // Le numéro est vérifié en détail par la base, selon le pays de l'école.
  if (!meta.prenom || !meta.nom || meta.telephone.length < 7 || (pays === 'GN' && meta.telephone.length !== 9) || meta.etablissement.length < 2) return rep({ message: 'Informations incomplètes' }, 400);
  if (!Number.isInteger(eleves) || eleves < 1 || eleves > 50000 || !Number.isInteger(classes) || classes < 1 || classes > 2000) return rep({ message: 'Nombre d’élèves ou de classes invalide' }, 400);
  const ip = adresse(req);
  const cle = `inscription:${ip || 'inconnu'}`;
  if (await bloque(cle)) return rep({ message: 'Trop d’inscriptions depuis cette connexion, réessayez dans 15 minutes' }, 429);
  if (await tropDInscriptions()) return rep({ message: 'Beaucoup d’inscriptions en ce moment, réessayez dans une heure ou écrivez-nous sur WhatsApp' }, 429);
  const cree = await fetch(`${URL_}/auth/v1/admin/users`, { method: 'POST', headers: sr, body: JSON.stringify({ email, password: mdp, email_confirm: true, user_metadata: meta }) });
  if (!cree.ok) {
    const e = await cree.json().catch(() => ({}));
    const code = String(e.error_code ?? e.code ?? '');
    if (cree.status === 422 || code === 'email_exists') return rep({ message: 'Un compte existe déjà avec cet e-mail. Connectez-vous ou utilisez une autre adresse.' }, 400);
    console.error('creation compte', cree.status, code);
    return rep({ message: 'Le compte n’a pas pu être créé. Vérifiez votre numéro de téléphone, il est peut-être déjà utilisé.' }, 400);
  }
  await noter(cle);
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: AN, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: mdp }) });
  if (!r.ok) return rep({ message: 'Compte créé. Connectez-vous pour continuer.' }, 400);
  return rep(await r.json());
});
