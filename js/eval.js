/* Moteur d'évaluation : on répond à tout, puis on voit le score et le corrigé */
(function(){
 const P=new URLSearchParams(location.search);
 const isRev=P.get("t")==="revision";
 const t=isRev?"revision":EVALS[P.get("t")]?P.get("t"):"jours";
 const topic=isRev?{title:"Réviser mes erreurs",e:"🔁",col:"var(--final)",lesson:"lecons.html",tests:[]}:EVALS[t];
 let QK=[];
 const test=isRev?{id:"revision",title:"Je révise mes erreurs",mk:()=>{const d=dueErrors().slice(0,8);QK=d.map(x=>x.k);return d.map(x=>x.q)}}:(topic.tests.find(x=>x.id===P.get("k"))||topic.tests[0]);
 shell("evals","Évaluation : réponds à tout, tu verras le corrigé à la fin !");
 const main=$("#main");
 let Q=test.mk();
 if(isRev&&!Q.length){main.innerHTML='<h1>🔁 Réviser mes erreurs</h1><div class="card" style="text-align:center"><div class="bigemo">🎉</div><p class="prompt">Rien à réviser pour le moment : bravo !</p><p class="hint">Les questions que tu rates dans les évaluations reviendront ici quelques jours plus tard pour que tu les retiennes pour de bon.</p><a class="btn big" href="evaluations.html">📝 Les évaluations</a></div>';return}
 const INST=!test.timer&&!!(S.set||{}).instant;let fb=false;
 const A=new Array(Q.length).fill(null);   // réponses
 let n=0;
 const TM=test.timer?(((S.set||{}).timer)||test.timer):0;            // secondes par réponse (niveau 2)
 const LATE=new Array(Q.length).fill(false), TT=new Array(Q.length).fill(0);
 let tick=null,t0=0;
 function stopTimer(){if(tick){clearInterval(tick);tick=null}if(t0)TT[n]=Math.min(TM||99,(Date.now()-t0)/1000);t0=0}
 function startTimer(){
  if(!TM)return;stopTimer();t0=Date.now();
  const fill=$("#tfill"),sec=$("#tsec");
  const upd=()=>{const left=Math.max(0,TM-(Date.now()-t0)/1000);if(fill)fill.style.width=(left/TM*100)+"%";if(sec)sec.textContent=Math.ceil(left);if(fill)fill.className=left<=3?"low":"";return left};
  upd();
  tick=setInterval(()=>{if(upd()<=0){timeUp()}},100);
 }
 function timeUp(){
  stopTimer();LATE[n]=true;A[n]=null;TT[n]=TM;
  const c=$(".card");if(c)c.insertAdjacentHTML("afterbegin",'<p class="tlate">⏰ Temps écoulé ! On passe à la suite.</p>');
  setTimeout(()=>{if(n<Q.length-1){n++;ask()}else finish()},700);
 }
 const qtext=q=>(q.prompt||"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
 const PK="defi-prog";
 function saveProg(){if(TM||isRev)return;try{localStorage.setItem(PK,JSON.stringify({id:test.id,Q,A,n,ts:Date.now()}))}catch(e){}}
 function clearProg(){try{localStorage.removeItem(PK)}catch(e){}}
 function loadProg(){if(TM||isRev)return null;try{const p=JSON.parse(localStorage.getItem(PK)||"null");if(p&&p.id===test.id&&Date.now()-p.ts<864e5&&p.n>0&&p.n<p.Q.length&&p.Q.length===Q.length)return p}catch(e){}return null}
 function go(){
  if(INST&&!fb&&A[n]!==null){
   fb=true;const q=Q[n],ok=isOk(n);
   $$(".choice,.tile,.slot,#ans,#spk").forEach(x=>{x.disabled=true});
   $(".card").insertAdjacentHTML("beforeend",`<div class="fb ${ok?"good":"bad"}" role="status" style="margin-top:12px">${ok?"✅ Bravo, c'est la bonne réponse !":`❌ Pas tout à fait. Bonne réponse : <b>${esc(good(n))}</b>`}${q.explain?`<br><span class="hint">${q.explain}</span>`:""}</div>`);
   $("#next").textContent=lbl();return}
  stopTimer();if(n<Q.length-1){n++;ask();saveProg()}else finish()}
 document.title=test.title+" – Évaluation – Le Défi du Temps";

 function bar(){return `<div class="progress">${Q.map((_,j)=>`<i class="${j<n?"on":j===n?"cur":""}"></i>`).join("")}</div>`}
 function frame(inner,nextLabel,enabled){
  main.innerHTML=`<a class="btn alt noprint" href="evaluations.html">← Quitter</a>
  <h1 style="color:${topic.col}">${topic.e} ${esc(test.title)}</h1>
  <p class="hint">Question ${n+1} sur ${Q.length} <button class="btn alt noprint" id="rdq" style="min-height:40px;padding:4px 12px" aria-label="Lire la question à voix haute">🔊 Lire</button></p>${bar()}${TM?`<div class="timer"><div id="tfill"></div><b id="tsec">${TM}</b></div>`:""}
  <div class="card">${inner}</div>
  <div class="row" style="margin-top:14px"><button class="btn big" id="next" ${enabled?"":"disabled"}>${nextLabel}</button></div>`;
  $("#next").onclick=go;
  $("#rdq").onclick=()=>{const q=Q[n];q.speak?speak(q.speak,q.lang||"en-GB"):speak(qtext(q))};
  if((S.set||{}).autoread&&!Q[n].speak&&!TM)setTimeout(()=>speak(qtext(Q[n])),350);
  window.scrollTo(0,0);startTimer();
 }
 function setReady(ok){const b=$("#next");if(b)b.disabled=!ok}
 const lbl=()=>n===Q.length-1?"Terminer l'évaluation 🏁":"Question suivante →";

 function ask(){
  const q=Q[n];fb=false;
  if(q.type==="choice"){
   const ch=q.fixed?q.choices:shuffle(q.choices);
   frame(`<div class="prompt">${q.prompt}</div>${q.speak?'<div class="row"><button class="btn alt big" id="spk">🔊 Écouter</button></div>':""}<div class="choices">${ch.map((c,i)=>`<button class="choice" data-i="${i}">${esc(c)}</button>`).join("")}</div>`,lbl(),A[n]!==null);
   if(q.speak){speak(q.speak,q.lang||"en-GB");$("#spk").onclick=()=>speak(q.speak,q.lang||"en-GB")}
   $$(".choice").forEach((b,i)=>{b.onclick=()=>{$$(".choice").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");A[n]=ch[i];setReady(true);if(TM)setTimeout(go,250)}});
  }else if(q.type==="compose"){
   const free=!!q.free;
   let tiles=free?q.free.map((l,i)=>({id:i,l})):shuffle(q.items.map((l,i)=>({id:i,l})));
   let ans=[];
   frame(`<div class="prompt">${q.prompt}</div><div class="slots" id="slots" aria-label="Ta réponse"></div><p class="hint">${free?"Touche I, V ou X.":"Touche les cartes dans l'ordre."} Touche une lettre de ta réponse pour la retirer.</p><div class="tiles" id="tiles"></div>`,lbl(),false);
   const draw=()=>{
    $("#slots").innerHTML=ans.length?ans.map((x,i)=>`<button class="slot" data-r="${i}" aria-label="Retirer ${esc(x.l)}">${esc(x.l)}</button>`).join(""):'<span class="hint">Ta réponse apparaît ici…</span>';
    $("#tiles").innerHTML=tiles.map(x=>`<button class="tile ${!free&&ans.includes(x)?"used":""}" data-a="${x.id}" ${!free&&ans.includes(x)?"disabled":""} style="${free?"font-size:1.8rem;min-width:84px":""}">${esc(x.l)}</button>`).join("");
    $$("[data-a]").forEach(b=>b.onclick=()=>{const x=tiles.find(y=>y.id==b.dataset.a);if(free){if(ans.length<8)ans.push({id:x.id,l:x.l})}else ans.push(x);upd()});
    $$("[data-r]").forEach(b=>b.onclick=()=>{ans.splice(+b.dataset.r,1);upd()});
   };
   const upd=()=>{A[n]=ans.length?ans.map(x=>x.l):null;draw();setReady(ans.length>0)};
   if(Array.isArray(A[n])){ /* retour impossible, mais on garde la logique simple */ }
   draw();
  }else if(q.type==="type"){
   frame(`<div class="prompt">${q.prompt}</div>${q.silent?"":'<div class="row" style="margin:6px 0"><button class="btn alt" id="spk">🔊 Écouter le mot</button></div>'}<input id="ans" class="txt" ${q.numeric?'inputmode="numeric" pattern="[0-9]*" style="max-width:200px;font-size:1.6rem"':""} autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Ta réponse"><p class="hint">${q.silent?"Écris le résultat, sans aide.":"Écris sans aide. Les accents comptent !"}</p>`,lbl(),false);
   if(!q.silent)speak(q.answer);
   if($("#spk"))$("#spk").onclick=()=>speak(q.answer);
   const inp=$("#ans");inp.focus();
   inp.addEventListener("input",()=>{A[n]=inp.value.trim()||null;setReady(!!A[n])});
   inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&A[n])$("#next").click()});
  }
 }

 function isOk(i){
  const q=Q[i],a=A[i];if(a===null)return false;
  if(q.type==="choice")return a===q.answer;
  if(q.type==="compose")return a.join("")===q.answer.join("");
  return a.toLowerCase().replace(/[’`]/g,"'")===q.answer;
 }
 function shown(i){const q=Q[i],a=A[i];if(a===null)return "(pas de réponse)";return q.type==="compose"?a.join(q.free?"":" "):a}
 function good(i){const q=Q[i];return q.type==="compose"?q.answer.join(q.free?"":" "):q.answer}

 function finish(){
  const total=Q.length;let sc=0;const rows=Q.map((q,i)=>{const ok=isOk(i);if(ok)sc++;
   let extra="";if(!ok&&q.type==="type"&&A[i]&&strip(A[i].toLowerCase())===strip(q.answer))extra=" (presque : pense aux accents !)";
   return `<div class="corr ${ok?"":"bad"}"><b>${i+1}. ${ok?"✅":"❌"}${LATE[i]?" ⏰":""}</b> ${q.prompt}<br>${ok?`Ta réponse : <b>${esc(shown(i))}</b>`:`Ta réponse : <b>${esc(shown(i))}</b>${extra}<br>Bonne réponse : <b>${esc(good(i))}</b>`}${!ok&&q.explain?`<br><span class="hint">${q.explain}</span>`:""}</div>`}).join("");
  clearProg();S=load();const bdg0=earned();
  if(isRev){const okK=[],badK=[];Q.forEach((q,i)=>(isOk(i)?okK:badK).push(QK[i]));resolveErrors(okK,badK)}
  else{const old=S.scores[test.id];
  S.scores[test.id]={best:Math.max(old?old.best:0,sc),n:total,last:sc,date:new Date().toISOString().slice(0,10)};save();recordAttempt(test.id,sc,total);addErrors(test.id,Q.filter((q,i)=>!isOk(i)))}
  S=load();const bdg1=earned();const newB=BADGES.filter(b=>bdg1[b[0]]&&!bdg0[b[0]]);const nb=newB.length?"<div class=\"card newb\"><h3>🎖️ "+(newB.length>1?"Nouvelles médailles":"Nouvelle médaille")+" !</h3><div class=\"bdgrow\">"+newB.map(b=>"<span class=\"bdg\"><i>"+b[1]+"</i><b>"+b[2]+"</b><small>"+b[3]+"</small></span>").join("")+"</div><p><a href=\"carnet.html\">Voir mon carnet →</a></p></div>":"";
  const nl=LATE.filter(Boolean).length,avg=TM?(TT.reduce((a,b)=>a+b,0)/total):0;
  const tinfo=TM?`<p class="hint">⏱️ Temps moyen : <b>${avg.toFixed(1).replace(".",",")} s</b> par réponse${nl?` · ${nl} réponse${nl>1?"s":""} trop lente${nl>1?"s":""}`:" · aucune réponse hors temps 👏"}</p>`:"";
  const r=sc/total,b=badge({best:sc,n:total});
  const msg=r>=.9?"INCROYABLE ! Tu maîtrises ce sujet !":r>=.6?"Bien joué ! Encore un petit entraînement et ce sera parfait.":"Pas de souci ! Retourne voir la leçon, puis refais l'évaluation.";
  say(r>=.9?"Bravo, champion !!! 🎉":r>=.6?"Bien joué !":"On revoit la leçon ensemble ?");if(r>=.9||newB.length)confetti();
  const again=`<a class="btn big" href="evaluation.html?t=${t}&k=${test.id}">🔁 Refaire</a>`;
  main.innerHTML=`<h1 style="color:${topic.col}">${topic.e} Résultat : ${esc(test.title)}</h1>
  <div class="card" style="text-align:center"><div class="score">${sc} / ${total}</div><p><span class="pill ${b.c}">${b.t.split(" (")[0]}</span></p><p class="prompt">${msg}</p>${tinfo}
  <div class="row" style="justify-content:center">${r<.6&&!isRev?`<a class="btn big green" href="${topic.lesson}">📖 Revoir la leçon</a>`:""}${isRev?'<a class="btn big" href="seance.html">⭐ Ma séance</a>':again}<a class="btn alt big" href="evaluations.html">📝 Autres évaluations</a>${r>=.6?`<a class="btn alt big" href="${topic.lesson}">📖 Revoir la leçon</a>`:""}</div></div>
  ${nb}${!isRev&&sc<total?'<p class="hint">🔁 Tes erreurs sont gardées : elles reviendront dans « Réviser mes erreurs » pour que tu les retiennes pour de bon.</p>':""}<h2>📋 Le corrigé</h2>${rows}`;
  window.scrollTo(0,0);
 }
 function intro(){
  main.innerHTML=`<a class="btn alt noprint" href="evaluations.html">← Quitter</a>
  <h1 style="color:${topic.col}">${topic.e} ${esc(test.title)}</h1>
  <div class="card" style="text-align:center"><div class="bigemo">⏱️</div>
  <p class="prompt">Niveau 2 : tu as <b>${TM} secondes</b> par réponse.</p>
  <p class="hint">Une barre se vide en haut. Pas de panique : si le temps est écoulé, on passe simplement à la question suivante. Respire, lis bien, et vas-y à ton rythme !</p>
  <div class="row" style="justify-content:center"><button class="btn big" id="go">C'est parti ! 🚀</button></div></div>`;
  $("#go").onclick=ask;
 }
 function resume(p){
  main.innerHTML=`<a class="btn alt noprint" href="evaluations.html">← Quitter</a><h1 style="color:${topic.col}">${topic.e} ${esc(test.title)}</h1><div class="card" style="text-align:center"><div class="bigemo">💾</div><p class="prompt">Tu avais déjà commencé cette évaluation (question ${p.n+1} sur ${Q.length}).</p><div class="row" style="justify-content:center"><button class="btn big green" id="rs">▶ Reprendre où j'étais</button><button class="btn alt big" id="rn">🔄 Recommencer</button></div></div>`;
  $("#rs").onclick=()=>{Q=p.Q;for(let i=0;i<A.length;i++)A[i]=p.A[i]===undefined?null:p.A[i];n=p.n;ask()};
  $("#rn").onclick=()=>{clearProg();ask()};
 }
 {const p=loadProg();TM?intro():p?resume(p):ask()}
})();
