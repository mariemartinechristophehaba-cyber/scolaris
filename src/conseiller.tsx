import { useState } from 'react';
import { HiOutlineSparkles, HiSparkles, HiPaperAirplane, HiOutlineChatBubbleLeftRight, HiOutlineShieldCheck, HiArrowRight } from 'react-icons/hi2';
import { db } from './api';
import { gnf, nb } from './lib';
import { Etat, Lien, Titre, useApp, useQ } from './ui';
import { prenomUtil } from './espaces';

// Conseiller IA : MAQUETTE. Les réponses sont calculées ici à partir des chiffres de l'école (aucune IA branchée pour l'instant).
// Les données envoyées au futur service d'IA ne seront que celles de l'école connectée.
const G = ({ n }: { n: any }) => <span className="cs-nw">{gnf(n)}</span>;
const QUESTIONS = ['Quelle classe paie le moins bien ?', 'Combien les parents me doivent-ils ?', 'Qui dois-je relancer cette semaine ?', 'Comment encaisser plus vite ?'];

export function Conseiller() {
  const { annee } = useApp();
  const [q, setQ] = useState(QUESTIONS[0]); const [txt, setTxt] = useState('');
  const r = useQ(async () => db.tout(`v_situation_eleves?annee_scolaire_id=eq.${annee.id}&order=inscription_id`), [annee.id]);
  const prenom = prenomUtil();
  return <>
    <Titre t="Conseiller IA" />
    <Etat q={r}>{(sit: any[]) => {
      const parCl: any = {};
      for (const s of sit) { const c = parCl[s.classe] ||= { cl: s.classe, du: 0, regle: 0, retard: 0, echu: 0 }; c.du += Number(s.facture_net); c.regle += Number(s.regle); if (s.en_retard) { c.retard++; c.echu += Number(s.impaye_echu); } }
      const cls = Object.values(parCl).map((c: any) => ({ ...c, taux: c.du ? Math.round((c.regle / c.du) * 100) : 0 })).sort((a: any, b: any) => a.taux - b.taux);
      const reste = sit.reduce((a, s) => a + Number(s.reste), 0); const echu = sit.reduce((a, s) => a + Number(s.impaye_echu), 0);
      const retards = sit.filter((s) => s.en_retard).sort((a, b) => b.impaye_echu - a.impaye_echu);
      const pire = cls[0] as any;
      const reponse = q === QUESTIONS[0] ? <>
        <p>La classe qui paie le moins bien est <b>{pire.cl}</b> : seulement <b>{pire.taux} %</b> des frais sont encaissés, et {nb(pire.retard)} élèves sont en retard.</p>
        <ul className="cs-barres">{cls.slice(0, 4).map((c: any) => <li key={c.cl}><span>{c.cl}</span><i><u style={{ width: `${c.taux}%` }} className={c.taux < 60 ? 'bas' : c.taux < 75 ? 'moyen' : ''} /></i><b>{c.taux} %</b></li>)}</ul>
        <p>Je vous conseille de relancer d'abord les parents de {pire.cl} : ils doivent <G n={pire.echu} /> d'impayés échus.</p>
      </> : q === QUESTIONS[1] ? <>
        <p>Les parents doivent encore <b><G n={reste} /></b> pour l'année, dont <b><G n={echu} /></b> déjà en retard.</p>
        <p>{nb(retards.length)} élèves sont concernés. Les 5 plus gros retards représentent <G n={retards.slice(0, 5).reduce((a, s) => a + Number(s.impaye_echu), 0)} />.</p>
      </> : q === QUESTIONS[2] ? <>
        <p>Commencez par ces 3 familles, qui ont le plus gros retard :</p>
        <ul className="cs-liste">{retards.slice(0, 3).map((s) => <li key={s.inscription_id}><span>{s.prenom} {s.nom} <small>{s.classe}</small></span><b><G n={s.impaye_echu} /></b></li>)}</ul>
      </> : <>
        <p>Trois actions qui marchent bien dans les écoles :</p>
        <ul className="cs-puces"><li>Envoyez le rappel le 1er et le 15 du mois, pas plus.</li><li>Proposez Orange Money et MTN : le parent paie sans se déplacer.</li><li>Envoyez le reçu sur WhatsApp à chaque paiement : les parents ont confiance.</li></ul>
      </>;
      return <div className="cs">
        <section className="cs-tete">
          <span className="cs-av"><HiSparkles aria-hidden="true" /></span>
          <div><h2>Bonjour{prenom ? ` ${prenom}` : ''}, posez-moi votre question</h2><p>Je réponds avec les chiffres de votre école, en quelques secondes.</p></div>
        </section>
        <div className="cs-sugg">{QUESTIONS.map((x) => <button key={x} type="button" className={x === q ? 'on' : ''} onClick={() => setQ(x)}><HiOutlineChatBubbleLeftRight aria-hidden="true" />{x}</button>)}</div>
        <div className="cs-fil">
          <div className="cs-moi">{q}</div>
          <div className="cs-ia"><span className="cs-av petit"><HiOutlineSparkles aria-hidden="true" /></span><div className="cs-bulle">{reponse}
            <div className="cs-acts"><Lien to="/relances" className="btn plein mini">Relancer les parents</Lien><Lien to="/eleves" className="btn contour mini">Voir les élèves<HiArrowRight aria-hidden="true" /></Lien></div></div></div>
        </div>
        <form className="cs-saisie" onSubmit={(e) => { e.preventDefault(); setTxt(''); }}>
          <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Écrivez votre question…" aria-label="Votre question" />
          <button type="submit" aria-label="Envoyer"><HiPaperAirplane aria-hidden="true" /></button>
        </form>
        <p className="cs-note"><HiOutlineShieldCheck aria-hidden="true" />Le conseiller ne voit que les données de votre école. Vérifiez les chiffres importants.</p>
      </div>;
    }}</Etat>
  </>;
}

// Raccourci sur le tableau de bord.
export function CarteConseiller() {
  return <Lien to="/conseiller" className="cs-carte">
    <span className="cs-av"><HiSparkles aria-hidden="true" /></span>
    <div><b>Conseiller IA <em>Nouveau</em></b><small>Posez une question sur vos paiements : il répond avec les chiffres de votre école.</small></div>
    <HiArrowRight aria-hidden="true" />
  </Lien>;
}
