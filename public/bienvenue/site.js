try{var _p=(new URLSearchParams(location.search).get('p')||'').toUpperCase();if(/^SC[A-Z0-9]{5}$/.test(_p))localStorage.setItem('scolaris_parrain',_p)}catch(e){}
try{var _s=(new URLSearchParams(location.search).get('src')||'').toLowerCase();if(/^(affiche|tiktok|facebook|whatsapp|youtube|instagram)$/.test(_s)&&!localStorage.getItem('scolaris_src'))localStorage.setItem('scolaris_src',_s)}catch(e){}

// Tarifs (prix au mois, offre de lancement -50 %)
(function(){
var T=[["Jusqu'à 100 élèves",28000],["101 à 200 élèves",36000],["201 à 300 élèves",44000],["301 à 400 élèves",52000],["401 à 500 élèves",60000],["501 à 700 élèves",72000],["701 à 1 000 élèves",88000]];
var TAUX=15.72,d='GNF',box=document.getElementById('prc');if(!box)return;
function f(n){if(d==='GNF')n=Math.round(n*TAUX/1000)*1000;return n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,' ')}
function R(){var h='';T.forEach(function(t,i){h+='<div class="pc'+(i===1?' pop':'')+'"><span class="rm">−50 %</span><div class="nb">'+t[0]+'</div><s>'+f(t[1])+' '+d+'</s><div class="px">'+f(t[1]/2)+'<small>'+d+' / mois</small></div></div>'});box.innerHTML=h}
document.querySelectorAll('#dev button').forEach(function(b){b.onclick=function(){document.querySelectorAll('#dev button').forEach(function(x){x.classList.toggle('on',x===b)});d=b.dataset.d;R()}});R();
})();

// Menu, barre qui se resserre
(function(){var nv=document.getElementById('nv'),M=document.getElementById('mnu');
document.getElementById('mb').addEventListener('click',function(){M.classList.toggle('on')});
M.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){M.classList.remove('on')})});
var wf=document.getElementById('waf');function s(){nv.classList.toggle('sc',scrollY>10);if(wf)wf.classList.toggle('off',scrollY<innerHeight*.8)}addEventListener('scroll',s,{passive:true});s();})();

// Bande d'écrans : les écrans glissent un par un
(function(){var t=document.getElementById('tr');if(!t)return;var n=t.children.length;t.innerHTML+=t.innerHTML;var i=0,red=matchMedia('(prefers-reduced-motion: reduce)').matches;if(red)return;
function pas(){var a=t.children[0],b=t.children[1];return b.getBoundingClientRect().left-a.getBoundingClientRect().left}
function go(){i++;t.style.transition='transform .8s cubic-bezier(.65,0,.25,1)';t.style.transform='translateX('+(-pas()*i)+'px)';
 if(i===n){setTimeout(function(){t.style.transition='none';i=0;t.style.transform='translateX(0)'},850)}}
setInterval(function(){if(!document.hidden)go()},2600);})();

// Mode sombre / clair
(function(){var H=document.documentElement,ic=document.getElementById('thi'),b=document.getElementById('th');if(!b)return;
var SUN='<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',MOON='<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>';
function th(x){H.setAttribute('data-theme',x);ic.innerHTML=x==='dark'?SUN:MOON;try{localStorage.setItem('sc_theme',x)}catch(e){}}
var t0='light';try{t0=localStorage.getItem('sc_theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}th(t0);b.addEventListener('click',function(){th(H.getAttribute('data-theme')==='dark'?'light':'dark')});})();

// Vidéo : chargée seulement quand on arrive dessus (économie de 4G), son au clic
(function(){var v=document.getElementById('vv'),w=document.getElementById('vd'),sb=document.getElementById('snd');if(!v)return;
v.addEventListener('contextmenu',function(e){e.preventDefault()});
function go(){if(!v.src)v.src=v.getAttribute('data-src');var p=v.play();if(p&&p.catch)p.catch(function(){})}
if('IntersectionObserver' in window){new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting)go();else if(v.src&&!v.paused&&v.muted)v.pause()})},{rootMargin:'200px'}).observe(v)}else go();
sb.addEventListener('click',function(){if(!v.src)v.src=v.getAttribute('data-src');v.muted=false;v.currentTime=0;v.loop=false;v.controls=true;var p=v.play();if(p&&p.catch)p.catch(function(){});w.classList.add('on');
 try{fetch('https://hezntpvvsukdlehpbqzs.supabase.co/rest/v1/rpc/noter_clic',{method:'POST',keepalive:true,headers:{'apikey':KC,'Authorization':'Bearer '+KC,'Content-Type':'application/json'},body:'{"p_cible":"video"}'}).catch(function(){})}catch(e){}});
var KC='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhlem50cHZ2c3VrZGxlaHBicXpzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM1NTc3OTgsImV4cCI6MjEwOTEzMzc5OH0.aAeqyLr8PY2MlGIP09cLSvJSive3YSTTkFW4zuh0Zk4';})();

// Places des 20 écoles fondatrices (1 prise : Christophe Colomb School)
// PRISES = nombre réel d'écoles fondatrices abonnées (à mettre à jour à chaque nouvelle école)
(function(){var PRISES=1,s=document.getElementById('seats');if(!s)return;var h='';for(var i=1;i<=20;i++)h+='<i'+(i<=PRISES?' class="pr"':'')+'>'+(i<=PRISES?'✓':i)+'</i>';s.innerHTML=h;})();

// Étapes : onglets qui avancent tout seuls
(function(){var bs=[].slice.call(document.querySelectorAll('#tabs button')),ps=[].slice.call(document.querySelectorAll('.pn')),i=0,tm,vu=false;
function go(k,auto){i=k;bs.forEach(function(b,j){b.classList.toggle('on',j===k);var p=b.querySelector('.pg');if(p){p.style.animation='none';p.offsetWidth;p.style.animation=''}});ps.forEach(function(p,j){p.classList.toggle('on',j===k)});clearTimeout(tm);if(auto!==false&&vu)tm=setTimeout(function(){go((i+1)%bs.length)},6000)}
bs.forEach(function(b,j){b.onclick=function(){go(j,false);bs[j].querySelector('.pg').style.animation='none'}});
if('IntersectionObserver' in window){new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting&&!vu){vu=true;go(0)}})},{threshold:.3}).observe(document.getElementById('tabs'))}
})();

// Apparition au défilement
(function(){if(!('IntersectionObserver' in window))return;var H=document.documentElement;H.classList.add('js');
var els=[].slice.call(document.querySelectorAll('.rv'));
var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('vu');io.unobserve(x.target)}})},{threshold:.1,rootMargin:'0px 0px -30px 0px'});
els.forEach(function(e,k){var sib=[].slice.call(e.parentElement.children).filter(function(x){return x.classList.contains('rv')});var j=sib.indexOf(e);if(j>0)e.style.transitionDelay=Math.min(j,5)*80+'ms';io.observe(e)});
setTimeout(function(){document.querySelectorAll('.hero .rv').forEach(function(e){e.classList.add('vu')})},40);
})();

// Compteur de clics pour Pilotage (aucune donnée personnelle)
(function(){var K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhlem50cHZ2c3VrZGxlaHBicXpzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM1NTc3OTgsImV4cCI6MjEwOTEzMzc5OH0.aAeqyLr8PY2MlGIP09cLSvJSive3YSTTkFW4zuh0Zk4',B='https://hezntpvvsukdlehpbqzs.supabase.co/rest/v1/rpc/';
function rpc(n,b){try{return fetch(B+n,{method:'POST',keepalive:true,headers:{'apikey':K,'Authorization':'Bearer '+K,'Content-Type':'application/json'},body:JSON.stringify(b)})}catch(e){return null}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'',c=a.getAttribute('data-clic');
 if(!c){if(h.indexOf('/inscription')>-1)c='inscription';else if(h.indexOf('/connexion')>-1)c='connexion';else return;}
 var r=rpc('noter_clic',{p_cible:c});if(r&&r.catch)r.catch(function(){})},true);
// visite comptée par réseau, une par appareil et par jour
try{var s=localStorage.getItem('scolaris_src'),j=new Date().toISOString().slice(0,10);if(s&&localStorage.getItem('scolaris_vu')!==j){localStorage.setItem('scolaris_vu',j);var r=rpc('noter_arrivee',{p_source:s});if(r&&r.catch)r.catch(function(){})}}catch(e){}
// avis validés par Scolaris et autorisés par l'école
var l0=document.getElementById('avl'),vx=document.getElementById('vx');
try{var q=rpc('avis_publics',{});if(q)q.then(function(r){return r.ok?r.json():[]}).then(function(l){if(!l||!l.length)return;
 function dr(c){c=(c||'GN').toUpperCase();return c.length===2?String.fromCodePoint(127397+c.charCodeAt(0),127397+c.charCodeAt(1)):''}
 l.forEach(function(a){var d=document.createElement('div');d.className='rk';var w=document.createElement('div');
  var st=document.createElement('div');st.className='stars';st.textContent='★★★★★'.slice(0,a.note)+'☆☆☆☆☆'.slice(0,5-a.note);
  var p=document.createElement('p');p.textContent='« '+a.texte+' »';
  var who=document.createElement('div');who.className='who';var ic=document.createElement('span');ic.className='ic';ic.textContent='🏫';var x=document.createElement('div');var b=document.createElement('b');b.textContent=a.nom;var sm=document.createElement('small');sm.textContent=a.fonction+' · '+a.ecole+(a.ville?', '+a.ville:'')+' '+dr(a.pays);x.appendChild(b);x.appendChild(sm);who.appendChild(ic);who.appendChild(x);
  w.appendChild(st);w.appendChild(p);w.appendChild(who);d.appendChild(w);l0.insertBefore(d,vx)});
 var m=l.reduce(function(s,a){return s+a.note},0)/l.length,sb=document.getElementById('avsb');sb.textContent='Ce que disent les écoles qui utilisent Scolaris.';
 var r=document.createElement('div');r.innerHTML='<span class="av-res"><span class="stars">★★★★★</span> <b>'+m.toFixed(1).replace('.',',')+'/5</b> · '+l.length+(l.length>1?' avis d\'écoles':' avis d\'école')+'</span>';sb.parentNode.insertBefore(r,sb.nextSibling)}).catch(function(){})}catch(e){}
})();

// WhatsApp : rejoindre la chaîne ou écrire à l'équipe (les boutons « démo » ouvrent directement la discussion)
(function(){var w=document.getElementById('wsh');if(!w)return;function fermer(){w.classList.remove('on')}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a||w.contains(a))return;var h=a.getAttribute('href')||'';
 if(h.indexOf('wa.me')>-1&&a.getAttribute('data-clic')!=='demo'){e.preventDefault();w.classList.add('on')}},true);
w.addEventListener('click',function(e){if(e.target===w)fermer()});document.getElementById('wshx').addEventListener('click',fermer);
w.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setTimeout(fermer,300)})});
document.addEventListener('keydown',function(e){if(e.key==='Escape')fermer()});})();

if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('/sw.js').catch(function(){})}
