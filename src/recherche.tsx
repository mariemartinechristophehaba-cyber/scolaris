import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HiOutlineMagnifyingGlass, HiSparkles, HiArrowRight, HiOutlineBanknotes, HiOutlineUserPlus, HiOutlineBellAlert, HiOutlineWallet, HiOutlinePencilSquare, HiOutlineDocumentText, HiOutlineQrCode, HiOutlineChartPie, HiOutlineReceiptPercent, HiOutlineBuildingLibrary, HiOutlineBriefcase, HiOutlineCog6Tooth, HiOutlineArrowUpTray, HiOutlinePlayCircle, HiOutlineCheckBadge, HiOutlineArrowPath, HiOutlineCamera, HiOutlineTrophy, HiOutlineDocumentCurrencyDollar, HiXMark } from 'react-icons/hi2';
import { db } from './api';
import { gnf } from './lib';
import { naviguer, useApp } from './ui';

// La barre magique : une seule barre pour trouver un élève, ouvrir une action ou poser une question à Scola.
// La recherche d'élèves et d'actions se fait sur le téléphone (gratuit) ; seule une question part à Scola.
const sansAccent = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

type Act = [string, string, any, string, string[]?];
const ACTIONS: Act[] = [
  ['/paiements/nouveau', 'Encaisser un paiement', HiOutlineBanknotes, 'payer paiement encaisser recu argent versement scolarite', ['directeur', 'comptable', 'caissier', 'secretaire']],
  ['/inscriptions', 'Inscrire un nouvel élève', HiOutlineUserPlus, 'inscrire inscription nouvel eleve ajouter enfant', ['directeur', 'secretaire']],
  ['/reinscriptions', 'Réinscrire un ancien élève', HiOutlineArrowPath, 'reinscrire reinscription ancien', ['directeur', 'secretaire']],
  ['/relances', 'Relancer les parents en retard', HiOutlineBellAlert, 'relancer relance retard impaye parent sms whatsapp doivent', ['directeur', 'comptable', 'caissier']],
  ['/depenses', 'Ajouter une dépense', HiOutlineWallet, 'depense achat facture caisse sortie', ['directeur', 'comptable', 'caissier']],
  ['/notes', 'Saisir les notes du mois', HiOutlinePencilSquare, 'notes note matiere moyenne composition', ['directeur', 'secretaire']],
  ['/bulletins', 'Imprimer les bulletins', HiOutlineDocumentText, 'bulletin bulletins imprimer trimestre rang', ['directeur', 'secretaire']],
  ['/satisfecits', 'Satisfecits et attestations', HiOutlineTrophy, 'satisfecit attestation meilleur eleve', ['directeur', 'secretaire']],
  ['/cartes', 'Cartes scolaires', HiOutlineQrCode, 'carte cartes scolaire badge qr'],
  ['/photos', "Photos d'identité", HiOutlineCamera, 'photo photos identite'],
  ['/rapports', 'Rapports PDF et Excel', HiOutlineChartPie, 'rapport rapports excel pdf statistiques recettes', ['directeur', 'comptable']],
  ['/frais', 'Frais scolaires et tranches', HiOutlineReceiptPercent, 'frais tarif tranche scolarite montant', ['directeur', 'comptable', 'caissier']],
  ['/classes', 'Classes et niveaux', HiOutlineBuildingLibrary, 'classe classes niveau'],
  ['/personnel', 'Enseignants et personnel', HiOutlineBriefcase, 'personnel enseignant professeur maitre fiche'],
  ['/paie', 'Bulletins de paie', HiOutlineDocumentCurrencyDollar, 'paie salaire salaires bulletin de paie', ['directeur', 'comptable']],
  ['/importation', 'Importer une liste Excel', HiOutlineArrowUpTray, 'importer import excel liste fichier', ['directeur', 'secretaire']],
  ['/abonnement', 'Mon abonnement Scolaris', HiOutlineCheckBadge, 'abonnement payer scolaris formule', ['fondateur']],
  ['/parametres', 'Paramètres de l’école', HiOutlineCog6Tooth, 'parametres reglages logo objectif annee mot de passe'],
  ['/formation', 'Formation vidéo', HiOutlinePlayCircle, 'formation video aide apprendre tutoriel comment'],
];

export function BarreMagique({ grande }: { grande?: boolean }) {
  const [ouvert, setO] = useState(false);
  return <>
    <button type="button" className={grande ? 'bm-champ grand' : 'bm-champ'} onClick={() => setO(true)} aria-label="Rechercher ou demander à Scola">
      <HiOutlineMagnifyingGlass aria-hidden="true" /><span>{grande ? 'Élève, action ou question…' : 'Rechercher…'}</span><b className="bm-ia"><HiSparkles aria-hidden="true" />Scola</b>
    </button>
    {ouvert && <Palette fermer={() => setO(false)} />}
  </>;
}

export function Palette({ fermer, depart = '' }: { fermer: () => void; depart?: string }) {
  const { annee, can } = useApp();
  const [t, setT] = useState(depart); const [sel, setSel] = useState(0);
  const [eleves, setE] = useState<any[] | null>(null);
  const champ = useRef<HTMLInputElement>(null);
  const ia = can('fondateur', 'directeur', 'comptable');
  useEffect(() => { champ.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') fermer(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  useEffect(() => { if (!annee) return; db.tout(`v_situation_eleves?annee_scolaire_id=eq.${annee.id}&select=eleve_id,prenom,nom,matricule,classe,reste,situation&order=nom,prenom,inscription_id`).then(setE).catch(() => setE([])); }, [annee?.id]);
  const q = sansAccent(t.trim());
  const res = useMemo(() => {
    const mots = q.split(/\s+/).filter(Boolean);
    const permis = ACTIONS.filter((a) => !a[4] || can(...a[4]));
    const tous = permis.filter((a) => mots.every((m) => sansAccent(a[1] + ' ' + a[3]).includes(m)));
    // Une phrase comme « qui dois-je relancer » : on garde aussi les actions qui contiennent un mot important.
    const un = permis.filter((a) => !tous.includes(a) && mots.some((m) => m.length >= 5 && sansAccent(a[1] + ' ' + a[3]).split(/\s+/).some((k) => k.startsWith(m) || m.startsWith(k) && k.length >= 5)));
    const acts = (q ? [...tous, ...un] : permis).slice(0, q ? 4 : 6);
    const els = !q ? [] : (eleves || []).filter((e) => sansAccent(`${e.prenom} ${e.nom} ${e.nom} ${e.prenom} ${e.matricule || ''}`).includes(q)).slice(0, 5);
    return { acts, els };
  }, [q, eleves]);
  const liste: { to: string; question?: boolean }[] = [...res.els.map((e) => ({ to: `/eleves/${e.eleve_id}` })), ...res.acts.map((a) => ({ to: a[0] })), ...(ia && q ? [{ to: `/conseiller?q=${encodeURIComponent(t.trim())}`, question: true }] : [])];
  const aller = (to: string) => { fermer(); naviguer(to); };
  const touche = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, liste.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter' && liste[sel]) { e.preventDefault(); aller(liste[sel].to); }
  };
  let i = -1;
  return createPortal(<div className="bm-fond" onClick={fermer}><div className="bm" role="dialog" aria-label="Rechercher" onClick={(e) => e.stopPropagation()}>
    <div className="bm-saisie"><HiOutlineMagnifyingGlass aria-hidden="true" /><input ref={champ} value={t} onChange={(e) => { setT(e.target.value); setSel(0); }} onKeyDown={touche} placeholder="Un élève, une action, une question…" aria-label="Rechercher" /><button type="button" onClick={fermer} aria-label="Fermer"><HiXMark aria-hidden="true" /></button></div>
    <div className="bm-res">
      {res.els.length > 0 && <><small className="bm-g">Élèves</small>{res.els.map((e) => { i++; const k = i; return <button key={e.eleve_id} type="button" className={`bm-l${sel === k ? ' sel' : ''}`} onMouseEnter={() => setSel(k)} onClick={() => aller(`/eleves/${e.eleve_id}`)}><span className="bm-av">{(e.nom?.[0] || '') + (e.prenom?.[0] || '')}</span><div><b>{e.nom} {e.prenom}</b><small>{[e.classe, e.matricule].filter(Boolean).join(' · ')}</small></div>{Number(e.reste) > 0 ? <em className="rg">Reste {gnf(e.reste)}</em> : <em className="vt">À jour</em>}</button>; })}</>}
      {res.acts.length > 0 && <><small className="bm-g">{q ? 'Actions' : 'Accès rapide'}</small>{res.acts.map(([to, lib, I]) => { i++; const k = i; return <button key={to} type="button" className={`bm-l${sel === k ? ' sel' : ''}`} onMouseEnter={() => setSel(k)} onClick={() => aller(to)}><span className="bm-ic"><I aria-hidden="true" /></span><div><b>{lib}</b></div><HiArrowRight className="bm-fl" aria-hidden="true" /></button>; })}</>}
      {ia && q && (() => { i++; const k = i; return <><small className="bm-g">Scola, votre IA</small><button type="button" className={`bm-l bm-q${sel === k ? ' sel' : ''}`} onMouseEnter={() => setSel(k)} onClick={() => aller(`/conseiller?q=${encodeURIComponent(t.trim())}`)}><span className="bm-ic ia"><HiSparkles aria-hidden="true" /></span><div><b>Demander à Scola</b><small>« {t.trim()} »</small></div><HiArrowRight className="bm-fl" aria-hidden="true" /></button></>; })()}
      {q && !liste.length && <p className="bm-vide">Aucun résultat pour « {t.trim()} ».</p>}
      {!q && ia && <div className="bm-astuce"><HiSparkles aria-hidden="true" /><span>Tapez un nom d'élève, une action comme <b>encaisser</b>, ou une question comme <b>qui dois-je relancer ?</b></span></div>}
    </div>
  </div></div>, document.body);
}
