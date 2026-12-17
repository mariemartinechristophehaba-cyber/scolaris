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

// Numéros enregistrés : guinéens sur 9 chiffres, autres pays avec l'indicatif (ex. 221771234567).
// On accepte la saisie avec ou sans indicatif : si un seul compte correspond, on le retient.
async function emailDe(tel: string): Promise<string | null> {
  const r = await fetch(`${URL_}/rest/v1/profils?telephone=eq.${encodeURIComponent(tel)}&select=email`, { headers: sr });
  if (r.ok) { const l = await r.json(); if (l[0]?.email) return l[0].email; }
  if (tel.length < 7) return null;
  const court = tel.replace(/^0/, '');
  const q = await fetch(`${URL_}/rest/v1/profils?telephone=like.*${encodeURIComponent(court)}&select=email,telephone&limit=5`, { headers: sr });
  if (!q.ok) return null;
  const l = (await q.json()).filter((x: any) => String(x.telephone).endsWith(court) && String(x.telephone).length - court.length === 3);
  return l.length === 1 ? l[0].email ?? null : null;
}

// Si ce contrôle est indisponible, la connexion continue de fonctionner.
async function bloque(tel: string) {
  try {
    const r = await fetch(`${URL_}/rest/v1/rpc/connexion_bloquee`, { method: 'POST', headers: sr, body: JSON.stringify({ p_tel: tel }) });
    return r.ok ? (await r.json()) === true : false;
  } catch { return false; }
}
async function noter(tel: string, succes: boolean) {
  try { await fetch(`${URL_}/rest/v1/rpc/connexion_resultat`, { method: 'POST', headers: sr, body: JSON.stringify({ p_tel: tel, p_succes: succes }) }); } catch { /* ignoré */ }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return rep({ message: 'Méthode non autorisée' }, 405);
  let c: any;
  try { c = await req.json(); } catch { return rep({ message: 'Requête invalide' }, 400); }
  const tel = String(c.telephone ?? '').replace(/\D/g, '').replace(/^00/, '').replace(/^224(?=\d{9}$)/, '');
  if (!tel || tel.length > 15) return rep({ message: 'Numéro invalide' }, 400);
  const email = await emailDe(tel);
  if (c.action === 'recuperation') {
    if (email && !email.endsWith('@membres.scolaris.app')) {
      const redirect = typeof c.redirect === 'string' ? `?redirect_to=${encodeURIComponent(c.redirect)}` : '';
      await fetch(`${URL_}/auth/v1/recover${redirect}`, { method: 'POST', headers: { apikey: AN, 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    }
    return rep({ ok: true });
  }
  if (!email) return rep({ message: 'Identifiants incorrects' }, 400);
  if (await bloque(tel)) return rep({ message: 'Trop de tentatives, réessayez dans 15 minutes' }, 429);
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: AN, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: String(c.mot_de_passe ?? '') }) });
  if (!r.ok) { await noter(tel, false); return rep({ message: 'Identifiants incorrects' }, 400); }
  await noter(tel, true);
  return rep(await r.json());
});
