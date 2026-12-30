import { BarreMagique } from './recherche';
import { PiPlayCircleFill } from 'react-icons/pi';
import { PiFileArrowUpDuotone, PiLightbulbDuotone, PiCopyDuotone, PiPhoneSlashDuotone, PiChartLineUpDuotone, PiChalkboardDuotone, PiSparkleFill, PiCheckCircleDuotone, PiChecksBold } from 'react-icons/pi';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PiArrowsLeftRightBold, PiBooksDuotone, PiBusDuotone, PiFilePdfDuotone, PiFileXlsDuotone, PiHouseLineDuotone, PiLightningDuotone, PiUsersThreeDuotone, PiBankDuotone, PiCalendarCheckDuotone, PiCalendarDotsFill, PiChartBarFill, PiCheckBold, PiMagnifyingGlassBold, PiMoneyDuotone, PiPaperclipDuotone, PiPlusBold, PiReceiptDuotone, PiShieldCheckDuotone, PiCheckCircleFill, PiCircleHalfFill, PiClockCountdownFill, PiCoinsDuotone, PiHandCoinsDuotone, PiHourglassMediumDuotone, PiMoneyWavyDuotone, PiPiggyBankDuotone, PiShoppingCartDuotone, PiStudentDuotone, PiTrendUpBold, PiUserPlusDuotone, PiWalletDuotone, PiWarningCircleFill, PiWarningDuotone, PiXCircleFill } from 'react-icons/pi';
import { db, envoyerAttente, horsLigne, lireAttente, mettreEnAttente, retirerAttente, surReseau } from './api';
import { Anneau, Barres, Cumul, Jauge, Segments } from './charts';
import { fichesAVerifier, prevision, auj, dateFr, entier, gnf, grouperClasses, heure, moisAnnee, nb, parMois, telechargerExcel, dv } from './lib';
import { EtatPaiement } from './gestion';
import { DemandeAvis } from './avis';
import { CarteParrainage, RattacherParrain } from './parrainage';
import { BlocCompta, Bonjour, TableauCaissier, TableauSecretaire } from './espaces';
import { Avatar, Bandeau, Champ, Erreur, Etat, Gnf, Lien, Modale, Montant, OptClasses, Pastille, SelAnnee, Titre, Tuile, Vague, Verre, Vide, naviguer, useApp, useEnvoi, useQ } from './ui';

const STAFF = ['directeur', 'comptable', 'caissier', 'secretaire'];

import { TableauEnseignant } from './pedagogie';
export function Tableau() {
  const { role } = useApp();
  if (role === 'secretaire') return <TableauSecretaire />;
  if (role === 'caissier') return <TableauCaissier />;
  if (role === 'enseignant') return <TableauEnseignant />;
  return <TableauFinance />;
}

function TableauFinance() {
  const { annee, can, role, zoneFiltres, eid } = useApp();
  const fin = can(...STAFF);
  const fond = role === 'fondateur', compta = !fond && fin;
  const [classe, setCl] = useState(''); const [per, setPer] = useState('');
  const q = useQ(async () => {
    const [tb, obj, pay, sit, st, cls, p3, ins, dep, depM, resp, nais] = await Promise.all([
      db.get(`v_tableau_bord?annee_scolaire_id=eq.${annee.id}`),
      can('directeur', 'comptable') ? db.get(`v_objectifs_resultats?annee_scolaire_id=eq.${annee.id}&periode=eq.annuel`) : [],
      fin ? db.tout(`v_paiements_detail?annee_scolaire_id=eq.${annee.id}&statut=eq.valide&select=id,montant,date_paiement,classe_id&order=id`) : [],
      fin ? db.tout(`v_situation_eleves?annee_scolaire_id=eq.${annee.id}&order=inscription_id`) : [],
      fin ? db.get(`v_stats_classes?annee_scolaire_id=eq.${annee.id}&facture_net=gt.0&order=taux_recouvrement.desc&limit=5`) : [],
      db.get(`classes?annee_scolaire_id=eq.${annee.id}&select=id,nom,niveaux(nom)&order=ordre,nom`),
      fin ? db.get(`paiements?annee_scolaire_id=eq.${annee.id}&select=id,montant,cree_le,statut,eleves(prenom,nom)&order=cree_le.desc&limit=4`) : [],
      db.get(`inscriptions?annee_scolaire_id=eq.${annee.id}&select=id,cree_le,classes(nom),eleves(prenom,nom)&order=cree_le.desc&limit=3`),
      can('directeur', 'comptable', 'caissier') ? db.get(`depenses?annee_scolaire_id=eq.${annee.id}&select=id,libelle,montant,cree_le&order=cree_le.desc&limit=3`) : [],
      can('directeur') ? db.get(`depenses?annee_scolaire_id=eq.${annee.id}&statut=eq.payee&date_depense=gte.${auj().slice(0, 7)}-01&select=montant`) : [],
      can('directeur', 'comptable') ? db.tout(`eleve_responsables?etablissement_id=eq.${eid}&select=eleve_id,responsables(telephone)&order=eleve_id,responsable_id`).catch(() => []) : [],
      can('directeur', 'comptable') ? db.tout(`eleves?etablissement_id=eq.${eid}&date_naissance=not.is.null&select=id,date_naissance&order=id`).catch(() => []) : [],
    ]);
    return { t: tb[0] || {}, obj, pay, sit, st, cls, p3, ins, dep, depM, resp, nais: Object.fromEntries(nais.map((x: any) => [x.id, x.date_naissance])) };
  }, [annee.id]);
  const mois = moisAnnee(annee);
  const filtres = zoneFiltres && fin ? createPortal(<>
    <Verre value={per} onChange={setPer} label="Période"><option value="">Toute l'année</option>{mois.map((m) => <option key={m.cle} value={m.cle}>{m.label} {m.cle.slice(0, 4)}</option>)}</Verre>
    {q.data && <Verre value={classe} onChange={setCl} label="Classe"><option value="">Toutes les classes</option><OptClasses l={(q.data as any).cls} /></Verre>}
  </>, zoneFiltres) : null;
  return <>{filtres}<Etat q={q}>{(d) => {
    const s = classe ? d.sit.filter((x: any) => x.classe_id === classe) : d.sit;
    const payC = classe ? d.pay.filter((x: any) => x.classe_id === classe) : d.pay;
    const payP = per ? payC.filter((x: any) => String(x.date_paiement).startsWith(per)) : payC;
    const som = (l: any[], k: string) => l.reduce((a, x) => a + Number(x[k] || 0), 0);
    const compte = (f: (x: any) => boolean) => s.filter(f).length;
    const encaisse = som(payP, 'montant'), frais = som(s, 'facture_net'), reste = som(s, 'reste'), echu = som(s, 'impaye_echu'), avances = som(s, 'avance');
    const tot = fin ? s.length : d.t.eleves || 0;
    const aJour = compte((x) => x.situation === 'a_jour'), partiels = compte((x) => x.situation === 'partiel'), rien = compte((x) => x.situation === 'rien_paye'), retard = compte((x) => x.en_retard);
    const pc = (n: number) => (tot ? Math.round((n / tot) * 100) : 0);
    const objet = d.obj.find((o: any) => (classe ? o.classe_id === classe : !o.classe_id));
    const objectif = objet ? Number(objet.objectif) : 0;
    const base = objectif || (fin && !classe ? frais : 0);
    const pct = base && !per ? Math.round((encaisse / base) * 100) : null;
    const duJour = payC.filter((x: any) => String(x.date_paiement) === auj());
    const jour = duJour.reduce((a: number, x: any) => a + Number(x.montant), 0);
    const depMois = d.depM.reduce((a: number, x: any) => a + Number(x.montant), 0);
    const vueJour = compta && !per;
    const fini = auj().slice(0, 7);
    const courants = mois.filter((m) => m.cle <= fini);
    let cumul = 0;
    const reel = courants.map((m) => { cumul += payC.filter((x: any) => String(x.date_paiement).startsWith(m.cle)).reduce((a: number, x: any) => a + Number(x.montant), 0); return cumul; });
    const attendu = objectif && courants.length ? Math.round((objectif * courants.length) / mois.length) : 0;
    const ecart = attendu ? encaisse - attendu : 0;
    const bonne = ecart >= 0;
    const fil = [
      ...d.p3.map((p: any) => ({ cle: 'p' + p.id, date: p.cree_le, I: PiMoneyWavyDuotone, ton: p.statut === 'en_attente' ? 'orange' : 'vert', t: `${p.statut === 'en_attente' ? 'Paiement à vérifier' : 'Paiement reçu'} : ${gnf(p.montant)}`, s: `${p.eleves?.prenom || ''} ${p.eleves?.nom || ''}` })),
      ...d.ins.map((x: any) => ({ cle: 'i' + x.id, date: x.cree_le, I: PiUserPlusDuotone, ton: 'bleu', t: 'Nouvelle inscription', s: `${x.eleves?.prenom || ''} ${x.eleves?.nom || ''}, ${x.classes?.nom || ''}` })),
      ...d.dep.map((x: any) => ({ cle: 'd' + x.id, date: x.cree_le, I: PiShoppingCartDuotone, ton: 'orange', t: `Dépense : ${gnf(x.montant)}`, s: x.libelle })),
    ].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4);
    const quand = (v: string) => { const j = String(v).slice(0, 10); if (j === auj()) return heure(v); const h = new Date(Date.now() - 86400000).toISOString().slice(0, 10); return j === h ? 'Hier' : dateFr(v); };
    const titreLab = per ? 'Encaissé sur la période' : vueJour ? "Argent reçu aujourd'hui" : 'Déjà encaissé cette année';
    return <>
      <Bandeau><section className="hero">
        <div className="hero-haut">
          <div className="hero-g">
            {fin && <Bonjour />}
            <div className="hero-titre"><h1>Tableau de bord</h1><SelAnnee className="tel" /></div>
            {tot === 0 && encaisse === 0 ? <p className="hero-bienv">Bienvenue sur Scolaris. Votre école est prête en 3 étapes, juste en dessous.</p> : <>
            <span className="hero-lab">{titreLab}</span>
            <div className="hero-val"><b>{nb(vueJour ? jour : encaisse)}</b><small>{dv()}</small></div></>}
            {vueJour ? <span className="hero-sur">{nb(duJour.length)} paiement{duJour.length > 1 ? 's' : ''} reçu{duJour.length > 1 ? 's' : ''} aujourd'hui</span> : objectif > 0 ? <span className="hero-sur">sur {gnf(objectif)}</span> : fin && frais > 0 && !per && <span className="hero-sur">sur {gnf(frais)} attendus</span>}
            {pct !== null && objectif > 0 && !vueJour && tot > 0 && <div className="hero-etat"><span className={bonne ? 'chip-v' : 'chip-a'}>{bonne ? <PiTrendUpBold aria-hidden="true" /> : <PiWarningCircleFill aria-hidden="true" />}{bonne ? 'Objectif en bonne voie' : 'Objectif à surveiller'}</span><span className="hero-note">{bonne ? 'En avance' : 'En retard'} de {gnf(Math.abs(ecart))} sur le rythme prévu</span></div>}
            {!objectif && tot > 0 && can('directeur') && <Lien to="/parametres" className="chip-l"><PiCalendarDotsFill aria-hidden="true" />Définir l'objectif annuel</Lien>}
          </div>
          {pct !== null && <Jauge p={pct}><b>{pct === 0 && encaisse > 0 ? '< 1' : pct} %</b><small>{objectif ? "de l'objectif" : 'des frais'}</small></Jauge>}
        </div>
        <Vague />
        {fin && tot > 0 && <div className="hero-bas">
          {objectif > 0 && <div><span>Objectif annuel</span><Gnf n={objectif} /></div>}
          <div><span>Total des frais</span><Gnf n={frais} /></div>
          <div><span>Reste à encaisser</span><Gnf n={reste} /></div>
          <div><span>Élèves inscrits</span><span className="gnf"><b>{nb(tot)}</b></span></div>
        </div>}
      </section></Bandeau>
      <RattacherParrain />
      {fin && <div className="bm-tel"><BarreMagique grande /></div>}
      {!fin ? <section className="carte"><h2>Votre établissement</h2><p className="note">{nb(tot)} élèves inscrits, {nb(d.t.classes)} classes et {nb(d.t.enseignants)} enseignants.</p></section> : <>
        {(tot === 0 || frais === 0) && can('directeur', 'secretaire', 'comptable') && <Demarrage eleves={tot} classes={d.cls.length} frais={frais} />}
        {!fond && <BlocCompta />}
        {tot > 0 && <AFaire fond={fond} retard={retard} echu={echu} sit={d.sit} pay={d.pay} resp={d.resp} nais={d.nais} cls={d.cls} encaisse={encaisse} frais={frais} conseils={can('directeur', 'comptable') && !classe && !per} />}
        {tot > 0 && <div className="kpis">
          <div className="kpi"><div><Tuile i={PiStudentDuotone} ton="bleu" t={34} /><span>Élèves inscrits</span></div><span className="gnf"><b>{nb(tot)}</b></span></div>
          {fond ? <div className="kpi"><div><Tuile i={PiHourglassMediumDuotone} ton="rouge" t={34} /><span>Reste à encaisser</span></div><span className="rg"><Gnf n={reste} /></span></div>
            : <div className="kpi"><div><Tuile i={PiCoinsDuotone} ton="vert" t={34} /><span>{vueJour ? 'Encaissé cette année' : 'Total des frais'}</span></div><Gnf n={vueJour ? encaisse : frais} /></div>}
          {fond ? <div className="kpi"><div><Tuile i={PiWalletDuotone} ton="violet" t={34} /><span>Trésorerie</span></div><Gnf n={d.t.tresorerie} /></div>
            : <div className="kpi"><div><Tuile i={PiHourglassMediumDuotone} ton="rouge" t={34} /><span>Reste à encaisser</span></div><span className="rg"><Gnf n={reste} /></span></div>}
          {fond ? <div className="kpi"><div><Tuile i={PiShoppingCartDuotone} ton="orange" t={34} /><span>Dépenses du mois</span></div><Gnf n={depMois} /></div>
            : <div className="kpi"><div><Tuile i={PiWalletDuotone} ton="violet" t={34} /><span>Argent en caisse</span></div><Gnf n={d.t.tresorerie} /></div>}
        </div>}
        {/* Les blocs sans chiffres restent cachés : une école qui démarre ne voit que l'essentiel. */}
        {(encaisse > 0 || frais > 0) && <div className="rang">
          {encaisse > 0 && <section className="carte c-large"><div className="tete-carte"><h2>Encaissements cumulés</h2>{objectif > 0 && <div className="legende"><span><i className="trait" />Encaissé</span><span><i className="pts" />Rythme prévu</span></div>}</div>
            {reel.length ? <Cumul labels={mois.map((m) => m.label)} reel={reel} objectif={objectif} /> : <Vide t="L'année scolaire n'a pas encore commencé." />}</section>}
          {frais > 0 && <section className="carte c-etat"><h2><PiChartBarFill aria-hidden="true" />État des paiements</h2>
            <Segments parts={[[aJour, '#0FA968'], [partiels, '#F79009'], [rien, '#E5484D']]} />
            <ul className="etats">
              <li><PiCheckCircleFill className="c-vert" aria-hidden="true" />Entièrement payé<b className="vert">{nb(aJour)}</b><small>{pc(aJour)} %</small></li>
              <li><PiCircleHalfFill className="c-orange" aria-hidden="true" />Paiement partiel<b className="orange">{nb(partiels)}</b><small>{pc(partiels)} %</small></li>
              <li><PiXCircleFill className="c-rouge" aria-hidden="true" />Sans paiement<b className="rouge">{nb(rien)}</b><small>{pc(rien)} %</small></li>
            </ul>
          </section>}
        </div>}
        {(fil.length > 0 || d.st.length > 0) && <div className="rang">
          {fil.length > 0 && <section className="carte c-large"><div className="tete-carte"><h2>Activités récentes</h2><Lien to="/paiements" className="voir">Voir tout</Lien></div>
            {fil.length === 0 ? <p className="note">Aucune activité pour le moment.</p> : <ul className="activites">{fil.map((a) => <li key={a.cle}><Tuile i={a.I} ton={a.ton} t={40} /><div><b>{a.t}</b><small>{a.s}</small></div><time>{quand(a.date)}</time></li>)}</ul>}</section>}
          {d.st.length > 0 && <section className="carte c-etat"><h2>Classes les plus à jour</h2>
            {d.st.length === 0 ? <p className="note">Définissez les frais de vos classes pour voir ce classement.</p> : <ul className="rangs">{d.st.map((c: any) => { const t = Math.round(c.taux_recouvrement); return <li key={c.classe_id}><b>{c.nom}</b><div className="barre-p"><i style={{ width: `${t}%` }} /></div><span>{t} %</span></li>; })}</ul>}
          </section>}
        </div>}
        {tot > 0 && <DemandeAvis />}
        {tot > 0 && <CarteParrainage />}
      </>}
    </>;
  }}</Etat></>;
}

// Conseils de Scolaris : ce qu'il faut faire en priorité, calculé à partir des chiffres de l'école.
function AFaire({ fond, retard, echu, sit, pay, resp, nais, cls, encaisse, frais, conseils }: any) {
  const { annee, annees, can } = useApp();
  const q = useQ(async () => fond ? Promise.all([db.get(`paiements?annee_scolaire_id=eq.${annee.id}&statut=eq.en_attente&select=montant`), db.get(`depenses?annee_scolaire_id=eq.${annee.id}&statut=eq.soumise&select=montant`)]) : [[], []], [annee.id, fond]);
  const [pAtt, dAtt]: any = q.data || [[], []];
  const som = (x: any[]) => x.reduce((a, y) => a + Number(y.montant || 0), 0);
  const l: any[] = [];
  if (pAtt.length) l.push({ n: pAtt.length, I: PiMoneyWavyDuotone, ton: 'orange', t: `${nb(pAtt.length)} paiement${pAtt.length > 1 ? 's' : ''} à valider`, s: `${gnf(som(pAtt))} déclarés, pas encore comptés`, to: '/paiements', b: 'Valider', plein: true });
  if (fond && retard > 0) l.push({ n: retard, I: PiClockCountdownFill, ton: 'rouge', t: `${nb(retard)} élève${retard > 1 ? 's' : ''} en retard de paiement`, s: `${gnf(echu)} d'impayés échus`, to: '/relances', b: 'Relancer', plein: !pAtt.length });
  if (dAtt.length) l.push({ n: dAtt.length, I: PiShoppingCartDuotone, ton: 'violet', t: `${nb(dAtt.length)} dépense${dAtt.length > 1 ? 's' : ''} à autoriser`, s: gnf(som(dAtt)), to: '/depenses', b: 'Voir' });
  if (conseils) {
  if (can('directeur') && annee.statut === 'active') {
    const prep = annees.find((a: any) => a.statut === 'preparation' && a.date_debut > annee.date_debut);
    const jours = (dt: string) => Math.round((new Date(dt + 'T00:00:00').getTime() - new Date(auj() + 'T00:00:00').getTime()) / 864e5);
    if (prep && jours(prep.date_debut) <= 7) l.push({ I: PiSparkleFill, ton: 'bleu', t: `La rentrée approche : activez l'année ${prep.libelle}`, s: 'Les dettes et avances de chaque élève y seront reportées automatiquement', to: '/parametres/annee', b: 'Activer' });
    else if (!prep && jours(annee.date_fin) <= 60) l.push({ I: PiSparkleFill, ton: 'bleu', t: "Préparez l'année suivante", s: 'Classes, frais et élèves recopiés en un clic. Indiquez seulement les redoublants et les départs', to: '/parametres/passage', b: 'Préparer' });
  }
  if (frais > 0 && annee.date_fin > auj()) {
    const p = prevision(pay, encaisse, frais, annee.date_fin);
    if (p.r30 > 0) l.push({ I: PiChartLineUpDuotone, ton: p.pct >= 90 ? 'vert' : 'bleu', t: `Prévision au ${dateFr(p.fin)} : ${gnf(p.proj)} encaissés`, s: `Soit ${p.pct} % des frais, si le rythme des 30 derniers jours continue (${gnf(p.r30)} par mois)`, to: '/rapports', b: 'Détail' });
    else if (encaisse < frais) l.push({ I: PiChartLineUpDuotone, ton: 'rouge', t: 'Aucun paiement depuis 30 jours', s: `${gnf(frais - encaisse)} restent à encaisser`, to: fond && retard > 0 ? '/rapports' : '/relances', b: fond && retard > 0 ? 'Détail' : 'Relancer' });
  }
  const nomCl = Object.fromEntries(cls.map((c: any) => [c.id, c.nom])); const parCl = new Map<string, [number, number]>();
  for (const x of sit) { if (!(Number(x.facture_net) > 0)) continue; const g = parCl.get(x.classe_id) || [0, 0]; g[0] += Number(x.facture_net); g[1] += Number(x.regle || 0); parCl.set(x.classe_id, g); }
  const faibles = [...parCl.entries()].map(([id, [f, r]]) => ({ nom: nomCl[id] || 'Classe', p: Math.round((r / f) * 100) })).filter((c) => c.p < 25).sort((a, b) => a.p - b.p);
  if (faibles.length) l.push({ I: PiChalkboardDuotone, ton: 'orange', t: `${faibles.length} classe${faibles.length > 1 ? 's' : ''} sous 25 % payé`, s: faibles.slice(0, 3).map((c) => `${c.nom} (${c.p} %)`).join(', ') + (faibles.length > 3 ? '…' : ''), to: '/relances', b: 'Relancer' });
  const rien = sit.filter((x: any) => x.situation === 'rien_paye' && Number(x.facture_net) > 0);
  if (rien.length) l.push({ I: PiLightbulbDuotone, ton: 'rouge', t: `${nb(rien.length)} élève${rien.length > 1 ? 's' : ''} n'${rien.length > 1 ? 'ont' : 'a'} encore rien payé`, s: `${gnf(rien.reduce((a: number, x: any) => a + Number(x.reste), 0))} au total. Commencez par eux`, to: '/eleves?f=rien', b: 'Voir' });
  if (can('directeur', 'secretaire', 'comptable')) {
    const v = fichesAVerifier(sit, resp, nais);
    if (v.doublons.length) l.push({ I: PiCopyDuotone, ton: 'violet', t: `${nb(v.doublons.length)} élève${v.doublons.length > 1 ? 's' : ''} peut-être saisi${v.doublons.length > 1 ? 's' : ''} deux fois`, s: 'Même nom et même parent : vérifiez pour ne pas facturer deux fois', to: '/eleves?verif=1', b: 'Vérifier' });
    if (v.sansTel.length) l.push({ I: PiPhoneSlashDuotone, ton: 'orange', t: `${nb(v.sansTel.length)} élève${v.sansTel.length > 1 ? 's' : ''} sans téléphone du parent`, s: 'Impossible de les relancer ni d’envoyer le reçu', to: '/eleves?verif=1', b: 'Compléter' });
  }
  }
  return <section className="carte conseils afaire"><div className="tete-carte"><h2>À faire aujourd'hui</h2>{l.length > 0 && <span className="af-n">{l.length > 5 ? 5 : l.length}</span>}</div>
    {l.length === 0 ? <div className="action vert"><PiCheckCircleDuotone aria-hidden="true" /><div><b>Tout est en ordre</b><small>Aucune action urgente aujourd'hui.</small></div></div>
      : <ul className="activites cons">{l.slice(0, 5).map((x, i) => <li key={i}><Tuile i={x.I} ton={x.ton} t={40} /><div><b>{x.t}</b><small>{x.s}</small></div><Lien to={x.to} className={x.plein ? 'btn plein mini' : 'btn-doux'}>{x.b}</Lien></li>)}</ul>}
  </section>;
}

// Nouvelle école : les 3 étapes pour démarrer, cochées au fur et à mesure.
function Demarrage({ eleves, classes, frais }: any) {
  const et = [
    { ok: classes > 0, t: 'Créez vos classes', s: 'CP1, CE1, 7e Année… comme dans votre école', to: '/classes', b: 'Créer' },
    { ok: frais > 0, t: 'Fixez les frais de chaque classe', s: 'Inscription, scolarité, tranches et dates', to: '/frais', b: 'Fixer' },
    { ok: eleves > 0, t: 'Ajoutez vos élèves', s: 'Un par un, ou toute la liste Excel d’un coup', to: eleves ? '/eleves' : '/importation', b: 'Ajouter' },
  ];
  const fait = et.filter((x) => x.ok).length; const suiv = et.findIndex((x) => !x.ok);
  return <section className="carte demarrage"><div className="dm-tete"><div><span className="dm-sur">Démarrage guidé</span><h2>Votre école prête en 3 étapes</h2><p>Comptez environ 10 minutes. Scolaris calcule tout le reste.</p></div><div className="dm-rond" style={{ ['--p' as any]: `${Math.round((fait / 3) * 100)}%` }}><b>{fait}/3</b></div></div>
    <ol className="dm-l">{et.map((x, i) => <li key={x.t} className={x.ok ? 'ok' : i === suiv ? 'suiv' : ''}><span className="dm-n">{x.ok ? <PiCheckBold aria-hidden="true" /> : i + 1}</span><div><b>{x.t}</b><small>{x.s}</small></div>{!x.ok && <Lien to={x.to} className={i === suiv ? 'btn plein mini' : 'btn-doux'}>{x.b}</Lien>}</li>)}</ol>
    <Lien to="/formation" className="dm-video"><PiPlayCircleFill aria-hidden="true" />Voir comment faire en vidéo (3 min)</Lien>
  </section>;
}

const ORDRE_M = ['especes', 'virement', 'depot', 'orange_money', 'mtn_money', 'autre'];
const TuileMoyen = ({ type }: { type: string }) => {
  if (type === 'orange_money') return <span className="tuile t-logo t-app"><img src="/img/paiement/orange-money-app.png" alt="" /></span>;
  if (type === 'mtn_money') return <span className="tuile t-logo t-app"><img src="/img/paiement/mtn-momo-app.png" alt="" /></span>;
  return <Tuile i={type === 'especes' ? PiMoneyDuotone : type === 'autre' ? PiWalletDuotone : PiBankDuotone} ton={type === 'especes' ? 'vert' : 'bleu'} />;
};

export function NouveauPaiement() {
  const { annee, eid, can, majNotif } = useApp();
  const pre = new URLSearchParams(location.search).get('eleve') || '';
  const [el, setEl] = useState(pre); const [txt, setT] = useState(''); const [m, setM] = useState(0); const [moy, setMoy] = useState(''); const [ref, setR] = useState(''); const [date, setD] = useState(auj()); const [fic, setF] = useState<File | null>(null); const e = useEnvoi();
  const q = useQ(async () => {
    const [l, mo] = await Promise.all([db.tout(`v_situation_eleves?annee_scolaire_id=eq.${annee.id}&order=nom,prenom,inscription_id`), db.get(`moyens_paiement?etablissement_id=eq.${eid}&actif=is.true`)]);
    return { l, mo };
  }, [annee.id]);
  const valider = can('directeur', 'comptable');
  return (
    <>
      <Titre t="Enregistrer un paiement" retour="/paiements" />
      <Etat q={q}>{(d) => {
        const moyens = [...d.mo].sort((a: any, b: any) => ORDRE_M.indexOf(a.type) - ORDRE_M.indexOf(b.type));
        const choix = moy || moyens[0]?.id; const s = d.l.find((x: any) => x.eleve_id === el); const t = txt.trim().toLowerCase();
        const apres = s ? Math.max(s.reste - m, 0) : 0; const avance = s ? Math.max(m - s.reste, 0) : 0;
        const envoyer = (x: any) => {
          x.preventDefault();
          if (!el) return e.setE('Choisissez un élève'); if (!m) return e.setE('Indiquez le montant reçu');
          e.envoyer(async () => {
            const corps = { id: crypto.randomUUID(), etablissement_id: eid, eleve_id: el, annee_scolaire_id: annee.id, montant: m, date_paiement: date, moyen_id: choix, reference: ref.trim() || null, justificatif_chemin: null as string | null };
            // Sans réseau : le paiement est gardé sur le téléphone et partira tout seul au retour du réseau.
            const garder = () => { mettreEnAttente({ id: corps.id, corps, valider, eleve: `${s?.prenom || ''} ${s?.nom || ''}`.trim(), montant: m, cree: Date.now() }); naviguer('/paiements?attente=1'); };
            if (!navigator.onLine) return garder();
            let p: any;
            try {
              corps.justificatif_chemin = fic ? await db.fichier(eid, fic) : null;
              [p] = await db.ins('paiements', corps);
            } catch (err) { if (horsLigne() || !navigator.onLine) return garder(); throw err; }
            majNotif();
            if (valider) { await db.upd(`paiements?id=eq.${p.id}`, { statut: 'valide' }); naviguer(`/r/${p.jeton_public}`); } else naviguer('/paiements');
          });
        };
        return <div className="paie-g">
          <form className="carte paie-f" onSubmit={envoyer} noValidate>
            {s ? <div className="eleve-choisi"><Avatar nom={`${s.nom} ${s.prenom}`} /><div><b>{s.nom} {s.prenom}</b><small>{s.matricule}, {s.classe}</small></div><button type="button" className="btn lien" onClick={() => setEl('')}>Changer</button></div> :
              <div className="choix-eleve"><div className="recherche"><PiMagnifyingGlassBold aria-hidden="true" /><input value={txt} onChange={(v) => setT(v.target.value)} placeholder="Rechercher l'élève" aria-label="Rechercher l'élève" /></div>
                {t && <ul>{d.l.filter((y: any) => `${y.matricule} ${y.nom} ${y.prenom}`.toLowerCase().includes(t)).slice(0, 6).map((y: any) => <li key={y.eleve_id}><button type="button" onClick={() => { setEl(y.eleve_id); setT(''); }}><Avatar nom={`${y.nom} ${y.prenom}`} /><span>{y.nom} {y.prenom}<small>{y.classe}</small></span></button></li>)}</ul>}</div>}
            <label className="saisie-m"><span>Montant reçu</span><div><input inputMode="numeric" value={m ? nb(m) : ''} placeholder="0" onChange={(v) => setM(entier(v.target.value))} aria-label="Montant reçu" /><b>{dv()}</b></div></label>
            {s && s.reste > 0 && <div className="vite"><button type="button" className={m === s.reste ? 'on' : ''} onClick={() => setM(s.reste)}>Tout le reste<b>{nb(s.reste)}</b></button>{s.impaye_echu > 0 && s.impaye_echu !== s.reste && <button type="button" className={m === s.impaye_echu ? 'on' : ''} onClick={() => setM(s.impaye_echu)}>En retard<b>{nb(s.impaye_echu)}</b></button>}</div>}
            <div className="champ"><span>Moyen de paiement</span><div className="moyens">{moyens.map((y: any) => <button type="button" key={y.id} aria-pressed={choix === y.id} className={choix === y.id ? 'on' : ''} onClick={() => setMoy(y.id)}><TuileMoyen type={y.type} /><span>{y.libelle}</span></button>)}</div></div>
            <Champ label="Référence de la transaction"><input value={ref} onChange={(v) => setR(v.target.value)} placeholder="Facultatif" /></Champ>
            <div className="deux"><Champ label="Date du paiement"><input type="date" value={date} max={auj()} onChange={(v) => setD(v.target.value)} required /></Champ><Champ label="Justificatif"><label className="joindre"><PiPaperclipDuotone aria-hidden="true" /><span>{fic ? fic.name : 'Joindre'}</span><input type="file" accept="image/*,application/pdf" onChange={(v) => setF(v.target.files?.[0] || null)} /></label></Champ></div>
            {(horsLigne() || !navigator.onLine) && <p className="note hl-note">Pas de réseau : le paiement sera gardé sur ce téléphone et envoyé dès le retour de la connexion{fic ? ' (le justificatif ne peut pas être gardé, joignez-le plus tard)' : ''}.</p>}
            <Erreur t={e.erreur} />
            <button className="btn plein" disabled={e.occupe}><PiCheckBold aria-hidden="true" />{e.occupe ? 'Enregistrement…' : valider ? 'Enregistrer et valider' : 'Enregistrer le paiement'}</button>
            {!valider && <p className="note ctr">Le paiement restera en attente jusqu'à sa vérification par le directeur ou le comptable.</p>}
          </form>
          {s && <aside className="carte paie-r"><h2>Situation de l'élève</h2>
            <dl className="cl-d"><div><dt>Frais dus</dt><dd>{gnf(s.facture_net)}</dd></div><div><dt>Déjà payé</dt><dd className="vert">{gnf(s.regle)}</dd></div><div><dt>Reste à payer</dt><dd>{gnf(s.reste)}</dd></div></dl>
            {m > 0 && <div className="apres"><span>Après ce paiement</span><b>{avance > 0 ? `Soldé, avance de ${gnf(avance)}` : apres > 0 ? `Reste ${gnf(apres)}` : 'Élève à jour'}</b></div>}
            <div className="securite"><PiShieldCheckDuotone aria-hidden="true" /><p>Scolaris n'encaisse jamais l'argent. Il enregistre et vérifie les paiements reçus par l'école.</p></div>
          </aside>}
        </div>;
      }}</Etat>
    </>
  );
}

function Corriger({ p, fermer, annuler }: any) {
  const [m, setM] = useState(''); const e = useEnvoi();
  const go = (ressaisir: boolean) => { if (!m.trim()) return e.setE('Indiquez le motif, par exemple « mauvais montant »'); e.envoyer(async () => { await annuler(m.trim()); fermer(); if (ressaisir) naviguer(`/paiements/nouveau?eleve=${p.eleve_id}`); }); };
  return <Modale titre="Annuler ou corriger ce paiement" fermer={fermer}><form onSubmit={(x) => { x.preventDefault(); go(true); }}>
    <p className="note">{p.nom} {p.prenom}, {nb(p.montant)} {dv()} du {dateFr(p.date_paiement)}.</p>
    <p className="note">Le paiement sera annulé : il ne compte plus dans la situation de l’élève ni dans la caisse, et son reçu portera la mention ANNULÉ. Vous pourrez ensuite le ressaisir avec les bonnes informations.</p>
    <Champ label="Motif *"><input value={m} onChange={(x) => setM(x.target.value)} placeholder="Ex. : mauvais montant, mauvais élève" autoFocus /></Champ>
    <Erreur t={e.erreur} />
    <button className="btn plein" disabled={e.occupe}>Annuler et ressaisir le bon paiement</button>
    <button type="button" className="btn contour rouge" disabled={e.occupe} onClick={() => go(false)} style={{ marginTop: 8 }}>Annuler seulement</button>
  </form></Modale>;
}

function Motif({ titre, fermer, valider }: any) {
  const [m, setM] = useState(''); const e = useEnvoi();
  return <Modale titre={titre} fermer={fermer}><form onSubmit={(x) => { x.preventDefault(); if (!m.trim()) return e.setE('Indiquez le motif'); e.envoyer(async () => { await valider(m.trim()); fermer(); }); }}><Champ label="Motif *"><input value={m} onChange={(x) => setM(x.target.value)} autoFocus /></Champ><Erreur t={e.erreur} /><button className="btn plein" disabled={e.occupe}>Confirmer</button></form></Modale>;
}

export function Paiements() {
  const { annee, can, majNotif } = useApp(); const [f, setF] = useState('en_attente'); const e = useEnvoi(); const [mot, setMot] = useState<any>(null); const [cor, setCor] = useState<any>(null); const [max, setMax] = useState(100); const [rech, setRech] = useState(''); const [niv, setNiv] = useState(''); const [cl, setCl] = useState('');
  const q = useQ(async () => {
    const [l, jet, cls] = await Promise.all([db.tout(`v_paiements_detail?annee_scolaire_id=eq.${annee.id}&order=date_paiement.desc,id`), db.tout(`paiements?annee_scolaire_id=eq.${annee.id}&select=id,jeton_public,justificatif_chemin&order=id`), db.get(`classes?annee_scolaire_id=eq.${annee.id}&select=id,nom,niveaux(nom)`)]);
    const j = Object.fromEntries(jet.map((x: any) => [x.id, x.jeton_public])); const pj = Object.fromEntries(jet.filter((x: any) => x.justificatif_chemin).map((x: any) => [x.id, x.justificatif_chemin])); return { l, j, pj, cls };
  }, [annee.id]);
  const act = async (id: string, b: any) => { await db.upd(`paiements?id=eq.${id}`, b); await q.reload(); majNotif(); };
  const v = can('directeur', 'comptable');
  const voirPj = (c: string) => { const w = window.open('about:blank', '_blank'); e.envoyer(async () => { const u = await db.voirFichier(c); if (w) w.location.href = u; else location.href = u; }); };
  return (
    <>
      <Titre t="Paiements">{v && <Lien to="/importation/paiements" className="btn contour mini"><PiFileArrowUpDuotone />Anciens paiements</Lien>}<Lien to="/paiements/nouveau" className="btn plein mini"><PiPlusBold />Enregistrer</Lien></Titre>
      <Erreur t={e.erreur} />
      <EnAttenteEnvoi fini={() => q.reload()} />
      <Etat q={q}>{(d) => {
        const att = d.l.filter((p: any) => p.statut === 'en_attente'); const val = d.l.filter((p: any) => p.statut === 'valide');
        const som = (a: any[]) => a.reduce((s, x) => s + Number(x.montant), 0);
        const ce = auj().slice(0, 7); const mois = val.filter((p: any) => String(p.date_paiement).startsWith(ce));
        const r0 = rech.trim().toLowerCase().replace(/^n[°o]\s*/, '');
        const groupes = grouperClasses(d.cls); const nivDe: any = {}; groupes.forEach(([n, cs]) => cs.forEach((c: any) => { nivDe[c.id] = n; }));
        const dansNiv = niv ? groupes.find(([n]) => n === niv)?.[1] || [] : d.cls; const okCl = (p: any) => (cl ? p.classe_id === cl : !niv || nivDe[p.classe_id] === niv);
        const l0 = r0 ? d.l.filter((p: any) => `${p.nom || ''} ${p.prenom || ''} ${p.prenom || ''} ${p.nom || ''} ${p.matricule || ''} ${p.numero_recu ?? ''} ${p.reference || ''}`.toLowerCase().includes(r0) || String(p.numero_recu ?? '') === r0) : f === 'tous' ? d.l : d.l.filter((p: any) => p.statut === f);
        const l = l0.filter(okCl);
        const actions = (p: any) => <>
          {d.pj[p.id] && <button className="btn contour mini" onClick={() => voirPj(d.pj[p.id])}><PiPaperclipDuotone aria-hidden="true" />Justificatif</button>}
          {p.statut === 'en_attente' && v && <><button className="btn plein mini" onClick={() => e.envoyer(() => act(p.id, { statut: 'valide' }))}><PiCheckBold />Valider</button><button className="btn contour mini rouge" onClick={() => setMot({ t: 'Rejeter ce paiement', b: (m: string) => act(p.id, { statut: 'rejete', motif_rejet: m }) })}>Rejeter</button></>}
          {p.numero_recu && <Lien className="btn contour mini" to={`/r/${d.j[p.id]}`}><PiReceiptDuotone />Reçu</Lien>}
          {p.statut === 'valide' && v && <button className="btn contour mini rouge" onClick={() => setCor(p)}><PiXCircleFill aria-hidden="true" />Annuler / corriger</button>}
        </>;
        return <>
          <div className="minis"><div className="carte mini-c"><Tuile i={PiHourglassMediumDuotone} ton="orange" t={44} /><div><span>À vérifier ({nb(att.length)})</span><Gnf n={som(att)} /></div></div><div className="carte mini-c"><Tuile i={PiCalendarCheckDuotone} ton="bleu" t={44} /><div><span>Validés ce mois</span><Gnf n={som(mois)} /></div></div><div className="carte mini-c"><Tuile i={PiCoinsDuotone} ton="vert" t={44} /><div><span>Encaissé sur l'année</span><Gnf n={som(val)} /></div></div></div>
          <div className="segment" role="tablist">{[['en_attente', 'En attente', att.length], ['valide', 'Validés', val.length], ['tous', 'Tous', d.l.length]].map(([k, t, n]: any) => <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{t}<em>{nb(n)}</em></button>)}</div>
          {groupes.length > 1 && <div className="niv-f" role="tablist" aria-label="Niveau">{[['', 'Tous les niveaux'], ...groupes.map(([n]) => [n, n])].map(([k, t]) => <button key={k} role="tab" aria-selected={niv === k} className={niv === k ? 'on' : ''} onClick={() => { setNiv(k); setCl(''); setMax(100); }}>{t}</button>)}</div>}
          <div className="filtres-p"><select value={cl} onChange={(x) => { setCl(x.target.value); setMax(100); }} aria-label="Classe"><option value="">{niv ? `Toutes les classes du ${niv.toLowerCase()}` : 'Toutes les classes'}</option>{(niv ? [[niv, dansNiv]] as any[] : groupes).map(([n, cs]: any) => <optgroup key={n} label={n}>{cs.map((c: any) => <option key={c.id} value={c.id}>{c.nom}</option>)}</optgroup>)}</select>
          <div className="recherche rp"><PiMagnifyingGlassBold aria-hidden="true" /><input value={rech} onChange={(x) => { setRech(x.target.value); setMax(100); }} placeholder="Élève, n° de reçu ou référence" aria-label="Rechercher un paiement" inputMode="search" /></div></div>
          {f === 'en_attente' && v && !r0 && l.length > 1 && <ToutValider l={l} fini={async () => { await q.reload(); majNotif(); }} />}
          <section className="carte c-table">
            {l.length === 0 ? <Vide t={r0 ? 'Aucun paiement trouvé pour cette recherche.' : f === 'en_attente' ? 'Aucun paiement à vérifier.' : 'Aucun paiement ici.'} /> : <>
              <div className="table vue-bureau"><table><thead><tr><th>Date</th><th>Élève</th><th className="dr">Montant</th><th>Moyen</th><th>Statut</th><th /></tr></thead><tbody>{l.slice(0, max).map((p: any) => <tr key={p.id}>
                <td className="gr">{dateFr(p.date_paiement)}</td><td><Lien to={`/eleves/${p.eleve_id}`} className="nom-el"><Avatar nom={`${p.nom} ${p.prenom}`} /><span><b>{p.nom} {p.prenom}</b><small className="bloc">{p.classe}</small></span></Lien></td><td className="dr fort">{nb(p.montant)}</td><td>{p.moyen}{p.reference && <small className="bloc">{p.reference}</small>}{p.origine === 'parent' && <small className="bloc par-dec">Déclaré par le parent</small>}</td><td><EtatPaiement s={p.statut} /></td><td><div className="acts-l">{actions(p)}</div></td></tr>)}</tbody></table></div>
              <ul className="vue-tel liste-p">{l.slice(0, max).map((p: any) => <li key={p.id}><div className="lp-h"><Avatar nom={`${p.nom} ${p.prenom}`} /><div><b>{p.nom} {p.prenom}</b><small>{p.classe ? `${p.classe}, ` : ""}{dateFr(p.date_paiement)}, {p.moyen}{p.reference ? `, réf. ${p.reference}` : ''}</small>{p.origine === 'parent' && <small className="par-dec">Déclaré par le parent</small>}</div><div className="fin"><span className="gnf"><b>{nb(p.montant)}</b></span><EtatPaiement s={p.statut} /></div></div>{(p.statut === 'en_attente' ? v : true) && (p.statut === 'en_attente' || p.numero_recu) && <div className="acts-l">{actions(p)}</div>}</li>)}</ul>
              {l.length > max && <div className="plus-l"><button className="btn contour mini" onClick={() => setMax(max + 100)}>Voir la suite ({nb(l.length - max)})</button></div>}
            </>}
          </section>
          <p className="note ctr">Un paiement en attente n'est pas compté dans l'encaissé tant qu'il n'est pas validé.</p>
          {cor && <Corriger p={cor} fermer={() => setCor(null)} annuler={(m: string) => act(cor.id, { statut: 'annule', annule_motif: m })} />}{mot && <Motif titre={mot.t} fermer={() => setMot(null)} valider={mot.b} />}
        </>;
      }}</Etat>
    </>
  );
}

// Paiements saisis sans réseau, encore sur ce téléphone.
function EnAttenteEnvoi({ fini }: any) {
  const [, maj] = useState(0); const [en, setEn] = useState(false);
  useEffect(() => surReseau(() => maj((n) => n + 1)), []);
  const l = lireAttente(); if (!l.length) return null;
  const go = async () => { setEn(true); const n = await envoyerAttente(); setEn(false); maj((x) => x + 1); if (n) fini(); };
  return <section className="carte hl-file"><div className="tete-carte"><h2>Sur ce téléphone, pas encore envoyés</h2><span className="puce p-orange">{nb(l.length)}</span></div>
    <ul className="hist">{l.map((a) => <li key={a.id}><div><b>{gnf(a.montant)}</b><small>{a.eleve}, saisi le {dateFr(new Date(a.cree).toISOString())} à {heure(new Date(a.cree).toISOString())}</small>{a.erreur && <small className="rouge">Refusé : {a.erreur}</small>}</div>{a.erreur && <button className="btn contour mini rouge" onClick={() => { if (confirm('Supprimer ce paiement non envoyé ?')) { retirerAttente(a.id); maj((x) => x + 1); } }}>Supprimer</button>}</li>)}</ul>
    <button className="btn contour mini" disabled={en || !!horsLigne()} onClick={go}>{en ? 'Envoi…' : horsLigne() ? 'En attente du réseau' : 'Envoyer maintenant'}</button></section>;
}

// Valider d'un coup tous les paiements en attente affichés (après vérification). Chacun reçoit son numéro de reçu.
function ToutValider({ l, fini }: any) {
  const [ouv, setO] = useState(false); const [fait, setF] = useState(0); const [en, setEn] = useState(false); const [err, setErr] = useState('');
  const total = l.reduce((s: number, p: any) => s + Number(p.montant), 0);
  const go = async () => { setEn(true); setErr(''); let k = 0; for (const p of l) { try { await db.upd(`paiements?id=eq.${p.id}&statut=eq.en_attente`, { statut: 'valide' }); k++; setF(k); } catch (e: any) { setErr(`${p.prenom} ${p.nom} : ${e.message}`); break; } } setEn(false); await fini(); if (k === l.length) setO(false); };
  return <>
    <div className="tout-val"><div><b>{nb(l.length)} paiements en attente</b><small>{gnf(total)} au total</small></div><button className="btn plein mini" onClick={() => { setF(0); setO(true); }}><PiChecksBold aria-hidden="true" />Tout valider</button></div>
    {ouv && <Modale titre="Valider tous les paiements" fermer={() => !en && setO(false)}>
      <p className="note">Vous allez valider <b>{nb(l.length)} paiements</b> pour <b>{gnf(total)}</b>. Vérifiez d'abord que l'argent est bien arrivé (caisse, Orange Money, banque). Chaque parent pourra recevoir son reçu.</p>
      {en || fait > 0 ? <div className="prog"><div className="barre-p verte"><i style={{ width: `${Math.round((fait / l.length) * 100)}%` }} /></div><b>{nb(fait)} / {nb(l.length)}</b></div> : null}
      <Erreur t={err} />
      <button className="btn plein" disabled={en} onClick={go}>{en ? 'Validation en cours…' : `Oui, valider les ${nb(l.length)}`}</button>
    </Modale>}
  </>;
}

const iconeDep = (l = '') => (/salaire/i.test(l) ? PiUsersThreeDuotone : /fourn/i.test(l) ? PiBooksDuotone : /loyer|bail/i.test(l) ? PiHouseLineDuotone : /[ée]lec|eau|courant/i.test(l) ? PiLightningDuotone : /transp|carbur/i.test(l) ? PiBusDuotone : PiReceiptDuotone);
const typeCaisse = (c: any) => { const t = `${c.type} ${c.nom}`.toLowerCase(); return /orange/.test(t) ? 'orange_money' : /mtn/.test(t) ? 'mtn_money' : /banq|virement/.test(t) ? 'virement' : 'especes'; };
const ST_D: any = { soumise: ['retard', 'À autoriser'], autorisee: ['partiel', 'À payer'], payee: ['a_jour', 'Payée'], rejetee: ['rien', 'Rejetée'], annulee: ['sans', 'Annulée'] };
const som = (l: any[]) => l.reduce((t, x) => t + Number(x.montant), 0);
const Mini = ({ i, ton, t, children }: any) => <div className="carte mini-c"><Tuile i={i} ton={ton} t={44} /><div><span>{t}</span>{children}</div></div>;

export function Depenses() {
  const { annee, eid, can } = useApp(); const [aj, setAj] = useState(false); const [mv, setMv] = useState(false); const [f, setF] = useState('traiter'); const [rej, setRej] = useState<any>(null); const [max, setMax] = useState(100); const [pay, setPay] = useState<any>(null); const e = useEnvoi();
  const q = useQ(async () => {
    const [l, cat, cai] = await Promise.all([db.tout(`depenses?annee_scolaire_id=eq.${annee.id}&select=*,categories_depense(libelle)&order=date_depense.desc,cree_le.desc,id`), db.get(`categories_depense?etablissement_id=eq.${eid}&order=libelle`), db.get(`v_tresorerie_caisses?etablissement_id=eq.${eid}&order=nom`)]);
    return { l, cat, cai };
  }, [annee.id]);
  const maj = async (id: string, b: any) => { await db.upd(`depenses?id=eq.${id}`, b); await q.reload(); };
  return (
    <>
      <Titre t="Dépenses">{can('directeur', 'comptable') && <button className="btn contour mini" aria-label="Mouvement de caisse" onClick={() => setMv(true)}><PiArrowsLeftRightBold /><span className="bureau-seul-t">Mouvement de caisse</span></button>}<button className="btn plein mini" onClick={() => setAj(true)}><PiPlusBold />Ajouter</button></Titre>
      <Erreur t={e.erreur} />
      <Etat q={q}>{(d) => {
        const payees = d.l.filter((x: any) => x.statut === 'payee'); const att = d.l.filter((x: any) => x.statut === 'soumise' || x.statut === 'autorisee');
        const solde = d.cai.reduce((t: number, c: any) => t + Number(c.solde), 0);
        const l = f === 'traiter' ? att : f === 'payee' ? payees : d.l;
        const statut = (x: any) => <Pastille k={ST_D[x.statut][0]} t={ST_D[x.statut][1]} />;
        const actions = (x: any) => <>
          {x.statut === 'soumise' && can('directeur') && <><button className="btn plein mini" onClick={() => e.envoyer(() => maj(x.id, { statut: 'autorisee' }))}><PiCheckBold />Autoriser</button><button className="btn contour mini rouge" onClick={() => setRej(x)}>Rejeter</button></>}
          {x.statut === 'autorisee' && can('directeur', 'comptable', 'caissier') && <button className="btn plein mini" onClick={() => setPay(x)}><PiHandCoinsDuotone />Payer</button>}
        </>;
        const agir = (x: any) => (x.statut === 'soumise' && can('directeur')) || (x.statut === 'autorisee' && can('directeur', 'comptable', 'caissier'));
        return <>
          <div className="minis"><Mini i={PiShoppingCartDuotone} ton="rouge" t="Dépenses payées"><Gnf n={som(payees)} /></Mini><Mini i={PiHourglassMediumDuotone} ton="orange" t={`À traiter (${nb(att.length)})`}><Gnf n={som(att)} /></Mini><Mini i={PiPiggyBankDuotone} ton="vert" t="Trésorerie disponible"><Gnf n={solde} /></Mini></div>
          {d.cai.length > 0 && <div className="minis caisses-m">{d.cai.map((c: any) => <div className="carte mini-c" key={c.caisse_id}><TuileMoyen type={typeCaisse(c)} /><div><span>{c.nom}</span><Gnf n={c.solde} /></div></div>)}</div>}
          <div className="segment" role="tablist">{[['traiter', 'À traiter', att.length], ['payee', 'Payées', payees.length], ['toutes', 'Toutes', d.l.length]].map(([k, t, n]: any) => <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{t}<em>{nb(n)}</em></button>)}</div>
          <section className="carte c-table">
            {l.length === 0 ? <Vide t={f === 'traiter' ? 'Aucune dépense à traiter.' : 'Aucune dépense ici.'} /> : <>
              <div className="table vue-bureau"><table><thead><tr><th>Date</th><th>Dépense</th><th>Bénéficiaire</th><th className="dr">Montant</th><th>Statut</th><th /></tr></thead><tbody>{l.slice(0, max).map((x: any) => <tr key={x.id}>
                <td className="gr">{dateFr(x.date_depense)}</td><td><div className="nom-el"><Tuile i={iconeDep(x.categories_depense?.libelle)} ton="bleu" t={40} /><span><b>{x.libelle}</b><small className="bloc">{x.categories_depense?.libelle}</small></span></div></td><td>{x.beneficiaire || <span className="gr">Non renseigné</span>}</td><td className="dr fort">{nb(x.montant)}</td><td>{statut(x)}</td><td><div className="acts-l">{actions(x)}</div></td></tr>)}</tbody></table></div>
              <ul className="vue-tel liste-p">{l.slice(0, max).map((x: any) => <li key={x.id}><div className="lp-h"><Tuile i={iconeDep(x.categories_depense?.libelle)} ton="bleu" t={40} /><div><b>{x.libelle}</b><small>{dateFr(x.date_depense)}, {x.categories_depense?.libelle}</small></div><div className="fin"><span className="gnf"><b>{nb(x.montant)}</b></span>{statut(x)}</div></div>{agir(x) && <div className="acts-l">{actions(x)}</div>}</li>)}</ul>
              {l.length > max && <div className="plus-l"><button className="btn contour mini" onClick={() => setMax(max + 100)}>Voir la suite ({nb(l.length - max)})</button></div>}
            </>}
          </section>
          {aj && <FormDepense d={d} fermer={() => setAj(false)} fini={() => { setAj(false); q.reload(); }} />}
          {mv && <FormMouvement d={d} fermer={() => setMv(false)} fini={() => { setMv(false); q.reload(); }} />}
          {rej && <Motif titre="Rejeter cette dépense" fermer={() => setRej(null)} valider={(m: string) => maj(rej.id, { statut: 'rejetee', motif_statut: m })} />}
          {pay && <PayerDepense x={pay} cai={d.cai} fermer={() => setPay(null)} valider={(c: string) => maj(pay.id, { statut: 'payee', caisse_id: c })} />}
        </>;
      }}</Etat>
    </>
  );
}

function PayerDepense({ x, cai, fermer, valider }: any) {
  const [c, setC] = useState(cai[0]?.caisse_id); const e = useEnvoi(); const choisie = cai.find((y: any) => y.caisse_id === c);
  return <Modale titre="Payer cette dépense" fermer={fermer}><form onSubmit={(v) => { v.preventDefault(); if (!c) return e.setE('Choisissez une caisse'); e.envoyer(async () => { await valider(c); fermer(); }); }}>
    <div className="rappel-d"><span>{x.libelle}</span><Gnf n={x.montant} /></div>
    <div className="champ"><span>Payer depuis</span><div className="choix-c">{cai.map((y: any) => <button type="button" key={y.caisse_id} aria-pressed={c === y.caisse_id} className={c === y.caisse_id ? 'on' : ''} onClick={() => setC(y.caisse_id)}><TuileMoyen type={typeCaisse(y)} /><span>{y.nom}</span><b>{nb(y.solde)}</b></button>)}</div></div>
    {choisie && Number(choisie.solde) < Number(x.montant) && <div className="alerte err">Le solde de cette caisse est inférieur au montant de la dépense.</div>}
    <Erreur t={e.erreur} /><button className="btn plein" disabled={e.occupe}><PiCheckBold />{e.occupe ? 'Enregistrement…' : 'Confirmer le paiement'}</button></form></Modale>;
}

function FormDepense({ d, fermer, fini }: any) {
  const { annee, eid } = useApp(); const [f, setF] = useState<any>({ libelle: '', beneficiaire: '', montant: 0, categorie_id: d.cat[0]?.id, date_depense: auj() }); const e = useEnvoi();
  return <Modale titre="Ajouter une dépense" fermer={fermer}><form onSubmit={(x) => { x.preventDefault(); if (!f.montant) return e.setE('Indiquez le montant'); e.envoyer(async () => { const cat = d.cat.find((c: any) => c.id === f.categorie_id); await db.ins('depenses', { ...f, etablissement_id: eid, annee_scolaire_id: annee.id, est_salaire: cat?.libelle === 'Salaires' }); fini(); }); }}>
    <Champ label="Libellé *"><input value={f.libelle} onChange={(x) => setF({ ...f, libelle: x.target.value })} required /></Champ>
    <div className="deux"><Champ label="Catégorie"><select value={f.categorie_id} onChange={(x) => setF({ ...f, categorie_id: x.target.value })}>{d.cat.map((c: any) => <option key={c.id} value={c.id}>{c.libelle}</option>)}</select></Champ><Champ label="Date"><input type="date" value={f.date_depense} onChange={(x) => setF({ ...f, date_depense: x.target.value })} required /></Champ></div>
    <Champ label="Montant *"><Montant value={f.montant} onChange={(v: number) => setF({ ...f, montant: v })} /></Champ>
    <Champ label="Bénéficiaire"><input value={f.beneficiaire} onChange={(x) => setF({ ...f, beneficiaire: x.target.value })} /></Champ>
    <Erreur t={e.erreur} /><button className="btn plein" disabled={e.occupe}>Enregistrer</button></form></Modale>;
}

function FormMouvement({ d, fermer, fini }: any) {
  const { eid } = useApp(); const [f, setF] = useState<any>({ caisse_id: d.cai[0]?.caisse_id, sens: 'entree', montant: 0, libelle: '', date_mouvement: auj() }); const e = useEnvoi();
  return <Modale titre="Entrée ou sortie de caisse" fermer={fermer}><form onSubmit={(x) => { x.preventDefault(); if (!f.montant) return e.setE('Indiquez le montant'); e.envoyer(async () => { await db.ins('mouvements_tresorerie', { ...f, etablissement_id: eid, origine: 'manuel' }); fini(); }); }}>
    <div className="deux"><Champ label="Caisse"><select value={f.caisse_id} onChange={(x) => setF({ ...f, caisse_id: x.target.value })}>{d.cai.map((c: any) => <option key={c.caisse_id} value={c.caisse_id}>{c.nom}</option>)}</select></Champ><Champ label="Sens"><select value={f.sens} onChange={(x) => setF({ ...f, sens: x.target.value })}><option value="entree">Entrée</option><option value="sortie">Sortie</option></select></Champ></div>
    <Champ label="Montant *"><Montant value={f.montant} onChange={(v: number) => setF({ ...f, montant: v })} /></Champ>
    <Champ label="Libellé *"><input value={f.libelle} onChange={(x) => setF({ ...f, libelle: x.target.value })} required /></Champ>
    <Erreur t={e.erreur} /><button className="btn plein" disabled={e.occupe}>Enregistrer</button></form></Modale>;
}

const Taux = ({ v }: { v: number }) => { const t = Math.round(v); return <span className="taux-b"><u><i className={t >= 80 ? 'vert' : t >= 60 ? 'orange' : 'rouge'} style={{ width: `${Math.min(t, 100)}%` }} /></u><b>{t} %</b></span>; };

export function Rapports() {
  const { annee } = useApp(); const [o, setO] = useState('recettes'); const [mois, setM] = useState(''); const [txt, setT] = useState('');
  const q = useQ(async () => {
    const [p, s, c, dep] = await Promise.all([db.tout(`v_paiements_detail?annee_scolaire_id=eq.${annee.id}&statut=eq.valide&order=date_paiement,id`), db.tout(`v_situation_eleves?annee_scolaire_id=eq.${annee.id}&order=nom,prenom,inscription_id`), db.get(`v_stats_classes?annee_scolaire_id=eq.${annee.id}&order=ordre,nom`), db.tout(`depenses?annee_scolaire_id=eq.${annee.id}&statut=eq.payee&select=*,categories_depense(libelle)&order=date_depense,id`)]);
    return { p, s, c, dep };
  }, [annee.id]);
  const ONGLETS = [['recettes', 'Recettes'], ['eleves', 'Élèves'], ['classes', 'Classes'], ['depenses', 'Dépenses']];
  const nom = `scolaris-${o}-${annee.libelle}${mois ? '-' + mois : ''}`;
  return (
    <>
      <Titre t="Rapports" />
      <Etat q={q}>{(d) => {
        const dansMois = (x: string) => !mois || String(x).startsWith(mois);
        const p = d.p.filter((x: any) => dansMois(x.date_paiement)); const dep = d.dep.filter((x: any) => dansMois(x.date_depense));
        const groupe = (l: any[], cle: (x: any) => string) => Object.entries(l.reduce((a: any, x: any) => { const k = cle(x); a[k] = (a[k] || 0) + Number(x.montant); return a; }, {})).map(([label, valeur]: any) => ({ label, valeur }));
        const moyens = groupe(p, (x) => x.moyen); const cats = groupe(dep, (x) => x.categories_depense?.libelle || 'Autres');
        const base = o === 'classes' ? d.c : d.s; const cumul = (k: string) => base.reduce((t: number, x: any) => t + Number(x[k]), 0);
        const t = txt.trim().toLowerCase(); const eleves = t ? d.s.filter((x: any) => `${x.matricule} ${x.nom} ${x.prenom} ${x.classe}`.toLowerCase().includes(t)) : d.s;
        const excel = () => {
          if (o === 'recettes') telechargerExcel(nom, [['Date', 'Reçu', 'Élève', 'Classe', 'Moyen', `Montant ${dv()}`], ...p.map((x: any) => [x.date_paiement, x.numero_recu, `${x.nom} ${x.prenom}`, x.classe || '', x.moyen, x.montant])]);
          if (o === 'eleves') telechargerExcel(nom, [['Matricule', 'Élève', 'Classe', 'Frais', 'Payé', 'Reste', 'Impayé échu', 'Avance'], ...d.s.map((x: any) => [x.matricule || '', `${x.nom} ${x.prenom}`, x.classe, x.facture_net, x.regle, x.reste, x.impaye_echu, x.avance])]);
          if (o === 'classes') telechargerExcel(nom, [['Classe', 'Effectif', 'Frais', 'Payé', 'Reste', 'Impayé échu', 'Taux %'], ...d.c.map((x: any) => [x.nom, x.effectif, x.facture_net, x.regle, x.reste, x.impaye_echu, Number(x.taux_recouvrement)])]);
          if (o === 'depenses') telechargerExcel(nom, [['Date', 'Libellé', 'Catégorie', 'Bénéficiaire', `Montant ${dv()}`], ...dep.map((x: any) => [x.date_depense, x.libelle, x.categories_depense?.libelle || '', x.beneficiaire || '', x.montant])]);
        };
        return <>
          <div className="segment noprint" role="tablist">{ONGLETS.map(([k, l]) => <button key={k} role="tab" aria-selected={o === k} className={o === k ? 'on' : ''} onClick={() => setO(k)}>{l}</button>)}</div>
          <div className="barre-outils noprint">
            {(o === 'recettes' || o === 'depenses') && <select value={mois} onChange={(x) => setM(x.target.value)} aria-label="Mois"><option value="">Toute l'année</option>{moisAnnee(annee).map((m) => <option key={m.cle} value={m.cle}>{m.label} {m.cle.slice(0, 4)}</option>)}</select>}
            {o === 'eleves' && <div className="recherche"><PiMagnifyingGlassBold aria-hidden="true" /><input value={txt} onChange={(x) => setT(x.target.value)} placeholder="Rechercher un élève ou une classe" aria-label="Rechercher" /></div>}
            <div className="exports"><button className="btn contour mini" onClick={() => print()}><PiFilePdfDuotone />PDF</button><button className="btn contour mini" onClick={excel}><PiFileXlsDuotone />Excel</button></div>
          </div>
          <h2 className="seul-print">Rapport {ONGLETS.find(([k]) => k === o)?.[1]}, {annee.libelle}</h2>
          {o === 'recettes' && <>
            <div className="minis"><Mini i={PiCoinsDuotone} ton="vert" t="Total encaissé"><Gnf n={som(p)} /></Mini><Mini i={PiReceiptDuotone} ton="bleu" t="Paiements validés"><span className="gnf"><b>{nb(p.length)}</b></span></Mini></div>
            <div className="rang"><section className="carte c-large"><h2>Recettes par mois</h2><Barres data={parMois(annee, mois ? p : d.p, 'date_paiement')} /></section><section className="carte c-etat"><h2>Par moyen de paiement</h2>{moyens.length ? <Anneau data={moyens} /> : <Vide t="Aucune recette." />}</section></div>
          </>}
          {o === 'depenses' && <>
            <div className="minis"><Mini i={PiShoppingCartDuotone} ton="rouge" t="Total payé"><Gnf n={som(dep)} /></Mini><Mini i={PiReceiptDuotone} ton="bleu" t="Dépenses payées"><span className="gnf"><b>{nb(dep.length)}</b></span></Mini></div>
            <div className="rang"><section className="carte c-large"><h2>Dépenses par mois</h2><Barres data={parMois(annee, mois ? dep : d.dep, 'date_depense')} /></section><section className="carte c-etat"><h2>Par catégorie</h2>{cats.length ? <Anneau data={cats} /> : <Vide t="Aucune dépense." />}</section></div>
          </>}
          {(o === 'eleves' || o === 'classes') && <div className="minis"><Mini i={PiStudentDuotone} ton="bleu" t="Frais dus"><Gnf n={cumul('facture_net')} /></Mini><Mini i={PiCoinsDuotone} ton="vert" t="Payé"><Gnf n={cumul('regle')} /></Mini><Mini i={PiWarningDuotone} ton="orange" t="Reste à payer"><Gnf n={cumul('reste')} /></Mini></div>}
          {o === 'eleves' && <section className="carte c-table">{eleves.length === 0 ? <Vide t="Aucun élève trouvé." /> : <>
            <div className="table vue-bureau"><table><thead><tr><th>Élève</th><th>Classe</th><th className="dr">Frais</th><th className="dr">Payé</th><th className="dr">Reste</th><th className="dr">Avance</th></tr></thead><tbody>{eleves.slice(0, 100).map((x: any) => <tr key={x.inscription_id}><td><div className="nom-el"><Avatar nom={`${x.nom} ${x.prenom}`} /><span><b>{x.nom} {x.prenom}</b><small className="bloc">{x.matricule}</small></span></div></td><td><span className="puce">{x.classe}</span></td><td className="dr">{nb(x.facture_net)}</td><td className="dr vert">{nb(x.regle)}</td><td className={x.en_retard ? 'dr fort rouge' : 'dr fort'}>{nb(x.reste)}</td><td className="dr">{nb(x.avance)}</td></tr>)}</tbody></table></div>
            <ul className="vue-tel liste-p">{eleves.slice(0, 100).map((x: any) => <li key={x.inscription_id}><div className="lp-h"><Avatar nom={`${x.nom} ${x.prenom}`} /><div><b>{x.nom} {x.prenom}</b><small>{x.classe}, payé {nb(x.regle)}</small></div><div className="fin"><span className={x.en_retard ? 'gnf rouge' : 'gnf'}><b>{nb(x.reste)}</b></span><small>reste</small></div></div></li>)}</ul>
            {eleves.length > 100 && <p className="note ctr">100 premiers sur {nb(eleves.length)}. L'export Excel contient toute la liste.</p>}
          </>}</section>}
          {o === 'classes' && <section className="carte c-table">{d.c.length === 0 ? <Vide t="Aucune classe." /> : <>
            <div className="table vue-bureau"><table><thead><tr><th>Classe</th><th className="dr">Effectif</th><th className="dr">Frais</th><th className="dr">Payé</th><th className="dr">Reste</th><th>Recouvrement</th></tr></thead><tbody>{d.c.map((x: any) => <tr key={x.classe_id}><td className="fort">{x.nom}</td><td className="dr">{nb(x.effectif)}</td><td className="dr">{nb(x.facture_net)}</td><td className="dr vert">{nb(x.regle)}</td><td className="dr fort">{nb(x.reste)}</td><td><Taux v={x.taux_recouvrement} /></td></tr>)}</tbody></table></div>
            <ul className="vue-tel liste-p">{d.c.map((x: any) => <li key={x.classe_id}><div className="lp-h"><span className="puce">{x.nom}</span><div><b>Reste {nb(x.reste)}</b><small>{nb(x.effectif)} élèves</small></div><Taux v={x.taux_recouvrement} /></div></li>)}</ul>
          </>}</section>}
        </>;
      }}</Etat>
    </>
  );
}
