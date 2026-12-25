import { useEffect, useRef, useState } from 'react';
import { HiOutlineSparkles, HiSparkles, HiPaperAirplane, HiOutlineChatBubbleLeftRight, HiOutlineShieldCheck, HiArrowRight } from 'react-icons/hi2';
import { conseillerApi } from './api';
import { Lien, Titre, useApp } from './ui';
import { prenomUtil } from './espaces';

// Conseiller IA : la question part à la fonction conseiller (supabase/functions/conseiller), qui lit les chiffres
// de l'école de l'utilisateur et interroge Google Gemini. Aucune autre école n'est jamais envoyée.
const QUESTIONS = ['Quelle classe paie le moins bien ?', 'Combien les parents me doivent-ils ?', 'Qui dois-je relancer cette semaine ?', 'Comment encaisser plus vite ?'];

export function Conseiller() {
  const { annee } = useApp();
  const [msgs, setMsgs] = useState<{ role: 'user' | 'model'; texte: string; eleves?: number; reste?: number }[]>([]);
  const [txt, setTxt] = useState(''); const [occ, setOcc] = useState(false); const [err, setErr] = useState('');
  const prenom = prenomUtil();
  const fin = useRef<HTMLDivElement>(null);
  useEffect(() => { fin.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs.length, occ]);
  const demander = async (question: string) => {
    const q = question.trim(); if (!q || occ) return;
    setErr(''); setTxt(''); const avant = msgs; setMsgs([...avant, { role: 'user', texte: q }]); setOcc(true);
    try { const r: any = await conseillerApi({ annee_id: annee.id, question: q, historique: avant.map(({ role, texte }) => ({ role, texte })) }); setMsgs((l) => [...l, { role: 'model', texte: r?.reponse || "Je n'ai pas de réponse à cette question.", eleves: r?.eleves, reste: r?.reste }]); }
    catch (e: any) { const t = String(e?.message || ''); setErr(/activé|404|Erreur 5/.test(t) || !t ? "Scola arrive très bientôt : il sera activé dans les prochains jours." : t); setMsgs(avant); setTxt(q); }
    finally { setOcc(false); }
  };
  return <>
    <Titre t="Scola" />
    <div className="cs">
      <section className="cs-tete">
        <span className="cs-av"><HiSparkles aria-hidden="true" /></span>
        <div><h2>Bonjour{prenom ? ` ${prenom}` : ''}, je suis Scola</h2><p>Votre conseiller IA. Posez-moi une question, je réponds avec les chiffres de votre école.</p></div>
      </section>
      {!msgs.length && <div className="cs-sugg">{QUESTIONS.map((x) => <button key={x} type="button" disabled={occ} onClick={() => demander(x)}><HiOutlineChatBubbleLeftRight aria-hidden="true" />{x}</button>)}</div>}
      {(msgs.length > 0 || occ) && <div className="cs-fil" aria-live="polite">
        {msgs.map((m, i) => m.role === 'user' ? <div key={i} className="cs-moi">{m.texte}</div>
          : <div key={i} className="cs-ia"><span className="cs-av petit"><HiOutlineSparkles aria-hidden="true" /></span><div className="cs-bulle">{m.texte.split(/\n+/).map((l, j) => /^\s*[-*•]\s+/.test(l) ? <p key={j} className="cs-li">{l.replace(/^\s*[-*•]\s+/, '').replace(/\*\*/g, '')}</p> : <p key={j}>{l.replace(/\*\*/g, '')}</p>)}
            {i === msgs.length - 1 && <div className="cs-acts">{m.eleves === 0
              ? <Lien to="/eleves" className="btn plein mini">Ajouter des élèves<HiArrowRight aria-hidden="true" /></Lien>
              : <>{(m.reste ?? 0) > 0 && <Lien to="/relances" className="btn plein mini">Relancer les parents</Lien>}<Lien to="/eleves" className="btn contour mini">Voir les élèves<HiArrowRight aria-hidden="true" /></Lien></>}</div>}</div></div>)}
        {occ && <div className="cs-ia"><span className="cs-av petit"><HiOutlineSparkles aria-hidden="true" /></span><div className="cs-bulle cs-attente"><i /><i /><i /><span>Scola regarde vos chiffres…</span></div></div>}
      </div>}
      {err && <div className="alerte err" role="alert">{err}</div>}
      <div ref={fin} />
      <form className="cs-saisie" onSubmit={(e) => { e.preventDefault(); demander(txt); }}>
        <input value={txt} onChange={(e) => setTxt(e.target.value)} maxLength={500} placeholder="Écrivez votre question…" aria-label="Votre question" />
        <button type="submit" disabled={occ || !txt.trim()} aria-label="Envoyer"><HiPaperAirplane aria-hidden="true" /></button>
      </form>
      <p className="cs-note"><HiOutlineShieldCheck aria-hidden="true" />Scola ne voit que les données de votre école. Vérifiez les chiffres importants.</p>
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
