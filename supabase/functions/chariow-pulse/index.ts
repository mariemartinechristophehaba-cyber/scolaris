// Réception des Pulses Chariow (vente réussie). La signature est vérifiée dans la base avec le secret whsec_.
// Le secret se règle dans Supabase (Edge Functions > Secrets > CHARIOW_PULSE_SECRET) : il est recopié dans la base.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SEC = (Deno.env.get('CHARIOW_PULSE_SECRET') ?? '').trim();
const H = { apikey: SR, Authorization: `Bearer ${SR}`, 'Content-Type': 'application/json' };

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response('ok', { status: 200 });
  const corps = await req.text();
  if (corps.length > 200000) return new Response('Trop grand', { status: 413 });
  if (SEC.startsWith('whsec_')) {
    await fetch(`${URL_}/rest/v1/rpc/chariow_pulse_secret_definir`, { method: 'POST', headers: H, body: JSON.stringify({ p_valeur: SEC }) }).catch(() => null);
  }
  const signature = req.headers.get('x-chariow-signature') ?? '';
  const r = await fetch(`${URL_}/rest/v1/rpc/chariow_pulse`, {
    method: 'POST', headers: H,
    body: JSON.stringify({ p_corps: corps, p_signature: signature }),
  });
  const t = await r.text();
  if (!r.ok) {
    const refus = /Signature invalide/.test(t);
    console.error('pulse', r.status, t.slice(0, 300));
    return new Response(refus ? 'Signature invalide' : 'Erreur', { status: refus ? 401 : 500 });
  }
  return new Response(t, { status: 200, headers: { 'Content-Type': 'application/json' } });
});
