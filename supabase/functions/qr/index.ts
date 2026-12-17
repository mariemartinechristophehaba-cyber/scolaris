// Compte chaque scan d'un QR code d'affiche, puis renvoie vers le site.
const URL_SB = Deno.env.get('SUPABASE_URL')!;
const CLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

async function empreinte(t: string) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return Array.from(new Uint8Array(h)).slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  const u = new URL(req.url);
  let code = u.searchParams.get('c') || u.pathname.split('/').filter(Boolean).pop() || '';
  code = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const ua = req.headers.get('user-agent') || '';
  const jour = new Date().toISOString().slice(0, 10);
  let cible = '';
  try {
    const r = await fetch(`${URL_SB}/rest/v1/rpc/qr_scanner`, {
      method: 'POST',
      headers: { apikey: CLE, Authorization: `Bearer ${CLE}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_code: code, p_visiteur: await empreinte(ip + '|' + ua + '|' + jour) }),
    });
    if (r.ok) cible = (await r.json()) || '';
  } catch (_) { /* on renvoie quand meme vers le site */ }
  if (!cible) cible = code.startsWith('F') ? 'https://fixproguinee.com/' : 'https://scolarisafrique.com/';
  return new Response(null, { status: 302, headers: { Location: cible, 'Cache-Control': 'no-store' } });
});
