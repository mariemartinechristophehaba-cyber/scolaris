// Thème des fêtes : affiché tout seul du 1er au 26 décembre (retiré après Noël à la demande de Serge Christophe) (accueil décoré, bonnet sur le logo, message une fois par école).
import { useEffect, useState } from 'react';

const auj = () => new Date();
export const estFetes = (d = auj()) => d.getMonth() === 11 && d.getDate() <= 26;
export const estNouvelAn = (d = auj()) => d.getMonth() === 0 && d.getDate() <= 6;
const saison = (d = auj()) => (d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear());
const lire = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignoré */ } };

export const salutFetes = () => (estNouvelAn() ? `Bonne année ${saison() + 1}` : 'Joyeux Noël');

export function Bonnet({ petit }: { petit?: boolean }) {
  if (!estFetes()) return null;
  return (
    <svg className={petit ? 'n-bonnet petit' : 'n-bonnet'} viewBox="0 0 60 50" aria-hidden="true">
      <path d="M8 38 C14 14 30 4 46 10 C40 16 40 26 44 36 Z" fill="#D42A2A" />
      <path d="M46 10 C52 12 54 18 50 22" fill="none" stroke="#D42A2A" strokeWidth="5" strokeLinecap="round" />
      <circle cx="51" cy="24" r="6" fill="#fff" />
      <rect x="2" y="34" width="48" height="12" rx="6" fill="#fff" />
    </svg>
  );
}

const FLOCONS = Array.from({ length: 42 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin(i * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
  const d = [2, 3, 3, 4, 5, 6][Math.floor(r(1) * 6)];
  return { left: `${(r(2) * 100).toFixed(1)}%`, width: d, height: d, opacity: 0.3 + r(3) * 0.55, animationDuration: `${(9 + r(4) * 10).toFixed(1)}s`, animationDelay: `${(-r(5) * 19).toFixed(1)}s`, filter: r(6) > 0.6 ? 'blur(1px)' : undefined };
});

/** Décor de l'accueil : cadeaux suspendus, Père Noël à la guirlande, neige (désactivable). */
export function DecoFetes() {
  const [neige, setNeige] = useState(() => lire('scolaris_neige') !== 'non');
  if (!estFetes()) return null;
  const basculer = () => { setNeige(!neige); ecrire('scolaris_neige', neige ? 'non' : 'oui'); };
  return (
    <>
      <div className="n-deco" aria-hidden="true">
        <div className="n-cad"><img src="/img/noel/cadeaux.webp" alt="" /></div>
        <img className="n-sa" src="/img/noel/santa.webp" alt="" />
      </div>
      <button type="button" className="n-tog" onClick={basculer} aria-label={neige ? 'Arrêter la neige' : 'Faire tomber la neige'} title={neige ? 'Arrêter la neige' : 'Faire tomber la neige'}>❄️</button>
      {neige && <div className="n-neige" aria-hidden="true">{FLOCONS.map((s, i) => <i key={i} style={s} />)}</div>}
    </>
  );
}

/** Carte « Joyeuses fêtes » en haut de l'accueil, fermable. */
export function CarteFetes() {
  const k = `scolaris_fetes_carte_${saison()}`;
  const [vue, setVue] = useState(() => !!lire(k));
  if (!estFetes() || vue) return null;
  const na = estNouvelAn();
  return (
    <div className="n-carte">
      <svg className="n-motif" viewBox="0 0 100 100" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><g transform="translate(50 50)">{[0, 1, 2, 3, 4, 5].map((n) => <g key={n} transform={`rotate(${n * 60})`}><path d="M0 0V-44M0-30l-9-9M0-30l9-9M0-16l-7-7M0-16l7-7" /></g>)}</g></svg>
      <div className="n-ic"><img src="/img/noel/cadeau.webp" alt="" /></div>
      <div className="n-t">
        <small>Joyeuses fêtes</small>
        <b>{na ? `Bonne année ${saison() + 1} de la part de Scolaris` : 'Joyeux Noël de la part de Scolaris'}</b>
        <span>Merci pour votre confiance en {saison()}. Belle année {saison() + 1} à votre école !</span>
      </div>
      <button type="button" className="n-x" onClick={() => { ecrire(k, '1'); setVue(true); }} aria-label="Fermer">✕</button>
    </div>
  );
}

/** Message de Noël : s'ouvre une seule fois par école et par saison. */
export function FenetreFetes({ eid, ecole }: { eid: string; ecole: string }) {
  const k = `scolaris_fetes_vu_${eid}_${saison()}`;
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => { if (estFetes() && eid && !lire(k)) { const t = setTimeout(() => setOuvert(true), 900); return () => clearTimeout(t); } }, [k, eid]);
  if (!ouvert) return null;
  const fermer = () => { ecrire(k, '1'); setOuvert(false); };
  const na = estNouvelAn();
  return (
    <div className="n-modal" role="dialog" aria-modal="true" aria-label={salutFetes()} onClick={(e) => { if (e.target === e.currentTarget) fermer(); }}>
      <div className="n-boite">
        <div className="n-scene">
          <svg className="n-sol" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 C70 14 130 34 200 24 C270 14 330 32 400 20 V60 H0Z" fill="#EAF1FF" /><path d="M0 44 C90 30 160 48 230 40 C300 32 350 46 400 38 V60 H0Z" fill="#fff" /></svg>
          <img className="n-compo" src="/img/noel/scene.webp" alt="" />
        </div>
        <small>{salutFetes()}</small>
        <h2>{ecole}</h2>
        <p>{na ? `Toute l’équipe Scolaris vous souhaite, à vous, à vos enseignants et à vos élèves, une excellente année ${saison() + 1}.` : 'Toute l’équipe Scolaris vous souhaite, à vous, à vos enseignants et à vos élèves, de très belles fêtes de fin d’année.'}</p>
        <button type="button" className="n-ok" onClick={fermer}>{na ? 'Merci, bonne année ! 🎉' : 'Merci, joyeuses fêtes ! 🎄'}</button>
      </div>
    </div>
  );
}
