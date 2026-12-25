// Message privé (ex. le mot de Serge Christophe pour son papa) : visible par un seul compte,
// et seulement sur l'appareil qui a ouvert le lien secret « ?merci=… ». Le texte reste dans la base.
import { useEffect, useState } from 'react';
import { db } from './api';

const CLE = 'scolaris_merci';
const lire = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignoré */ } };

// Le lien secret est lu dès le chargement, avant la connexion, puis retiré de l'adresse.
try {
  const u = new URL(location.href); const c = u.searchParams.get('merci');
  if (c && /^[A-Za-z0-9_-]{12,64}$/.test(c)) { ecrire(CLE, c); u.searchParams.delete('merci'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
} catch { /* ignoré */ }

export const aUnMessagePrive = () => !!lire(CLE);

/** S'affiche à l'ouverture, une fois par jour, seulement si le compte connecté est le bon. */
export function MessagePrive({ actif, auRetour }: { actif: boolean; auRetour: (vu: boolean) => void }) {
  const code = lire(CLE);
  const jour = new Date().toISOString().slice(0, 10);
  const [m, setM] = useState<any>(null);
  useEffect(() => {
    if (!actif || !code || lire(`${CLE}_jour`) === jour) { auRetour(false); return; }
    let fini = false;
    db.rpc('message_prive', { p_code: code }).then((r: any) => { if (fini) return; if (r && r.corps) { setM(r); auRetour(true); } else auRetour(false); }).catch(() => auRetour(false));
    return () => { fini = true; };
  }, [actif]);
  if (!m) return null;
  const fermer = () => { ecrire(`${CLE}_jour`, jour); db.rpc('message_prive_vu', { p_code: code }).catch(() => {}); setM(null); };
  const lignes = String(m.corps).split(/\n+/).filter(Boolean);
  return (
    <div className="mp-voile" role="dialog" aria-modal="true" aria-label={m.titre}>
      <div className="mp-boite">
        <div className="mp-haut">
          <svg className="mp-etoiles" viewBox="0 0 400 200" aria-hidden="true">{[[40, 40, 2], [92, 120, 1.4], [150, 30, 1.6], [250, 46, 1.2], [318, 26, 2], [360, 110, 1.5], [210, 150, 1.1], [30, 160, 1.3], [380, 170, 1.2]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.35 + (i % 3) * 0.2} />)}</svg>
          <div className="mp-coeur" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.8 0 5.9 3.8 4.4 7.2C19.5 16.4 12 21 12 21z" fill="currentColor" /></svg></div>
          <small>Rien que pour toi</small>
          <h2>{m.titre}</h2>
        </div>
        <div className="mp-corps">
          {lignes.map((l: string, i: number) => <p key={i} className={i === lignes.length - 1 && lignes.length > 2 ? 'mp-fort' : ''}>{l}</p>)}
          {m.signature && <div className="mp-sign"><span>Avec tout mon amour,</span><b>{m.signature}</b></div>}
        </div>
        <button type="button" className="mp-ok" onClick={fermer}>Merci, mon fils <span aria-hidden="true">❤️</span></button>
        <p className="mp-note">Ce message n’apparaît que sur cet appareil.</p>
      </div>
    </div>
  );
}
