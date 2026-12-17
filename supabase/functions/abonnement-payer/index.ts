// Paiement de l'abonnement en un geste (comme FixPro) : Scolaris demande à Chariow une page de paiement
// déjà remplie (nom, numéro qui paie, e-mail, produit, école). La personne confirme sur son téléphone.
// Sans clé Chariow configurée, on renvoie le lien boutique habituel.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const AN = Deno.env.get('SUPABASE_ANON_KEY')!;
const SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const CLE = (Deno.env.get('CHARIOW_API_KEY') ?? '').trim();
// Site principal (retour après paiement par défaut) et domaines Scolaris acceptés comme adresse de retour.
const SITE = (Deno.env.get('SITE_URL') ?? 'https://scolarisafrique.com').replace(/\/+$/, '');
const DOMAINES = new Set(['scolarisafrique.com', 'www.scolarisafrique.com', 'monscolaris.com', 'www.monscolaris.com', 'scolaris-murex.vercel.app', new URL(SITE).hostname]);
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const rep = (b: unknown, s = 200) => new Response(JSON.stringify(b, null, 1), { status: s, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MOYENS = ['orange_money', 'mtn_money', 'mobile_money', 'carte'];
const PERIODES = ['mois', '3mois', '6mois', 'an', 'sms'];
const SRH = { apikey: SR, Authorization: `Bearer ${SR}`, 'Content-Type': 'application/json' };
const vraiEmail = (x: any) => typeof x === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x) && !/@membres\.scolaris\.app$/.test(x);
const chariow = (chemin: string, init: RequestInit = {}) => fetch(`https://api.chariow.com/v1${chemin}`, { ...init, headers: { Authorization: `Bearer ${CLE}`, Accept: 'application/json', 'Content-Type': 'application/json', ...(init.headers || {}) } });
const liste = (d: any) => Array.isArray(d?.data) ? d.data : Array.isArray(d?.data?.data) ? d.data.data : [];

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method === 'GET') {
    if (!CLE) return rep({ cle: 'absente' });
    const q = new URL(req.url).searchParams;
    // Inventaire : lit les produits Chariow (aucune donnée client) pour vérifier les prix. Une fois par minute au plus.
    if (q.get('inventaire')) {
      try {
        const recent = await (await fetch(`${URL_}/rest/v1/rpc/chariow_inventaire_recent`, { method: 'POST', headers: SRH, body: '{}' })).json().catch(() => false);
        if (recent === true) return rep({ message: 'Déjà fait il y a moins d’une minute. Réessayez dans un instant.' }, 429);
        const r = await chariow('/products?per_page=50');
        const d = await r.json().catch(() => ({}));
        if (!r.ok) return rep({ cle: r.status === 401 || r.status === 403 ? 'refusee' : `reponse ${r.status}` });
        const l = liste(d);
        const details = [];
        for (const p of l.slice(0, 50)) { const r2 = await chariow(`/products/${p.id}`); details.push({ resume: p, detail: await r2.json().catch(() => null) }); }
        await fetch(`${URL_}/rest/v1/rpc/chariow_inventaire_enregistrer`, { method: 'POST', headers: SRH, body: JSON.stringify({ p: { liste: d, details } }) });
        return rep({ cle: 'acceptee', produits: l.map((p: any) => `${p.name ?? p.id}`), message: 'Inventaire enregistré. Vous pouvez fermer cette page.' });
      } catch (e) { return rep({ erreur: 'Inventaire indisponible' }); }
    }
    // Vérification ouverte : dit seulement si la clé est acceptée (aucune donnée sensible).
    try { const r = await chariow('/products?per_page=1'); return rep({ cle: r.ok ? 'acceptee' : r.status === 401 || r.status === 403 ? 'refusee' : `reponse ${r.status}` }); }
    catch { return rep({ cle: 'erreur' }); }
  }
  if (req.method !== 'POST') return rep({ message: 'Méthode non autorisée' }, 405);
  const jeton = req.headers.get('Authorization') ?? '';
  const h = { apikey: AN, Authorization: jeton, 'Content-Type': 'application/json' };
  const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: AN, Authorization: jeton } });
  if (!u.ok) return rep({ message: 'Connexion requise' }, 401);
  const moi = await u.json();
  let c: any; try { c = await req.json(); } catch { return rep({ message: 'Requête invalide' }, 400); }
  const etab = String(c.etablissement_id ?? ''); const per = String(c.periode ?? '');
  const moyen = MOYENS.includes(String(c.moyen)) ? String(c.moyen) : '';
  if (!UUID.test(etab) || !PERIODES.includes(per)) return rep({ message: 'Requête invalide' }, 400);
  // Lu avec le jeton de la personne : la base vérifie qu'elle appartient bien à cette école.
  const ra = await fetch(`${URL_}/rest/v1/rpc/abonnement_etat`, { method: 'POST', headers: h, body: JSON.stringify({ p_etab: etab }) });
  if (!ra.ok) return rep({ message: 'Accès refusé' }, 403);
  const abo = await ra.json();
  const lien: string = per === 'sms' ? abo?.pack_sms?.lien : abo?.[`lien_${per}`];
  if (!lien) return rep({ message: 'Paiement en ligne pas encore ouvert pour ce tarif' }, 400);
  if (!CLE) return rep({ url: lien, simple: false });
  const produit = (lien.match(/prd_[a-z0-9]+/i) || [])[0];
  const variante = (() => { try { return new URL(lien).searchParams.get('chw_pvar') || ''; } catch { return ''; } })();
  if (!produit) return rep({ url: lien, simple: false });
  const [pf] = await (await fetch(`${URL_}/rest/v1/profils?id=eq.${moi.id}&select=prenom,nom,telephone,email`, { headers: h })).json().catch(() => [{}]);
  const [et] = await (await fetch(`${URL_}/rest/v1/etablissements?id=eq.${etab}&select=nom,telephone,email,pays,pays_ref(indicatif)`, { headers: h })).json().catch(() => [{}]);
  let email = [pf?.email, moi.email, et?.email].find(vraiEmail);
  if (!email) {
    const f = await (await fetch(`${URL_}/rest/v1/membres?etablissement_id=eq.${etab}&role=eq.fondateur&actif=is.true&select=profils(email)`, { headers: SRH })).json().catch(() => []);
    email = (f || []).map((x: any) => x?.profils?.email).find(vraiEmail);
  }
  if (!email) return rep({ url: lien, simple: false });
  const ind = String(et?.pays_ref?.indicatif ?? '224');
  let tel = String(c.telephone || pf?.telephone || et?.telephone || '').replace(/\D/g, '');
  if (tel.startsWith(ind) && tel.length > ind.length + 6) tel = tel.slice(ind.length);
  const prenom = (pf?.prenom || '').trim() || (et?.nom || 'Ecole').split(' ')[0];
  const nom = (pf?.nom || '').trim() || (et?.nom || 'Scolaris');
  // Retour uniquement vers un domaine Scolaris (jamais vers un autre site), sinon vers le site principal.
  let retour = `${SITE}/abonnement?retour=1`;
  try { const r0 = new URL(String(c.retour || '')); if (DOMAINES.has(r0.hostname) && r0.protocol === 'https:') retour = r0.toString(); } catch { /* adresse par défaut */ }
  const corps: any = {
    product_id: produit, email, first_name: prenom.slice(0, 50), last_name: nom.slice(0, 50),
    phone: { number: tel, country_code: et?.pays || 'GN' }, redirect_url: retour,
    custom_metadata: { scolaris_etab: etab, periode: per, moyen },
  };
  if (variante) corps.price_variant_id = variante;
  try {
    const r = await chariow('/checkout', { method: 'POST', body: JSON.stringify(corps) });
    const d0 = await r.json().catch(() => ({})); const d = d0?.data ?? d0;
    const url = String(d?.payment?.checkout_url ?? '').trim();
    if (r.ok && url.startsWith('https://')) return rep({ url, simple: true });
    console.error('Chariow', r.status, JSON.stringify(d0).slice(0, 300));
  } catch (e) { console.error('Chariow', String(e)); }
  return rep({ url: lien, simple: false });
});
