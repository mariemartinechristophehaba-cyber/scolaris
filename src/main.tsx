import { Fragment, useEffect, useState } from 'react';
import { capterParrain } from './parrainage';
import { createRoot } from 'react-dom/client';
import { PiGraduationCap, PiGraduationCapFill, PiChalkboard, PiChalkboardFill, PiReceipt, PiReceiptFill, PiMoneyWavy, PiMoneyWavyFill, PiBellRinging, PiBellRingingFill, PiChartLineUp, PiChartLineUpFill, PiFileArrowUp, PiFileArrowUpFill, PiClockCounterClockwise, PiClockCounterClockwiseFill, PiSealCheck, PiSealCheckFill, PiSquaresFour, PiSquaresFourFill, PiStudent, PiStudentFill, PiUsersThree, PiUsersThreeFill, PiWallet, PiWalletFill, PiGearSix, PiGearSixFill, PiDotsNine, PiBellSimpleDuotone, PiBuildingsDuotone, PiPlusBold, PiSignOutDuotone } from 'react-icons/pi';
import { auth, db, envoyerAttente, getSession, horsLigne, lireAttente, noterArrivee, poserLectureSeule, surReseau, surSession } from './api';
import { PiWifiSlashBold, PiCloudArrowUpBold, PiUserPlus, PiUserPlusFill, PiArrowsClockwise, PiArrowsClockwiseFill, PiChalkboardTeacher, PiChalkboardTeacherFill, PiCamera, PiCameraFill, PiTreeStructure, PiTreeStructureFill, PiIdentificationCard, PiIdentificationCardFill, PiExam, PiExamFill, PiFileText, PiFileTextFill, PiMedal, PiMedalFill, PiHandCoins, PiHandCoinsFill, PiIdentificationBadge, PiIdentificationBadgeFill } from 'react-icons/pi';
import { Cartes, Organigramme, Personnel, Photos, VerifCarte } from './personnel';
import { Bulletins, MaCarte, MaClasse, NotesMensuelles, Paie, Satisfecits } from './pedagogie';
import { Chargement, Ctx, Erreur, Lien, Logo, Mot, SelAnnee, naviguer, useQ } from './ui';
import { Accueil, Connexion, ConnexionAdmin, Finalisation, Inscription, prendreLogo, NouveauMdp, Oublie, PremierEtablissement } from './acces';
import { Conditions, Confidentialite, FamillePublic, RecuPublic } from './public';
import { DetailEleve, Classes, Eleves, Frais } from './gestion';
import { Inscriptions, Reinscriptions } from './inscriptions';
import { Depenses, NouveauPaiement, Paiements, Rapports, Tableau } from './finance';
import { Importation, Parametres, Relances } from './outils';
import { ReprisePaiements } from './reprise';
import { Activite, Equipe } from './equipe';
import { Abonnement, AideMenu, AlerteFinAbonnement, BandeauAbonnement, BoutonSupport, FenetreActivation } from './abonnement';
import { EspaceAdmin } from './admin';
import { HiAcademicCap, HiArrowPath, HiArrowUpTray, HiBanknotes, HiBellAlert, HiBriefcase, HiBuildingLibrary, HiCamera, HiChartPie, HiCheckBadge, HiClock, HiCog6Tooth, HiDocumentCurrencyDollar, HiDocumentText, HiIdentification, HiOutlineAcademicCap, HiOutlineArrowPath, HiOutlineArrowUpTray, HiOutlineBanknotes, HiOutlineBars3, HiOutlineBell, HiOutlineBellAlert, HiOutlineBriefcase, HiOutlineBuildingLibrary, HiOutlineBuildingOffice2, HiOutlineCamera, HiOutlineChartPie, HiOutlineCheckBadge, HiOutlineClock, HiOutlineCog6Tooth, HiOutlineDocumentCurrencyDollar, HiOutlineDocumentText, HiOutlineIdentification, HiOutlinePencilSquare, HiOutlinePlayCircle, HiOutlineQrCode, HiOutlineReceiptPercent, HiOutlineRectangleGroup, HiOutlineSparkles, HiOutlineSquares2X2, HiOutlineTrophy, HiOutlineUserGroup, HiOutlineUserPlus, HiOutlineWallet, HiPencilSquare, HiPlayCircle, HiPlus, HiQrCode, HiReceiptPercent, HiRectangleGroup, HiSparkles, HiSquares2X2, HiTrophy, HiUserGroup, HiUserPlus, HiWallet } from 'react-icons/hi2';
import { choisirPays } from './lib';
import { prechargerTout } from './precharge';
import { Bonnet, CarteFetes, DecoFetes, FenetreFetes, estFetes } from './noel';
import { Formation } from './formation';
import { Conseiller } from './conseiller';
import { BarreMagique } from './recherche';

const STAFF = ['directeur', 'comptable', 'caissier', 'secretaire'];
// Dernier champ : nouveauté (point bleu dans le menu). Les groupes de NOUVEAUX ont le badge « Nouveau ».
const NOUVEAUX = ['Personnel', 'Pédagogie'];
const ESP_ENS = ['/tableau', '/ma-classe', '/ma-carte'];
const MENU: [string, string, any, string[]?, string?, any?, string?, boolean?][] = [
  ['/ma-classe', 'Ma classe', HiOutlineUserGroup, ['enseignant'], undefined, HiUserGroup, 'Général'],
  ['/ma-carte', 'Ma carte', HiOutlineIdentification, ['enseignant'], undefined, HiIdentification, 'Général'],
  ['/tableau', 'Tableau de bord', HiOutlineSquares2X2, undefined, undefined, HiSquares2X2, 'Général'],
  ['/conseiller', 'Scola, conseiller IA', HiOutlineSparkles, ['fondateur', 'directeur', 'comptable'], undefined, HiSparkles, 'Général', true],
  ['/formation', 'Formation vidéo', HiOutlinePlayCircle, STAFF, undefined, HiPlayCircle, 'Général', true],
  ['/eleves', 'Élèves', HiOutlineAcademicCap, undefined, undefined, HiAcademicCap, 'Général'],
  ['/inscriptions', 'Inscription', HiOutlineUserPlus, ['directeur', 'secretaire'], undefined, HiUserPlus, 'Général'],
  ['/reinscriptions', 'Réinscription', HiOutlineArrowPath, ['directeur', 'secretaire'], undefined, HiArrowPath, 'Général'],
  ['/classes', 'Classes', HiOutlineBuildingLibrary, undefined, undefined, HiBuildingLibrary, 'Général'],
  ['/personnel', 'Fiches du personnel', HiOutlineBriefcase, undefined, undefined, HiBriefcase, 'Personnel', true],
  ['/photos', "Photos d'identité", HiOutlineCamera, undefined, undefined, HiCamera, 'Personnel', true],
  ['/organigramme', 'Organigramme', HiOutlineRectangleGroup, undefined, undefined, HiRectangleGroup, 'Personnel', true],
  ['/cartes', 'Cartes scolaires', HiOutlineQrCode, undefined, undefined, HiQrCode, 'Personnel', true],
  ['/notes', 'Notes mensuelles', HiOutlinePencilSquare, ['directeur', 'secretaire', 'enseignant'], undefined, HiPencilSquare, 'Pédagogie', true],
  ['/bulletins', 'Bulletins de notes', HiOutlineDocumentText, ['directeur', 'secretaire', 'enseignant'], undefined, HiDocumentText, 'Pédagogie', true],
  ['/satisfecits', 'Satisfecits & attestations', HiOutlineTrophy, ['directeur', 'secretaire', 'enseignant'], undefined, HiTrophy, 'Pédagogie', true],
  ['/frais', 'Frais scolaires', HiOutlineReceiptPercent, ['directeur', 'comptable', 'caissier'], undefined, HiReceiptPercent, 'Finances'],
  ['/paiements', 'Paiements', HiOutlineBanknotes, STAFF, 'attente', HiBanknotes, 'Finances'],
  ['/depenses', 'Dépenses', HiOutlineWallet, ['directeur', 'comptable', 'caissier'], undefined, HiWallet, 'Finances'],
  ['/relances', 'Relances', HiOutlineBellAlert, ['directeur', 'comptable', 'caissier'], 'retard', HiBellAlert, 'Finances'],
  ['/paie', 'Bulletins de paie', HiOutlineDocumentCurrencyDollar, ['directeur', 'comptable'], undefined, HiDocumentCurrencyDollar, 'Finances', true],
  ['/rapports', 'Rapports', HiOutlineChartPie, ['directeur', 'comptable'], undefined, HiChartPie, 'Finances'],
  ['/importation', 'Importation', HiOutlineArrowUpTray, ['directeur', 'secretaire'], undefined, HiArrowUpTray, 'Administration'],
  ['/equipe', 'Équipe', HiOutlineUserGroup, ['fondateur'], undefined, HiUserGroup, 'Administration'],
  ['/activite', 'Qui a fait quoi', HiOutlineClock, ['fondateur'], undefined, HiClock, 'Administration'],
  ['/abonnement', 'Abonnement', HiOutlineCheckBadge, ['fondateur'], undefined, HiCheckBadge, 'Administration'],
  ['/parametres', 'Paramètres', HiOutlineCog6Tooth, undefined, undefined, HiCog6Tooth, 'Administration'],
];

// Nouveau menu : 7 espaces au lieu de 27 onglets. Chaque espace garde ses pages, affichées en onglets en haut de la page.
type Onglet = [string, string, string[]?, string?];
type EspaceM = { cle: string; t: string; I: any; J: any; onglets: Onglet[]; badge?: string };
const ESPACES: EspaceM[] = [
  { cle: 'accueil', t: 'Accueil', I: HiOutlineSquares2X2, J: HiSquares2X2, onglets: [['/tableau', 'Accueil']] },
  { cle: 'scola', t: 'Scola, votre IA', I: HiOutlineSparkles, J: HiSparkles, onglets: [['/conseiller', 'Scola', ['fondateur', 'directeur', 'comptable']]] },
  { cle: 'eleves', t: 'Élèves', I: HiOutlineAcademicCap, J: HiAcademicCap, onglets: [['/eleves', 'Liste'], ['/inscriptions', 'Inscrire', ['directeur', 'secretaire']], ['/reinscriptions', 'Réinscrire', ['directeur', 'secretaire']], ['/classes', 'Classes'], ['/photos', 'Photos'], ['/cartes', 'Cartes']] },
  { cle: 'argent', t: 'Argent', I: HiOutlineBanknotes, J: HiBanknotes, badge: 'attente', onglets: [['/paiements', 'Paiements', STAFF, 'attente'], ['/relances', 'Retards', ['directeur', 'comptable', 'caissier'], 'retard'], ['/depenses', 'Dépenses', ['directeur', 'comptable', 'caissier']], ['/frais', 'Frais', ['directeur', 'comptable', 'caissier']], ['/rapports', 'Rapports', ['directeur', 'comptable']]] },
  { cle: 'notes', t: 'Notes & bulletins', I: HiOutlinePencilSquare, J: HiPencilSquare, onglets: [['/notes', 'Notes du mois', ['directeur', 'secretaire']], ['/bulletins', 'Bulletins', ['directeur', 'secretaire']], ['/satisfecits', 'Satisfecits', ['directeur', 'secretaire']]] },
  { cle: 'personnel', t: 'Personnel', I: HiOutlineBriefcase, J: HiBriefcase, onglets: [['/personnel', 'Fiches'], ['/organigramme', 'Organigramme'], ['/paie', 'Paie', ['directeur', 'comptable']]] },
  { cle: 'reglages', t: 'Réglages', I: HiOutlineCog6Tooth, J: HiCog6Tooth, onglets: [['/parametres', 'Paramètres'], ['/equipe', 'Accès', ['fondateur']], ['/activite', 'Qui a fait quoi', ['fondateur']], ['/abonnement', 'Abonnement', ['fondateur']], ['/importation', 'Importer', ['directeur', 'secretaire']], ['/formation', 'Formation', STAFF]] },
];
const ongletsVus = (e: EspaceM, can: any) => e.onglets.filter((o) => !o[2] || can(...o[2]));
const espaceDe = (chemin: string) => ESPACES.find((e) => e.onglets.some((o) => chemin === o[0] || chemin.startsWith(o[0] + '/'))) || ESPACES[0];

// Onglets de l'espace, en haut de la page (glissables sur téléphone).
function SousOnglets({ chemin, can, nd }: any) {
  const e = espaceDe(chemin); const l = ongletsVus(e, can);
  if (l.length < 2 || /^\/paiements\/nouveau/.test(chemin)) return null;
  return <nav className="sous-o" aria-label={e.t}>{l.map(([to, t, , cle]) => { const on = chemin === to || chemin.startsWith(to + '/'); return <Lien key={to} to={to} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{t}{cle && nd[cle] > 0 && <em>{nd[cle] > 99 ? '99+' : nd[cle]}</em>}</Lien>; })}</nav>;
}

// Bouton + : les gestes de tous les jours, en un geste.
function ActionsRapides({ fermer, can }: any) {
  const l = [
    can(...STAFF) && ['/paiements/nouveau', 'Encaisser un paiement', 'Le reçu part au parent sur WhatsApp', HiBanknotes, 'vert'],
    can('directeur', 'secretaire') && ['/inscriptions', 'Inscrire un élève', 'Nouvel élève ou réinscription', HiUserPlus, 'bleu'],
    can('directeur', 'comptable', 'caissier') && ['/depenses', 'Ajouter une dépense', 'Achat, salaire, facture…', HiWallet, 'orange'],
    can('directeur', 'secretaire') && ['/notes', 'Saisir des notes', 'Notes du mois par classe', HiPencilSquare, 'violet'],
    can('fondateur', 'directeur', 'comptable') && ['/conseiller', 'Demander à Scola', 'Votre IA répond avec vos chiffres', HiSparkles, 'ia'],
  ].filter(Boolean) as any[];
  return <div className="ar-fond" onClick={fermer}><div className="ar" role="dialog" aria-label="Que voulez-vous faire ?" onClick={(e) => e.stopPropagation()}>
    <i className="ar-poignee" /><h2>Que voulez-vous faire ?</h2>
    {l.map(([to, t, s, I, ton]) => <Lien key={to} to={to} className="ar-l" onClick={fermer}><span className={`ar-i ${ton}`}><I aria-hidden="true" /></span><div><b>{t}</b><small>{s}</small></div></Lien>)}
  </div></div>;
}
const ROLES: any = { fondateur: 'Fondateur', directeur: 'Directeur', comptable: 'Comptable', caissier: 'Caissier', secretaire: 'Secrétaire', enseignant: 'Enseignant' };

function BarreBas({ chemin, can, role, ouvrir, plus }: any) {
  const fin = can(...STAFF);
  const it = (to: string, t: string, I: any, J: any, on = chemin.startsWith(to)) => { const K = on ? J : I; return <Lien to={to} className={on ? 'on' : ''}><K aria-hidden="true" /><span>{t}</span></Lien>; };
  // Un enseignant ne voit que son espace.
  if (role === 'enseignant') return <nav className="barre-bas" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }} aria-label="Navigation principale">{it('/tableau', 'Accueil', HiOutlineSquares2X2, HiSquares2X2)}{it('/ma-classe', 'Ma classe', HiOutlineUserGroup, HiUserGroup)}{it('/ma-carte', 'Ma carte', HiOutlineIdentification, HiIdentification)}<button type="button" onClick={ouvrir}><HiOutlineBars3 aria-hidden="true" /><span>Menu</span></button></nav>;
  const e = espaceDe(chemin).cle;
  return (
    <nav className="barre-bas" aria-label="Navigation principale">
      {it('/tableau', 'Accueil', HiOutlineSquares2X2, HiSquares2X2, e === 'accueil')}
      {it('/eleves', 'Élèves', HiOutlineAcademicCap, HiAcademicCap, e === 'eleves')}
      <button type="button" className="fab" onClick={plus} aria-label="Que voulez-vous faire ?"><HiPlus aria-hidden="true" /></button>
      {fin ? it('/paiements', 'Argent', HiOutlineBanknotes, HiBanknotes, e === 'argent') : it('/notes', 'Notes', HiOutlinePencilSquare, HiPencilSquare, e === 'notes')}
      <button type="button" onClick={ouvrir} className={['personnel', 'reglages', 'notes', 'scola'].includes(e) && fin ? 'on' : ''}><HiOutlineBars3 aria-hidden="true" /><span>Menu</span></button>
    </nav>
  );
}

// Bandeau réseau : hors connexion (données de quand) ou paiements qui attendent d'être envoyés.
function BandeauReseau() {
  const [, maj] = useState(0);
  useEffect(() => { const a = surReseau(() => maj((n) => n + 1)); const f = () => maj((n) => n + 1); addEventListener('online', f); addEventListener('offline', f); envoyerAttente(); return () => { a(); removeEventListener('online', f); removeEventListener('offline', f); }; }, []);
  const h = horsLigne() || (!navigator.onLine ? { depuis: 0 } : null); const n = lireAttente().filter((x) => !x.erreur).length;
  if (!h && !n) return null;
  const quand = h?.depuis ? new Date(h.depuis) : null; const auj = quand && quand.toDateString() === new Date().toDateString();
  return <div className={`bande-res${h ? '' : ' envoi'}`} role="status">{h ? <PiWifiSlashBold aria-hidden="true" /> : <PiCloudArrowUpBold aria-hidden="true" />}
    <span>{h ? <><b>Hors connexion.</b> {quand ? `Données ${auj ? "d'aujourd'hui" : `du ${quand.toLocaleDateString('fr-FR')}`} à ${quand.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.` : ''}{n ? ` ${n} paiement${n > 1 ? 's' : ''} gardé${n > 1 ? 's' : ''} sur le téléphone.` : ' Les paiements saisis partiront au retour du réseau.'}</> : <>Envoi de {n} paiement{n > 1 ? 's' : ''} saisi{n > 1 ? 's' : ''} sans réseau…</>}</span></div>;
}

function Coque({ m, annees, recharger, abo }: any) {
  const [ouvert, setO] = useState(false);
  const [plus, setPlus] = useState(false);
  const [chemin, setC] = useState(location.pathname);
  const [anneeId, setA] = useState<string>(() => { try { return localStorage.getItem('scolaris_annee') || ''; } catch { return ''; } });
  const [zoneBandeau, setZB] = useState<HTMLDivElement | null>(null);
  const [zoneFiltres, setZF] = useState<HTMLDivElement | null>(null);
  useEffect(() => { const f = () => { setC(location.pathname); setO(false); setPlus(false); }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  const annee = annees.find((a: any) => a.id === anneeId) || annees.find((a: any) => a.statut === 'active') || annees[0];
  const role = m.role;
  const can = (...r: string[]) => role === 'fondateur' || r.includes(role);
  const etab = m.etablissements; const eid = m.etablissement_id;
  const s = getSession();
  const notif = useQ(async () => {
    if (!can(...STAFF) || !annee) return { attente: 0, retard: 0 };
    const [p, v] = await Promise.all([db.tout(`paiements?etablissement_id=eq.${eid}&statut=eq.en_attente&select=id&order=id`), db.tout(`v_situation_eleves?annee_scolaire_id=eq.${annee.id}&en_retard=is.true&select=inscription_id&order=inscription_id`)]);
    return { attente: p.length, retard: v.length };
  }, [annee?.id, chemin]);
  // Mode sans internet : toutes les pages principales sont chargées en silence quelques secondes après l'ouverture.
  useEffect(() => { if (!annee) return; const t = setTimeout(() => prechargerTout(annee, eid, s?.user?.id || ''), 4000); return () => clearTimeout(t); }, [annee?.id]);
  const attente = abo?.situation === 'attente';
  poserLectureSeule(!!abo?.lecture_seule, attente);
  // École pas encore payée : elle s'installe gratuitement (classes, élèves, frais, reprise des anciens paiements, réglages).
  // Les autres actions (nouveau paiement, relances, dépenses, notes…) ouvrent la fenêtre d'activation.
  const [activer, setActiver] = useState(false);
  useEffect(() => {
    if (!attente || role !== 'fondateur') return;
    const LIBRE = /^\/(eleves|inscriptions|reinscriptions|classes|frais|importation|parametres|equipe|abonnement|formation)(\/|$)/;
    const f = (e: MouseEvent) => {
      const b = (e.target as Element)?.closest?.('a,button') as HTMLElement | null;
      if (!b || !b.closest('.app') || b.closest('.band-abo') || b.closest('.mod')) return;
      const href = b.getAttribute('href') || '';
      const payant = /^\/(paiements\/nouveau|relances)/.test(href);
      const t = (b.getAttribute('aria-label') || b.textContent || '').trim();
      const action = /^(ajouter|nouveau|nouvelle|créer|inscrire|enregistrer|valider|saisir|envoyer|relancer|encaisser)/i.test(t);
      if (!payant && !(action && !LIBRE.test(location.pathname))) return;
      e.preventDefault(); e.stopPropagation(); setActiver(true);
    };
    document.addEventListener('click', f, true);
    return () => document.removeEventListener('click', f, true);
  }, [attente, role]);
  const ctx = { abo, eid, etab, role, can, annee, annees, zoneBandeau, zoneFiltres, setAnnee: (id: string) => { setA(id); try { localStorage.setItem('scolaris_annee', id); } catch { /* ignoré */ } }, recharger, majNotif: notif.reload };
  const seg = chemin.split('/').filter(Boolean);
  // Bouton WhatsApp flottant seulement sur la liste des paramètres (téléphone) : ailleurs il cachait des montants. L'aide reste dans le menu et en bas de l'accueil.
  const supportFlottant = seg[0] === 'parametres' && !seg[1];
  let page: any = <Tableau />;
  if (role === 'enseignant') page = seg[0] === 'parametres' && seg[1] === 'compte' ? <Parametres key="compte" vue="compte" /> : !annee ? <Parametres vue="compte" /> : seg[0] === 'ma-classe' ? <MaClasse /> : seg[0] === 'ma-carte' ? <MaCarte /> : <Tableau />;
  else if (seg[0] === 'conseiller' && can('fondateur', 'directeur', 'comptable')) page = <Conseiller />;
  else if (seg[0] === 'formation') page = <Formation n={seg[1]} key={seg[1] || 'accueil'} />;
  else if (!annee) page = <Parametres vue={seg[0] === 'parametres' ? seg[1] : 'annee'} />;
  else if (seg[0] === 'eleves' && seg[1]) page = <DetailEleve id={seg[1]} key={seg[1]} />;
  else if (seg[0] === 'eleves') page = <Eleves />;
  else if (seg[0] === 'inscriptions') page = <Inscriptions />;
  else if (seg[0] === 'reinscriptions') page = <Reinscriptions />;
  else if (seg[0] === 'classes') page = <Classes />;
  else if (seg[0] === 'personnel') page = <Personnel />;
  else if (seg[0] === 'photos') page = <Photos />;
  else if (seg[0] === 'organigramme') page = <Organigramme />;
  else if (seg[0] === 'cartes') page = <Cartes />;
  else if (seg[0] === 'notes') page = <NotesMensuelles />;
  else if (seg[0] === 'bulletins') page = <Bulletins />;
  else if (seg[0] === 'satisfecits') page = <Satisfecits />;
  else if (seg[0] === 'paie') page = <Paie />;
  else if (seg[0] === 'frais') page = <Frais />;
  else if (seg[0] === 'paiements' && seg[1] === 'nouveau') page = <NouveauPaiement />;
  else if (seg[0] === 'paiements') page = <Paiements />;
  else if (seg[0] === 'depenses') page = <Depenses />;
  else if (seg[0] === 'rapports') page = <Rapports />;
  else if (seg[0] === 'relances') page = <Relances />;
  else if (seg[0] === 'importation' && seg[1] === 'paiements') page = <ReprisePaiements />;
  else if (seg[0] === 'importation') page = <Importation />;
  else if (seg[0] === 'equipe' && role === 'fondateur') page = <Equipe />;
  else if (seg[0] === 'activite' && role === 'fondateur') page = <Activite />;
  else if (seg[0] === 'abonnement' && role === 'fondateur') page = <Abonnement />;
  else if (seg[0] === 'parametres') page = <Parametres key={seg[1] || 'liste'} vue={seg[1]} />;
  const md = s?.user?.user_metadata || {};
  const nom = `${md.prenom || ''} ${md.nom || ''}`.trim() || s?.user?.email || etab.nom;
  const init = nom.split(/\s+/).slice(0, 2).map((x: string) => x[0]).join('').toUpperCase();
  const nd: any = notif.data || {};
  const accueilFetes = estFetes() && (chemin === '/' || seg[0] === 'tableau');
  return (
    <Ctx.Provider value={ctx}>
      <div className={`app${supportFlottant ? ' avec-support' : ''}${chemin.startsWith('/abonnement') || (seg[0] === 'parametres' && seg[1]) ? ' plein' : ''}${chemin === '/' || seg[0] === 'tableau' ? ' ondule' : ''}${accueilFetes ? ' fetes' : ''}${chemin === '/conseiller' ? ' r-scola' : ''}`}>
        {ouvert && <div className="voile" onClick={() => setO(false)} />}
        <aside className={ouvert ? 'menu ouvert' : 'menu'}>
          <Lien to="/tableau" className="marque"><Bonnet /><img src="/img/icone.png" alt="" /><Mot taille={26} /></Lien>
          <nav aria-label="Menu">{role === 'enseignant' ? MENU.filter((x) => ESP_ENS.includes(x[0])).sort((a, b) => (a[0] === '/tableau' ? -1 : b[0] === '/tableau' ? 1 : 0)).map(([to, t, I, , , J]) => { const on = chemin.startsWith(to); const K = on ? J || I : I; return <Lien key={to} to={to} className={on ? 'actif' : ''}><span className="mi"><K aria-hidden="true" /></span><span>{to === '/tableau' ? 'Accueil' : t}</span></Lien>; })
            : ESPACES.map((e) => { const l = ongletsVus(e, can); if (!l.length) return null; const on = espaceDe(chemin).cle === e.cle; const K = on ? e.J : e.I; const n = e.badge ? nd[e.badge] : 0; return <Lien key={e.cle} to={l[0][0]} className={`${on ? 'actif' : ''}${e.cle === 'scola' ? ' m-ia' : ''}`}><span className="mi"><K aria-hidden="true" /></span><span>{e.t}</span>{n > 0 && <em>{n > 999 ? '999+' : n}</em>}</Lien>; })}</nav>
          <AideMenu /><div className="profil"><span className="av">{init}</span><div><b>{nom}</b><small>{ROLES[role]}</small></div><button onClick={auth.deconnexion} aria-label="Se déconnecter" title="Se déconnecter"><PiSignOutDuotone aria-hidden="true" /></button></div>
        </aside>
        <div className="corps">
          <div className="lignes" aria-hidden="true" />
          {accueilFetes && <DecoFetes />}
          <header className="haut">
            <span className="logo-tel-w"><img className="logo-tel" src="/img/icone.png" alt="" /><Bonnet petit /></span>
            <div className="ecole"><HiOutlineBuildingOffice2 aria-hidden="true" /><span className="ecole-mq">Scolaris</span><b>{etab.nom}</b></div>
            <div className="esp" />{role !== 'enseignant' && <div className="bm-haut"><BarreMagique /></div>}
            <SelAnnee className="bureau" />
            <div className="zone-filtres" ref={setZF} />
            <AideMenu haut /><Lien to={can('directeur', 'comptable', 'caissier') ? '/relances' : '/paiements'} className="cloche" aria-label="Notifications"><HiOutlineBell aria-hidden="true" />{nd.attente > 0 && <i>{nd.attente > 99 ? '99+' : nd.attente}</i>}</Lien>
          </header>
          <BandeauReseau />
          {role !== 'enseignant' && <SousOnglets chemin={chemin} can={can} nd={nd} />}<div className="zone-bandeau" ref={setZB} />
          <main className="feuille"><BandeauAbonnement cache={chemin.startsWith('/abonnement')} accueil={chemin.startsWith('/tableau')} />{accueilFetes && <CarteFetes />}{page}</main>{accueilFetes && !activer && <FenetreFetes eid={eid} ecole={etab.nom} />}{supportFlottant && <BoutonSupport />}<AlerteFinAbonnement cache={chemin.startsWith('/abonnement')} />{activer && <FenetreActivation fermer={() => setActiver(false)} />}
        </div>
        <BarreBas chemin={chemin} can={can} role={role} ouvrir={() => setO(true)} plus={() => setPlus(true)} />{role !== 'enseignant' && chemin !== '/conseiller' && <button type="button" className={`fab-pc${plus ? ' ouvert' : ''}`} onClick={() => setPlus((x) => !x)} aria-label="Que voulez-vous faire ?"><HiPlus aria-hidden="true" /></button>}{plus && <ActionsRapides fermer={() => setPlus(false)} can={can} />}
      </div>
    </Ctx.Provider>
  );
}

function Espace() {
  const [nouvelle, setNouvelle] = useState(() => { try { return !!sessionStorage.getItem('scolaris_nouvelle'); } catch { return false; } });
  const uid = getSession()?.user?.id;
  const q = useQ(async () => {
    // Un seul appel réseau (au lieu de 5 à la suite) : plus rapide sur les connexions mobiles.
    const md = getSession()?.user?.user_metadata || {};
    const creer = md.etablissement ? { nom: md.etablissement, ville: md.ville || null, telephone: md.tel_ecole || null, email: getSession()?.user?.email || null, details: md.eleves ? { pays: md.pays || 'GN', source: md.source, quartier: md.quartier, eleves: md.eleves, classes: md.classes, niveaux: md.niveaux } : null } : null;
    const d: any = await db.rpc('demarrage', { p_creer: creer });
    if (!d?.m) return { m: null, annees: [] };
    choisirPays(d.m.etablissements?.pays || 'GN');
    if (d.cree) { const lg = prendreLogo(); if (lg) { const ch = await db.poserLogo(d.m.etablissement_id, lg).catch(() => null); if (ch && d.m.etablissements) d.m.etablissements.logo_chemin = ch; } }
    return { m: d.m, annees: d.annees || [], abo: d.abo || null };
  }, [uid]);
  if (nouvelle) return <Finalisation pret={!!q.data} erreur={q.erreur} abo={(q.data as any)?.abo} ecole={(q.data as any)?.m?.etablissements} fini={(to: string) => { try { sessionStorage.removeItem('scolaris_nouvelle'); } catch { /* ignoré */ } history.replaceState(null, '', to); setNouvelle(false); }} />;
  if (q.erreur && !q.data) return <main className="pub"><section className="carte-pub"><Logo /><Erreur t={q.erreur} /><button className="btn plein" onClick={q.reload}>Réessayer</button><button className="btn lien" onClick={auth.deconnexion}>Se déconnecter</button></section></main>;
  if (!q.data) return <main className="pub"><Chargement /></main>;
  const d: any = q.data;
  if (!d.m) return <PremierEtablissement fini={q.reload} />;
  return <Coque m={d.m} annees={d.annees} recharger={q.reload} abo={d.abo} />;
}

const PUB = ['/', '/connexion', '/inscription', '/mot-de-passe-oublie'];
function Racine() {
  const [, maj] = useState(0);
  const [recup, setR] = useState(false);
  const [pret, setP] = useState(false);
  useEffect(() => {
    const f = () => maj((n) => n + 1);
    const a = surSession(f); addEventListener('popstate', f);
    auth.retour().then((t) => { if (t === 'recovery') setR(true); }).catch(() => {}).finally(() => setP(true));
    return () => { a(); removeEventListener('popstate', f); };
  }, []);
  useEffect(() => { if (!getSession()?.access_token && !location.pathname.startsWith('/r/') && !location.pathname.startsWith('/f/') && !location.pathname.startsWith('/v/') && !location.pathname.startsWith('/admin')) noterArrivee(); }, []);
  if (!pret) return <main className="pub"><Chargement /></main>;
  const c = location.pathname; const seg = c.split('/').filter(Boolean);
  if (seg[0] === 'r' && seg[1]) return <RecuPublic jeton={seg[1]} />;
  if (seg[0] === 'f' && seg[1]) return <FamillePublic jeton={seg[1]} />;
  if (seg[0] === 'v' && seg[1]) return <VerifCarte code={seg[1]} />;
  if (c === '/conditions') return <Conditions />;
  if (c === '/confidentialite') return <Confidentialite />;
  const connecte = !!getSession()?.access_token;
  if (recup && connecte) return <NouveauMdp fini={() => { setR(false); naviguer('/tableau'); }} />;
  if (connecte && getSession()?.user?.user_metadata?.mdp_temporaire) return <NouveauMdp fini={() => naviguer(seg[0] === 'admin' ? '/admin' : '/tableau')} />;
  // Espace réservé à Scolaris : adresse et connexion séparées, aucun lien depuis l'application des écoles.
  if (seg[0] === 'admin') return connecte ? <EspaceAdmin /> : <ConnexionAdmin />;
  if (connecte) { if (PUB.includes(c)) { history.replaceState(null, '', '/tableau'); } return <Espace />; }
  if (c === '/connexion') return <Connexion />;
  if (c === '/inscription') return <Inscription />;
  if (c === '/mot-de-passe-oublie') return <Oublie />;
  // Visiteur non connecté : la page de présentation (site vitrine) est servie sur l'adresse principale (/).
  return <VersVitrine />;
}

// Laisse d'abord noterArrivee() compter la visite (réseau d'origine), puis ouvre le site vitrine.
function VersVitrine() {
  useEffect(() => { const t = setTimeout(() => location.replace('/'), 150); return () => clearTimeout(t); }, []);
  return null;
}

capterParrain();
createRoot(document.getElementById('root')!).render(<Racine />);
// Application utilisable sans réseau (pages gardées sur le téléphone).
if ('serviceWorker' in navigator && location.hostname !== 'localhost' && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
