import { useEffect, useRef, useState } from 'react';
import { HiOutlineSparkles, HiSparkles, HiPaperAirplane, HiOutlineChatBubbleLeftRight, HiOutlineShieldCheck, HiArrowRight } from 'react-icons/hi2';
import { conseillerApi, db } from './api';
import { gnf, nb } from './lib';
import { useQ } from './ui';
import { Lien, Titre, useApp } from './ui';
import { prenomUtil } from './espaces';

// Conseiller IA : la question part à la fonction conseiller (supabase/functions/conseiller), qui lit les chiffres
// de l'école de l'utilisateur et interroge Google Gemini. Aucune autre école n'est jamais envoyée.
const QUESTIONS = ['Fais le bilan de mon école', 'Comment encaisser plus l’an prochain ?', 'Qui dois-je relancer cette semaine ?', 'Quelle classe paie le moins bien ?'];

// Les boutons d'action ne s'affichent que pour une question sur l'école, pas pour une question générale.
const SUJET_ECOLE = /él[eè]ve|paie|paye|retard|relanc|frais|école|ecole|classe|encaiss|parent|bilan|impay|tranche|inscri|scolarit|argent|dépense|depense/i;

export function Conseiller() {
  const { annee } = useApp();
  const [msgs, setMsgs] = useState<{ role: 'user' | 'model'; texte: string; eleves?: number; reste?: number; q?: string }[]>([]);
  const [txt, setTxt] = useState(''); const [occ, setOcc] = useState(false); const [err, setErr] = useState('');
  const prenom = prenomUtil();
  const fin = useRef<HTMLDivElement>(null);
  // Question venue de la barre magique (?q=…) : posée tout de suite.
  useEffect(() => { const q = new URLSearchParams(location.search).get('q'); if (q && annee) { history.replaceState(null, '', '/conseiller'); demander(q); } }, []);
  useEffect(() => { fin.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs.length, occ]);
  const demander = async (question: string) => {
    const q = question.trim(); if (!q || occ) return;
    setErr(''); setTxt(''); const avant = msgs; setMsgs([...avant, { role: 'user', texte: q }]); setOcc(true);
    try { const r: any = await conseillerApi({ annee_id: annee.id, question: q, historique: avant.map(({ role, texte }) => ({ role, texte })) }); setMsgs((l) => [...l, { role: 'model', texte: r?.reponse || "Je n'ai pas de réponse à cette question.", eleves: r?.eleves, reste: r?.reste, q }]); }
    catch (e: any) { const t = String(e?.message || ''); setErr(/activé|404/.test(t) ? "Scola arrive très bientôt : il sera activé dans les prochains jours." : !t || /Erreur 5/.test(t) ? "Scola n'a pas pu répondre. Réessayez dans un instant." : t); setMsgs(avant); setTxt(q); }
    finally { setOcc(false); }
  };
  return <>
    <Titre t="Scola" />
    <div className="cs">
      {!msgs.length && !occ && <section className="cs-tete">
        <span className="cs-av"><HiSparkles aria-hidden="true" /></span>
        <div><h2>Bonjour{prenom ? ` ${prenom}` : ''}, je suis Scola</h2><p>Votre conseiller IA. Posez-moi une question, je réponds avec les chiffres de votre école.</p></div>
      </section>}
      {!msgs.length && !occ && <Bilan demander={demander} />}
      {!msgs.length && !occ && <div className="cs-sugg">{QUESTIONS.map((x) => <button key={x} type="button" disabled={occ} onClick={() => demander(x)}><HiOutlineChatBubbleLeftRight aria-hidden="true" />{x}</button>)}</div>}
      {(msgs.length > 0 || occ) && <div className="cs-fil" aria-live="polite">
        {msgs.map((m, i) => m.role === 'user' ? <div key={i} className="cs-moi">{m.texte}</div>
          : <div key={i} className="cs-ia"><span className="cs-av petit"><HiOutlineSparkles aria-hidden="true" /></span><div className="cs-bulle">{m.texte.split(/\n+/).map((l, j) => /^\s*[-*•]\s+/.test(l) ? <p key={j} className="cs-li">{l.replace(/^\s*[-*•]\s+/, '').replace(/\*\*/g, '')}</p> : <p key={j}>{l.replace(/\*\*/g, '')}</p>)}
            {i === msgs.length - 1 && SUJET_ECOLE.test(m.q || '') && <div className="cs-acts">{m.eleves === 0
              ? <Lien to="/eleves" className="btn plein mini">Ajouter des élèves<HiArrowRight aria-hidden="true" /></Lien>
              : <>{(m.reste ?? 0) > 0 && <Lien to="/relances" className="btn plein mini">Relancer les parents</Lien>}<Lien to="/eleves" className="btn contour mini">Voir les élèves<HiArrowRight aria-hidden="true" /></Lien></>}</div>}</div></div>)}
        {occ && <div className="cs-ia"><span className="cs-av petit"><HiOutlineSparkles aria-hidden="true" /></span><div className="cs-bulle cs-attente"><i /><i /><i /><span>Scola regarde vos chiffres…</span></div></div>}
      </div>}
      {err && <div className="alerte err" role="alert">{err}</div>}
      <div ref={fin} />
      {/* Zone d'écriture collée en bas de l'écran, comme une messagerie. */}
      <div className="cs-bas">
        <form className="cs-saisie" onSubmit={(e) => { e.preventDefault(); demander(txt); }}>
          <input value={txt} onChange={(e) => setTxt(e.target.value)} maxLength={1500} placeholder="Écrivez à Scola…" aria-label="Votre question" enterKeyHint="send" />
          <button type="submit" disabled={occ || !txt.trim()} aria-label="Envoyer"><HiPaperAirplane aria-hidden="true" /></button>
        </form>
        <p className="cs-note"><HiOutlineShieldCheck aria-hidden="true" />Scola ne voit que votre école. Vérifiez les chiffres importants.</p>
      </div>
    </div>
  </>;
}

// Raccourci sur le tableau de bord.
export function CarteConseiller() {
  return <Lien to="/conseiller" className="cs-carte">
    <span className="cs-av"><HiSparkles aria-hidden="true" /></span>
    <div><b>Scola, votre conseiller IA <em>Nouveau</em></b><small>Posez une question sur vos paiements : Scola répond avec les chiffres de votre école.</small></div>
    <HiArrowRight aria-hidden="true" />
  </Lien>;
}

// Le bilan de Scola : ce que l'école gagnerait avec chaque effort, calculé avec ses vrais chiffres (aucun chiffre inventé par l'IA).
function Bilan({ demander }: { demander: (q: string) => void }) {
  const { annee } = useApp();
  const q = useQ(() => db.tout(`v_situation_eleves?annee_scolaire_id=eq.${annee.id}&select=classe,facture_net,regle,reste,impaye_echu,situation,en_retard&order=inscription_id`), [annee.id]);
  const l: any[] = q.data || [];
  const du = l.reduce((a, x) => a + Number(x.facture_net || 0), 0); if (!l.length || !du) return null;
  const regle = l.reduce((a, x) => a + Number(x.regle || 0), 0); const taux = Math.round((regle / du) * 100);
  const retard = l.filter((x) => x.en_retard); const echu = retard.reduce((a, x) => a + Number(x.impaye_echu || 0), 0);
  const rien = l.filter((x) => x.situation === 'rien_paye' && Number(x.facture_net) > 0); const rienM = rien.reduce((a, x) => a + Number(x.reste || 0), 0);
  const cl = new Map<string, [number, number]>(); for (const x of l) { const g = cl.get(x.classe) || [0, 0]; g[0] += Number(x.facture_net || 0); g[1] += Number(x.regle || 0); cl.set(x.classe, g); }
  const taux90 = Math.max(Math.round(du * 0.9 - regle), 0);
  const lev = [
    echu > 0 && { t: `Faire payer les ${nb(retard.length)} élèves en retard`, s: 'Les tranches déjà dues, avec une relance WhatsApp par classe', g: echu },
    rienM > 0 && { t: `Récupérer les ${nb(rien.length)} élèves qui n’ont rien payé`, s: 'Un appel aux parents, puis un échéancier en 2 ou 3 fois', g: rienM },
    taux < 90 && { t: `Passer de ${taux}\u00a0% à 90\u00a0% des frais encaissés`, s: 'L’objectif des écoles bien suivies : un paiement par mois et par élève', g: taux90 },
  ].filter(Boolean) as any[];
  return <section className="cs-bilan">
    <div className="cb-tete"><div><span className="cb-sur">Le bilan de Scola</span><h3>Votre école encaisse <b>{taux} %</b> de ses frais</h3><p><span className="nw">{gnf(regle)}</span> sur <span className="nw">{gnf(du)}</span> attendus cette année.</p></div><div className="cb-jauge" style={{ ['--p' as any]: `${Math.min(taux, 100)}%` }}><b>{taux} %</b></div></div>
    {lev.length > 0 && <><small className="cb-g">Ce que chaque effort peut rapporter</small><ul className="cb-l">{lev.map((x) => <li key={x.t}><div><b>{x.t}</b><small>{x.s}</small></div><em>+ {gnf(x.g)}</em></li>)}</ul></>}
    <button type="button" className="btn plein cb-bt" onClick={() => demander('Fais le bilan de mon école et donne-moi un plan pour encaisser plus')}><HiSparkles aria-hidden="true" />Demander le plan à Scola</button>
    <p className="cb-note">Calculé avec les chiffres de votre école. Ce sont des possibilités, pas des promesses.</p>
  </section>;
}
