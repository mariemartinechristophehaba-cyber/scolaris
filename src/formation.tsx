// Académie Scolaris : formation vidéo pas à pas (déc. 2026).
// Les vidéos sont des fichiers MP4 servis par l'application (public/formation/). Un épisode sans vidéo s'affiche « Bientôt ».
// La progression est gardée sur l'appareil, par utilisateur : rien n'est écrit dans la base.
import { useEffect, useRef, useState } from 'react';
import { PiCaretLeftBold, PiCaretRightBold, PiCheckBold, PiClockBold, PiClosedCaptioningBold, PiGiftBold, PiGraduationCapFill, PiHourglassMediumFill, PiLockSimpleFill, PiPlayFill, PiWhatsappLogoFill } from 'react-icons/pi';
import { getSession } from './api';
import { Lien, Titre, naviguer } from './ui';

type Ep = { n: number; m: string; t: string; d: string; a: [string, string]; duree: string; img: string; pos?: string; video?: string; points: string[] };

export const EPISODES: Ep[] = [
  { n: 1, m: 'Bien démarrer', t: "Découvrir l'application", d: "Le tableau de bord, le menu et l'icône sur votre téléphone.", a: ['Votre école', 'dans la poche'], duree: '0:56', img: 'ep01', video: '/formation/ep01.mp4', points: ['Lire le tableau de bord en un coup d’œil', 'Trouver toutes les pages dans le menu', 'Mettre Scolaris sur l’écran d’accueil du téléphone'] },
  { n: 2, m: 'Bien démarrer', t: 'Créer vos classes', d: 'Créez vos classes et leurs niveaux en quelques secondes.', a: ['Vos classes', 'bien rangées'], duree: '0:49', img: 'ep02', video: '/formation/ep02.mp4', points: ['Créer une classe et choisir son niveau', 'Nommer les classes comme dans votre école', 'Voir l’effectif et ce qui reste à encaisser par classe'] },
  { n: 3, m: 'Bien démarrer', t: 'Fixer les frais et les tranches', d: "Le montant de l'année, les tranches et leurs dates limites.", a: ['Les frais', 'en 2 minutes'], duree: '0:56', img: 'ep03', video: '/formation/ep03.mp4', points: ['Ajouter la scolarité, l’inscription ou un autre frais', 'Découper le montant en tranches avec une date limite', 'Accorder une réduction ou une exonération'] },
  { n: 4, m: 'Les élèves', t: 'Ajouter un élève', d: "La fiche de l'élève et le téléphone du parent.", a: ['Un élève', 'en 30 s'], duree: '0:52', img: 'ep04', video: '/formation/ep04.mp4', points: ['Remplir la fiche de l’élève', 'Ne pas oublier le téléphone du parent', 'Retrouver un élève par son nom ou son matricule'] },
  { n: 5, m: 'Les élèves', t: 'Importer la liste de vos élèves', d: 'Toute votre école depuis un fichier Excel.', a: ['Tous vos élèves', "d'un coup"], duree: '0:57', img: 'ep05', video: '/formation/ep05.mp4', points: ['Télécharger le modèle et préparer le fichier', 'Vérifier la correspondance des colonnes', 'Corriger les lignes écartées, puis importer'] },
  { n: 6, m: 'Les élèves', t: 'Reprendre les paiements reçus avant Scolaris', d: 'Les paiements déjà reçus, répartis sur les tranches.', a: ['Rien ne', 'se perd'], duree: '0:49', img: 'ep06', points: ['Importer le total déjà payé par chaque élève', 'Laisser Scolaris répartir sur les tranches', 'Partir avec une situation juste dès le premier jour'] },
  { n: 7, m: 'Les paiements', t: 'Enregistrer un paiement et envoyer le reçu', d: 'Le reçu numéroté, envoyé en image sur WhatsApp.', a: ['Payé ?', 'Reçu envoyé'], duree: '0:56', img: 'ep07', points: ['Enregistrer un paiement en quelques secondes', 'Envoyer le reçu en image sur WhatsApp', 'Annuler et corriger une erreur'] },
  { n: 8, m: 'Les paiements', t: 'Les parents paient depuis leur téléphone', d: "Orange Money et MTN, vers le numéro de l'école.", a: ['Le parent', 'paie à distance'], duree: '0:31', video: '/formation/ep08.mp4', img: 'ep08', points: ['Ajouter le numéro Orange Money ou MTN de l’école', 'Comprendre le paiement déclaré par le parent', 'Vérifier puis valider'] },
  { n: 9, m: 'Les paiements', t: 'Valider les paiements en attente', d: "Vérifier l'argent reçu, puis valider en un geste.", a: ['Chaque franc', 'vérifié'], duree: '0:28', video: '/formation/ep09.mp4', img: 'ep09', points: ['Trouver les paiements en attente', 'Valider ou rejeter', 'Tout valider d’un coup'] },
  { n: 10, m: 'Les paiements', t: 'Relancer les parents en retard', d: 'Un message poli sur WhatsApp, parent après parent.', a: ['Qui doit', 'encore ?'], duree: '0:26', video: '/formation/ep10.mp4', img: 'ep10', points: ['Voir les élèves en retard par classe', 'Relancer un par un sur WhatsApp', 'Enregistrer une promesse de paiement'] },
  { n: 11, m: "Gérer l'école", t: 'Noter les dépenses', d: 'Chaque dépense autorisée, payée et justifiée.', a: ['Vos dépenses', 'notées'], duree: '0:25', video: '/formation/ep11.mp4', img: 'ep11', points: ['Ajouter une dépense et son justificatif', 'Autoriser puis payer', 'Suivre l’argent qui reste en caisse'] },
  { n: 12, m: "Gérer l'école", t: 'Ajouter votre secrétaire ou votre comptable', d: 'Les rôles, les accès et « Qui a fait quoi ».', a: ['Ne travaillez', 'plus seul'], duree: '0:24', video: '/formation/ep12.mp4', img: 'ep12', points: ['Ajouter un membre et choisir son rôle', 'Lui envoyer son accès par WhatsApp', 'Voir qui a fait quoi'] },
  { n: 13, m: "Gérer l'école", t: 'Lire votre tableau de bord', d: 'Vos chiffres de l’année, en une minute chaque matin.', a: ['Vos chiffres', 'en 1 minute'], duree: '0:24', video: '/formation/ep13.mp4', img: 'ep01', points: ['Lire le pourcentage payé et l’argent en caisse', 'Suivre les conseils de Scolaris', 'Comparer avec votre objectif annuel'] },
];
const MODULES = ['Bien démarrer', 'Les élèves', 'Les paiements', "Gérer l'école"];
const SAISON2 = ['Inscriptions et réinscriptions', "Passer à l'année suivante", 'Personnel, photos et cartes', 'Notes et bulletins', 'Parrainage : 1 mois offert'];
const SUPPORT = 'https://wa.me/224629961604?text=' + encodeURIComponent('Bonjour Scolaris, j’ai une question sur la formation : ');

const sec = (d: string) => { const [m, s] = d.split(':').map(Number); return m * 60 + s; };
const enMin = (d: string) => { const s = sec(d); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; };
const TOTAL_MIN = Math.round(EPISODES.reduce((a, e) => a + sec(e.duree), 0) / 60);

// Progression : par utilisateur, sur cet appareil.
type Prog = { fait: number[]; pos: Record<string, number> };
const cle = () => `scolaris_formation_${getSession()?.user?.id || 'invite'}`;
const lire = (): Prog => { try { const p = JSON.parse(localStorage.getItem(cle()) || 'null'); return { fait: Array.isArray(p?.fait) ? p.fait : [], pos: p?.pos || {} }; } catch { return { fait: [], pos: {} }; } };
const ecrire = (p: Prog) => { try { localStorage.setItem(cle(), JSON.stringify(p)); } catch { /* ignoré */ } };
function useProg() {
  const [p, setP] = useState<Prog>(lire);
  const maj = (f: (x: Prog) => Prog) => setP((x) => { const n = f(x); ecrire(n); return n; });
  return { p, maj };
}
const suivant = (p: Prog) => (EPISODES.find((e) => !p.fait.includes(e.n)) || EPISODES[0]);
const pctEp = (p: Prog, e: Ep) => p.fait.includes(e.n) ? 100 : Math.min(95, Math.round(100 * (p.pos[e.n] || 0) / sec(e.duree)));

function Vignette({ e, taille = '', p, prog = true }: { e: Ep; taille?: string; p?: Prog; prog?: boolean }) {
  const fait = !!p?.fait.includes(e.n); const pc = p ? pctEp(p, e) : 0;
  return <div className={`vg ${taille}`}>
    <div className="vg-fond" /><span className="vg-num">{String(e.n).padStart(2, '0')}</span>
    <div className="vg-txt"><small>TUTO SCOLARIS</small><b>{e.a[0]}</b><em>{e.a[1]}</em></div>
    <div className="vg-ph"><img src={`/img/formation/${e.img}.webp`} alt="" loading="lazy" /></div>
    <span className="vg-dur">{e.duree}</span>
    {fait && <span className="vg-ok"><PiCheckBold aria-hidden="true" /></span>}
    {prog && pc > 0 && <span className={`vg-pr${fait ? ' fini' : ''}`}><i style={{ width: `${pc}%` }} /></span>}
  </div>;
}

function Etat({ e, p }: { e: Ep; p: Prog }) {
  if (p.fait.includes(e.n)) return <span className="ac-chip ok"><PiCheckBold aria-hidden="true" />Terminé</span>;
  if (!e.video) return <span className="ac-chip bientot">Bientôt</span>;
  const pc = pctEp(p, e); return pc > 0 ? <span className="ac-chip cours">En cours · {pc} %</span> : null;
}

function Modules({ p, courant }: { p: Prog; courant?: number }) {
  return <>{MODULES.map((m, i) => {
    const l = EPISODES.filter((e) => e.m === m); const f = l.filter((e) => p.fait.includes(e.n)).length;
    const min = Math.round(l.reduce((a, e) => a + sec(e.duree), 0) / 60);
    return <section className="ac-mod" key={m}>
      <header><span className="ac-mod-n">{i + 1}</span><div><small>Module {i + 1}</small><h3>{m}</h3></div><span className="ac-mod-m">{l.length} épisodes · {min} min{f > 0 && <> · <b>{f}/{l.length}</b></>}</span></header>
      <div className="ac-eps">{l.map((e) => <Lien key={e.n} to={`/formation/${e.n}`} className={`ac-ep${e.n === courant ? ' on' : ''}`}>
        <Vignette e={e} taille="mini" p={p} />
        <span className="ac-ep-t"><small>Épisode {e.n} · {enMin(e.duree)}</small><b>{e.t}</b><span className="ac-ep-d">{e.d}</span><Etat e={e} p={p} /></span>
      </Lien>)}</div>
    </section>;
  })}</>;
}

const Saison2 = () => <section className="ac-s2"><div className="ac-s2-h"><span className="ac-s2-i"><PiLockSimpleFill aria-hidden="true" /></span><div><small>BIENTÔT</small><h3>Saison 2 : aller plus loin</h3></div></div>
  <div className="ac-s2-l">{SAISON2.map((s) => <span key={s}>{s}</span>)}</div></section>;

const Anneau = ({ p, t = 64 }: { p: Prog; t?: number }) => <span className="ac-ring" style={{ ['--p' as any]: Math.round(100 * p.fait.length / EPISODES.length), width: t, height: t }}><b>{p.fait.length}<small>/{EPISODES.length}</small></b></span>;

function Accueil({ p }: { p: Prog }) {
  const c = suivant(p); const pc = pctEp(p, c); const fini = p.fait.length === EPISODES.length;
  return <div className="ac ac-accueil">
    <section className="ac-hero"><div className="ac-hero-g">
      <div className="ac-hero-t"><span className="ac-eyebrow"><PiGraduationCapFill aria-hidden="true" />ACADÉMIE SCOLARIS · SAISON 1</span>
        <h2>Maîtrisez Scolaris en {EPISODES.length} vidéos</h2>
        <p>Des vidéos courtes, pas à pas, sur téléphone et ordinateur. Votre secrétaire et votre comptable peuvent les suivre aussi.</p>
        <div className="ac-stats"><span><PiPlayFill aria-hidden="true" />{EPISODES.length} épisodes</span><span><PiClockBold aria-hidden="true" />{TOTAL_MIN} min</span><span><PiGiftBold aria-hidden="true" />Offert</span></div></div>
      <div className="ac-hero-p"><Anneau p={p} t={92} /><span>épisodes<br />terminés</span></div></div>
      <Lien to={`/formation/${c.n}`} className="ac-cont"><span className="ac-cont-v"><Vignette e={c} taille="mini" prog={false} /></span>
        <span className="ac-cont-t"><small>{fini ? 'Formation terminée · Revoir' : `${p.fait.length || pc ? 'Continuer' : 'Commencer'} · Épisode ${c.n}`}</small><b>{c.t}</b><span className="ac-bar"><i style={{ width: `${pc}%` }} /></span></span>
        <span className="ac-cont-b"><PiPlayFill aria-hidden="true" /></span></Lien>
    </section>
    <div className="ac-col"><Modules p={p} /><Saison2 />
      <a className="ac-aide" href={SUPPORT} target="_blank" rel="noreferrer"><span className="ac-aide-i"><PiWhatsappLogoFill aria-hidden="true" /></span><span><b>Une question pendant la formation ?</b><small>L'équipe Scolaris vous répond sur WhatsApp.</small></span><PiCaretRightBold aria-hidden="true" /></a></div>
  </div>;
}

function Lecteur({ e, p, maj }: { e: Ep; p: Prog; maj: any }) {
  const [lance, setLance] = useState(false); const v = useRef<HTMLVideoElement>(null);
  useEffect(() => { setLance(false); window.scrollTo?.(0, 0); }, [e.n]);
  const terminer = () => maj((x: Prog) => x.fait.includes(e.n) ? x : { ...x, fait: [...x.fait, e.n] });
  const nx = EPISODES[e.n]; const pr = EPISODES[e.n - 2];
  const garder = () => { const t = Math.floor(v.current?.currentTime || 0); if (t % 5 === 0) maj((x: Prog) => ({ ...x, pos: { ...x.pos, [e.n]: t } })); };
  return <div className="ac ac-lect"><div className="ac-main">
    <p className="ac-fil"><Lien to="/formation">Formation</Lien><PiCaretRightBold aria-hidden="true" /><span>Module {MODULES.indexOf(e.m) + 1} · {e.m}</span></p>
    <div className="ac-player">
      {e.video && lance ? <video ref={v} className="ac-video" src={e.video} poster={`/img/formation/${e.img}.webp`} controls autoPlay playsInline preload="metadata"
        onLoadedMetadata={() => { const t = p.pos[e.n]; if (v.current && t && !p.fait.includes(e.n)) v.current.currentTime = t; }} onTimeUpdate={garder} onEnded={terminer} />
        : <><Vignette e={e} taille="grand" prog={false} />
          {e.video ? <button type="button" className="ac-play" aria-label="Lire la vidéo" onClick={() => setLance(true)}><PiPlayFill aria-hidden="true" /></button>
            : <div className="ac-bientot"><PiHourglassMediumFill aria-hidden="true" /><b>Bientôt disponible</b><small>Cet épisode arrive très vite.</small></div>}</>}
    </div>
    <div className="ac-info">
      <div className="ac-meta"><span className="ac-badge">Épisode {e.n} sur {EPISODES.length}</span><span><PiClockBold aria-hidden="true" />{enMin(e.duree)}</span>{e.video && <span><PiClosedCaptioningBold aria-hidden="true" />Sous-titres</span>}{p.fait.includes(e.n) && <span className="ac-chip ok"><PiCheckBold aria-hidden="true" />Terminé</span>}</div>
      <h2>{e.t}</h2>
      <div className="ac-learn"><h4>Dans cet épisode</h4><ul>{e.points.map((x) => <li key={x}><PiCheckBold aria-hidden="true" />{x}</li>)}</ul></div>
      <div className="ac-acts">
        <button type="button" className="ac-b sec" disabled={!pr} onClick={() => pr && naviguer(`/formation/${pr.n}`)}><PiCaretLeftBold aria-hidden="true" />Précédent</button>
        <button type="button" className="ac-b pri" onClick={() => { if (e.video) terminer(); naviguer(nx ? `/formation/${nx.n}` : '/formation'); }}><PiCheckBold aria-hidden="true" />{nx ? (e.video ? 'Terminé · Suivant' : 'Épisode suivant') : 'Retour à la formation'}</button>
      </div>
      {nx && <Lien to={`/formation/${nx.n}`} className="ac-next"><small>À suivre</small><Vignette e={nx} taille="mini" prog={false} /><span><b>Épisode {nx.n} · {nx.t}</b><em>{enMin(nx.duree)}</em></span></Lien>}
    </div></div>
    <aside className="ac-side"><div className="ac-side-h"><div><small>ACADÉMIE SCOLARIS</small><h3>Contenu de la formation</h3></div><Anneau p={p} t={58} /></div>
      <div className="ac-side-b"><span className="ac-bar"><i style={{ width: `${Math.round(100 * p.fait.length / EPISODES.length)}%` }} /></span><small>{p.fait.length} sur {EPISODES.length} épisodes terminés · {Math.round(100 * p.fait.length / EPISODES.length)} %</small></div>
      <Modules p={p} courant={e.n} /><Saison2 /></aside>
  </div>;
}

export function Formation({ n }: { n?: string }) {
  const { p, maj } = useProg();
  const e = n ? EPISODES[Math.min(Math.max((parseInt(n, 10) || 1) - 1, 0), EPISODES.length - 1)] : null;
  return <><Titre t="Formation" />{e ? <Lecteur e={e} p={p} maj={maj} /> : <Accueil p={p} />}</>;
}

// Carte de l'accueil (tableau de bord).
export function CarteFormation() {
  const [p] = useState<Prog>(lire); const c = suivant(p); const pc = Math.round(100 * p.fait.length / EPISODES.length); const fini = p.fait.length === EPISODES.length;
  return <Lien to="/formation" className="ac-dash"><div className="ac-dash-g">
    <div className="ac-dash-t"><span className="ac-eyebrow"><PiGraduationCapFill aria-hidden="true" />ACADÉMIE SCOLARIS</span><b>{fini ? 'Formation terminée, bravo !' : `Apprenez Scolaris en ${EPISODES.length} vidéos`}</b><small>{fini ? 'Revoyez un épisode quand vous voulez.' : `Épisode ${c.n} · ${c.t}`}</small>
      <span className="ac-dash-p"><span className="ac-bar"><i style={{ width: `${pc}%` }} /></span><em>{p.fait.length}/{EPISODES.length}</em></span></div>
    <div className="ac-dash-v"><Vignette e={c} taille="mini" prog={false} /><span className="ac-dash-play"><PiPlayFill aria-hidden="true" /></span></div></div>
    <span className="ac-dash-c">{p.fait.length ? 'Continuer la formation' : 'Commencer la formation'}<PiCaretRightBold aria-hidden="true" /></span></Lien>;
}
