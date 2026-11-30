/* Jeux d'attention et de mémoire : une seule tâche à la fois, pas de chrono visible (sauf duel), pas d'écran d'échec */
(function(){
 const G=GAMES.find(g=>g.k===window.GAME_KEY);
 shell("jeux","Respire, regarde bien, prends ton temps !");
 const main=$("#main");
 const head=()=>`<a class="btn alt noprint" href="jeux.html">← Les jeux</a><h1>${G.e} ${G.t}</h1>`;
 const timers=[];const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t};
 const gdata=()=>((load().games||{})[G.k]||{best:0});
 const best=()=>gdata().best;
 const xtra=()=>gdata().extra||{};
 /* ----- Robo, l'adversaire IA ----- */
 const AIL=[["Robo Débutant",.5],["Robo Malin",.75],["Robo Champion",.92]];
 const duelBox=()=>`<div class="card duelbox"><label><input type="checkbox" id="duel"> <b>🤖 Jouer contre Robo</b> (duel)</label><p class="hint" style="margin:4px 0">Robo est un adversaire gentil : il se trompe parfois, lui aussi !</p><label for="ail">Niveau de Robo :</label> <select id="ail">${AIL.map((a,i)=>`<option value="${i}" ${i===1?"selected":""}>${a[0]}</option>`).join("")}</select></div>`;
 const getAI=()=>{const d=$("#duel");if(!d||!d.checked)return null;const a=AIL[+$("#ail").value];return{name:a[0],s:a[1]}};
 const wins=()=>xtra().duelWins||0;
 function duelEnd(ai,res,msg,again){ /* res: 1 gagné, 0 égalité, -1 perdu */
  const ex=res>0?{duelWins:wins()+1}:{};
  const t=res>0?"Tu as gagné contre "+ai.name+" !":res===0?"Égalité avec "+ai.name+" !":ai.name+" gagne cette fois !";
  endCard(t,msg+(res<0?"<br>Une revanche ? Tu vas y arriver !":""),0,"",again,res>=0,ex,true);
 }
 function endCard(title,msg,score,label,again,good,extra,duel){
  recordGame(G.k,score,label,extra);if(good)confetti();say(good?"Bravo, champion !":"Bien essayé, on continue ?");
  const d=gdata();
  main.innerHTML=head()+`<div class="card" style="text-align:center"><div class="bigemo">${duel?(good?"🏆":"🤖"):good?"🎉":"💪"}</div><h2>${title}</h2><p class="prompt">${msg}</p>
  <p class="hint">${duel?`Victoires contre Robo : <b>${(d.extra||{}).duelWins||0}</b>`:`Record : <b>${esc(d.bestLabel||"–")}</b>`}</p>
  <div class="row" style="justify-content:center"><button class="btn big" id="again">🔁 Rejouer</button><a class="btn alt big" href="jeux.html">🧠 Autres jeux</a></div>
  <p class="hint">Astuce : après un jeu, une petite pause de 5 minutes aide le cerveau à se reposer ☕</p></div>`;
  $("#again").onclick=again;window.scrollTo(0,0);
 }
 const sel=(box,cls)=>$$(box+" .opt").forEach(b=>b.onclick=()=>{$$(box+" .opt").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");cls(b)});

 /* ---------- 1. MEMORY ---------- */
 const THEMES={
  animaux:{t:"🐶 Les animaux",mk:()=>shuffle(["🐶","🐱","🐰","🦊","🐼","🐸","🦁","🐵","🐧","🐢","🐯","🐷","🐮","🦉"]).map(e=>[e,e])},
  nombres:{t:"🔢 Chiffres et mots",mk:()=>shuffle([[2,"deux"],[3,"trois"],[4,"quatre"],[5,"cinq"],[6,"six"],[7,"sept"],[8,"huit"],[9,"neuf"],[10,"dix"],[11,"onze"],[12,"douze"],[15,"quinze"],[20,"vingt"]]).map(([n,w])=>[String(n),w])},
  couleurs:{t:"🎨 Les couleurs",mk:()=>shuffle([["🟥","rouge"],["🟦","bleu"],["🟩","vert"],["🟨","jaune"],["🟧","orange"],["🟪","violet"],["⬛","noir"],["⬜","blanc"],["🟫","marron"]])},
  english:{t:"🇬🇧 Colours in English",mk:()=>shuffle([["🟥","red"],["🟦","blue"],["🟩","green"],["🟨","yellow"],["🟧","orange"],["🟪","purple"],["⬛","black"],["⬜","white"],["🟫","brown"]])},
  animauxEn:{t:"🐻 Animals in English",mk:()=>shuffle(ANIM).map(x=>[x[2],x[0]])},
  formes:{t:"🔷 Les formes",mk:()=>shuffle(["⭐","❤️","🔺","🔵","🟢","🌙","☀️","🍀","🌈","🍎","🎈","🔶"]).map(e=>[e,e])}};
 const SIZES=[["Facile · 3 paires",3],["Moyen · 6 paires",6],["Difficile · 8 paires",8],["Expert · 10 paires",10],["Champion · 12 paires",12]];
 function memory(){
  main.innerHTML=head()+`<div class="card"><p class="prompt">Retourne deux cartes. Si elles vont ensemble, elles restent. Prends ton temps : il n'y a pas de chrono !</p>
  <h3>1. Choisis le thème</h3><div class="row" id="th"></div><h3>2. Choisis la taille</h3><div class="row" id="sz"></div></div>${duelBox()}<div class="row" style="margin-top:14px"><button class="btn big green" id="st" disabled>Jouer 🚀</button></div>`;
  let th=null,sz=null;const chk=()=>{$("#st").disabled=!(th&&sz)};
  $("#th").innerHTML=Object.keys(THEMES).map(k=>`<button class="btn big opt" data-k="${k}">${THEMES[k].t}</button>`).join("");
  $("#sz").innerHTML=SIZES.map(([l,n])=>`<button class="btn big opt" data-n="${n}">${l}</button>`).join("");
  const limit=()=>{if(!th)return;const mx=THEMES[th].mk().length;$$("#sz .opt").forEach(b=>{const bad=+b.dataset.n>mx;b.disabled=bad;if(bad&&b.classList.contains("sel")){b.classList.remove("sel");sz=null}});chk()};
  sel("#th",b=>{th=b.dataset.k;limit()});sel("#sz",b=>{sz=+b.dataset.n;chk()});
  $("#st").onclick=()=>memPlay(th,sz,getAI());
 }
 function memPlay(th,np,ai){
  const pairs=THEMES[th].mk().slice(0,np);
  const cards=shuffle(pairs.flatMap((p,i)=>[{p:i,l:p[0]},{p:i,l:p[1]}]));
  const cols=np<=3?3:np<=8?4:np===10?5:6;let moves=0,found=0,open=[],lock=false,turn="me";const sc={me:0,ai:0},known=new Set();
  main.innerHTML=head()+`<p class="hint" id="st2"></p>${ai?'<p class="prompt" id="tn"></p>':""}<div class="mem" style="grid-template-columns:repeat(${cols},1fr);max-width:${cols>4?640:560}px">${cards.map((c,i)=>`<button class="mcard" data-i="${i}" aria-label="Carte cachée ${i+1}"><span class="face back">❓</span><span class="face front">${esc(c.l)}</span></button>`).join("")}</div>`;
  const B=()=>$$(".mcard");
  const stat=()=>{$("#st2").textContent=ai?`Toi : ${sc.me} paire${sc.me>1?"s":""} · ${ai.name} : ${sc.ai} · Restantes : ${np-found}`:`Coups : ${moves} · Paires trouvées : ${found} / ${np}`;if(ai)$("#tn").textContent=turn==="me"?"👉 À toi de jouer !":"🤖 "+ai.name+" réfléchit…"};
  stat();
  function flip(i,who){
   const b=B()[i];if(lock||b.classList.contains("up")||b.classList.contains("done"))return;
   b.classList.add("up");b.setAttribute("aria-label","Carte : "+cards[i].l);open.push(i);if(ai&&Math.random()<ai.s)known.add(i);
   if(who==="ai"&&open.length===1)later(aiSecond,900);
   if(open.length===2){moves++;lock=true;const[a,c]=open;const A=B()[a],Bc=B()[c];
    if(cards[a].p===cards[c].p){later(()=>{A.classList.add("done");Bc.classList.add("done");found++;if(ai)sc[turn]++;open=[];lock=false;stat();say(pick(["Bien vu !","Super mémoire !","Une paire de plus !"]));
      if(found===np)return later(fin,700);
      if(ai&&turn==="ai")later(aiFirst,800)},500)}
    else later(()=>{A.classList.remove("up");Bc.classList.remove("up");A.setAttribute("aria-label","Carte cachée");Bc.setAttribute("aria-label","Carte cachée");open=[];lock=false;
      if(ai){turn=turn==="me"?"ai":"me";stat();if(turn==="ai")later(aiFirst,700)}else{stat();say("Pas grave, regarde bien où elles sont !")}},1100);
   }
  }
  const cand=()=>B().map((_,i)=>i).filter(i=>!B()[i].classList.contains("done")&&!B()[i].classList.contains("up"));
  function aiFirst(){
   if(turn!=="ai"||found===np)return;const cs=cand();
   const kn=cs.filter(i=>known.has(i));let pair=null;
   for(const i of kn){const j=kn.find(k=>k!==i&&cards[k].p===cards[i].p);if(j!==undefined){pair=[i,j];break}}
   if(pair&&Math.random()<.4+ai.s*.6){aiPick=pair[1];flip(pair[0],"ai");return}
   aiPick=null;const un=cs.filter(i=>!known.has(i));flip(pick(un.length?un:cs),"ai");
  }
  let aiPick=null;
  function aiSecond(){
   if(turn!=="ai"||open.length!==1)return;const f=open[0];const cs=cand();
   let j=aiPick;if(j===null||j===undefined){const m=cs.find(k=>k!==f&&known.has(k)&&cards[k].p===cards[f].p);if(m!==undefined&&Math.random()<ai.s)j=m}
   if(j===null||j===undefined){const un=cs.filter(k=>k!==f&&!known.has(k));j=pick(un.length?un:cs.filter(k=>k!==f))}
   aiPick=null;flip(j,"ai");
  }
  B().forEach(b=>b.onclick=()=>{if(ai&&turn!=="me")return;flip(+b.dataset.i,"me")});
  function fin(){
   if(!ai)return endCard("Toutes les paires sont trouvées !",`Tu as réussi en <b>${moves} coups</b>. Bravo pour ton attention !`,np,np+" paires en "+moves+" coups",memory,true);
   const r=sc.me>sc.ai?1:sc.me===sc.ai?0:-1;
   duelEnd(ai,r,`Toi : <b>${sc.me}</b> paire${sc.me>1?"s":""} · ${ai.name} : <b>${sc.ai}</b>.`,memory);
  }
 }

 /* ---------- 2. SUITE DE COULEURS ---------- */
 const PADS=[["Rouge","#DC2626"],["Bleu","#2563EB"],["Vert","#16A34A"],["Jaune","#EAB308"],["Orange","#EA580C"],["Violet","#7C3AED"]];
 const SC=[{n:4,ms:600,gap:900,max:8,pass:6,t:"Niveau 1 · 4 couleurs"},{n:4,ms:420,gap:620,max:12,pass:8,t:"Niveau 2 · 4 couleurs, plus vite"},{n:6,ms:550,gap:850,max:12,pass:8,t:"Niveau 3 · 6 couleurs"},{n:6,ms:380,gap:580,max:16,pass:10,t:"Niveau 4 · 6 couleurs, très vite"}];
 function suite(){
  const unlocked=Math.min(4,(xtra().lvl||0)+1);
  main.innerHTML=head()+`<div class="card"><p class="prompt">Les couleurs s'allument une par une. Retiens l'ordre, puis refais la même suite. Tu as 2 vies ❤️❤️.</p><div class="row" id="lv">${SC.map((c,i)=>`<button class="btn big opt" data-l="${i}" ${i+1>unlocked?"disabled":""}>${i+1>unlocked?"🔒 ":""}${c.t}</button>`).join("")}</div></div>${duelBox()}
  <p class="hint">Le duel se joue à tour de rôle, avec 4 couleurs : chacun refait toute la suite, puis ajoute une couleur.</p>`;
  $$("#lv .opt").forEach(b=>b.onclick=()=>{const ai=getAI();ai?suiteDuel(ai):suitePlay(+b.dataset.l)});
 }
 function padsHtml(n){return `<div class="pads ${n>4?"p6":""}">${PADS.slice(0,n).map(([nm,c],i)=>`<button class="pad" data-i="${i}" style="--c:${c}" disabled><b>${nm}</b></button>`).join("")}</div>`}
 const flash=(i,ms)=>{const p=$$(".pad")[i];if(!p)return;p.classList.add("lit");later(()=>p.classList.remove("lit"),ms)};
 function suitePlay(L){
  const C=SC[L];let len=2,lives=2,seq=[],pos=0,input=false,top=0;
  const draw=msg=>{main.innerHTML=head()+`<div class="card" style="text-align:center"><p class="hint">${C.t} · Vies : ${"❤️".repeat(lives)}${"🤍".repeat(2-lives)} · Suite de ${len} couleurs</p><p class="prompt" id="sm">${msg}</p>${padsHtml(C.n)}</div>`;$$(".pad").forEach(b=>b.onclick=()=>press(+b.dataset.i))};
  function round(){
   seq=Array.from({length:len},()=>Math.floor(Math.random()*C.n));pos=0;input=false;draw("👀 Regarde bien… ne touche pas encore");
   seq.forEach((v,k)=>later(()=>flash(v,C.ms),900+k*C.gap));
   later(()=>{input=true;$$(".pad").forEach(b=>b.disabled=false);$("#sm").textContent="✋ À toi ! Refais la même suite.";say("À ton tour !")},900+len*C.gap);
  }
  const done=()=>{const pass=top>=C.pass;endCard(pass?"Niveau réussi !":"Belle partie !",`Tu as retenu jusqu'à <b>${top||1} couleur${top>1?"s":""}</b>.${pass?(L<3?" Le niveau suivant est débloqué !":""):` Il faut ${C.pass} couleurs pour passer au niveau suivant : tu vas y arriver !`}`,top,top+" couleurs (niv. "+(L+1)+")",()=>suite(),top>=Math.min(6,C.pass),pass?{lvl:Math.max(xtra().lvl||0,L+1)}:null)};
  function press(i){
   if(!input)return;flash(i,250);
   if(i===seq[pos]){pos++;if(pos===len){input=false;top=Math.max(top,len);$$(".pad").forEach(b=>b.disabled=true);
     if(len>=C.max){later(()=>done(),600);return}
     $("#sm").textContent="✅ Bravo ! On ajoute une couleur.";say("Bien joué !");len++;later(round,1200)}}
   else{input=false;$$(".pad").forEach(b=>b.disabled=true);lives--;
    if(lives<=0)later(done,500);
    else{$("#sm").textContent="Oups ! On recommence tranquillement.";say("Pas grave, regarde encore !");later(round,1500)}}
  }
  round();
 }
 function suiteDuel(ai){
  const C={n:4,ms:520,gap:760};let seq=[],lives=2,turn="me",pos=0,input=false,adding=false;
  const fail=(1-ai.s)*.12;
  const draw=(msg)=>{main.innerHTML=head()+`<div class="card" style="text-align:center"><p class="hint">Duel contre ${ai.name} · Suite de ${seq.length} couleur${seq.length>1?"s":""} · Tes vies : ${"❤️".repeat(lives)}${"🤍".repeat(2-lives)}</p><p class="prompt" id="sm">${msg}</p>${padsHtml(4)}</div>`;$$(".pad").forEach(b=>b.onclick=()=>press(+b.dataset.i))};
  const show=(then)=>{seq.forEach((v,k)=>later(()=>flash(v,C.ms),700+k*C.gap));later(then,700+seq.length*C.gap+200)};
  function myTurn(){
   pos=0;adding=false;input=false;draw(seq.length?"👀 Regarde la suite…":"✋ Tu commences : choisis une première couleur !");
   if(!seq.length){input=true;adding=true;$$(".pad").forEach(b=>b.disabled=false);return}
   show(()=>{input=true;$$(".pad").forEach(b=>b.disabled=false);$("#sm").textContent="✋ Refais toute la suite, puis ajoute UNE couleur !"});
  }
  function press(i){
   if(!input)return;flash(i,250);
   if(adding){input=false;seq.push(i);$$(".pad").forEach(b=>b.disabled=true);$("#sm").textContent="✅ Bien ! Au tour de "+ai.name+"…";turn="ai";if(seq.length>=12)return later(()=>duelEnd(ai,0,"Vous avez retenu 12 couleurs chacun !",()=>suite()),800);later(aiTurn,1400);return}
   if(i===seq[pos]){pos++;if(pos===seq.length){adding=true;$("#sm").textContent="👍 Parfait ! Maintenant, ajoute une nouvelle couleur."}}
   else{input=false;$$(".pad").forEach(b=>b.disabled=true);lives--;
    if(lives<=0)return later(()=>duelEnd(ai,-1,`La suite faisait ${seq.length} couleurs.`,()=>suite()),500);
    $("#sm").textContent="Oups ! On rejoue ce tour, regarde encore.";later(myTurn,1500)}
  }
  function aiTurn(){
   draw(`🤖 ${ai.name} regarde la suite…`);
   show(()=>{const ok=Math.pow(1-fail,seq.length);
    if(Math.random()>ok){const k=Math.floor(Math.random()*seq.length);seq.slice(0,k).forEach((v,j)=>later(()=>flash(v,C.ms/2),j*450));later(()=>{const w=(seq[k]+1)%4;flash(w,400);$("#sm").textContent="🤖 Oups, "+ai.name+" s'est trompé !";later(()=>duelEnd(ai,1,`La suite faisait ${seq.length} couleurs.`,()=>suite()),1400)},k*450+300);return}
    seq.forEach((v,j)=>later(()=>flash(v,C.ms/2),j*450));
    later(()=>{const n=Math.floor(Math.random()*4);seq.push(n);flash(n,500);$("#sm").textContent="🤖 "+ai.name+" ajoute une couleur… à toi !";turn="me";later(myTurn,1500)},seq.length*450+300);
   });
  }
  myTurn();
 }

 /* ---------- 3. LE CHEF A DIT ---------- */
 const SH=[["rond","le",false,"●"],["carré","le",false,"■"],["triangle","le",false,"▲"],["étoile","l'",true,"★"]];
 const CO=[["rouge","rouge","#DC2626"],["bleu","bleue","#2563EB"],["vert","verte","#16A34A"],["jaune","jaune","#CA8A04"]];
 const nm=it=>{const s=SH[it.s],c=CO[it.c];return `${s[1]}${s[1]==="l'"?"":" "}${s[0]} ${s[2]?c[1]:c[0]}`};
 function cBoard(extra){
  const all=[];SH.forEach((_,s)=>CO.forEach((_,c)=>all.push({s,c})));
  let b=extra||[];const left=shuffle(all.filter(x=>!b.some(y=>y.s===x.s&&y.c===x.c)));b=b.concat(left.slice(0,9-b.length));return shuffle(b);
 }
 const samei=(a,b)=>a.s===b.s&&a.c===b.c;
 function setRule(){
  const s=Math.floor(Math.random()*4),cs=shuffle([0,1,2,3]),ex=cs[0];
  const base=[{s,c:cs[0]},{s,c:cs[1]},{s,c:cs[2]}];const board=cBoard(base);
  const plur={rond:"ronds","carré":"carrés",triangle:"triangles","étoile":"étoiles"}[SH[s][0]];
  const art=SH[s][2]?"toutes les":"tous les";
  return{board,s,ex,txt:`Touche ${art} ${plur} sauf ${nm({s,c:ex})}`,seq:board.filter(x=>x.s===s&&x.c!==ex),forbid:board.filter(x=>x.s===s&&x.c===ex)};
 }
 function mkCons(level){
  if(level===1){const board=cBoard(),t=pick(board);return{board,text:`Touche ${nm(t)}.`,seq:[t],set:false}}
  if(level===2||level===4||level===5){const board=cBoard(),k=level===2?2:level===4?3:4,ts=shuffle(board).slice(0,k);
   return{board,text:"Touche "+ts.map(nm).join(", puis ")+".",seq:ts,set:false}}
  const r=setRule();
  if(level===3)return{board:r.board,text:r.txt+".",seq:r.seq,set:true,forbid:r.forbid};
  const rest=r.board.filter(x=>!r.seq.some(y=>samei(x,y))&&!r.forbid.some(y=>samei(x,y))),af=pick(rest);
  return{board:r.board,text:`${r.txt}, puis touche ${nm(af)}.`,seq:r.seq,set:true,forbid:r.forbid,after:af};
 }
 const CLV=["1 action","2 actions à la suite","Tous sauf un","3 actions à la suite","4 actions à la suite","Tous sauf un, puis une action"];
 function consignes(){
  const unlocked=Math.min(6,best()+1);
  main.innerHTML=head()+`<div class="card"><p class="prompt">Le chef donne une consigne. <b>Lis-la en entier</b>, puis fais exactement ce qui est demandé. 5 consignes par niveau.</p><p class="hint">Pour passer au niveau suivant, réussis au moins 4 consignes sur 5.</p>
  <div class="row" id="lv">${CLV.map((t,i)=>`<button class="btn big opt" data-l="${i+1}" ${i+1>unlocked?"disabled":""}>${i+1>unlocked?"🔒":"⭐"} Niveau ${i+1}<small>${t}</small></button>`).join("")}</div></div>${duelBox()}`;
  $$("#lv .opt").forEach(b=>b.onclick=()=>cLevel(+b.dataset.l,getAI()));
 }
 function cLevel(level,ai){
  let k=0,ok=0,rok=0;
  const next=()=>{
   if(k===5){
    if(ai){const r=ok>rok?1:ok===rok?0:-1;return duelEnd(ai,r,`Toi : <b>${ok}</b> sur 5 · ${ai.name} : <b>${rok}</b> sur 5.`,consignes)}
    const pass=ok>=4;endCard(pass?`Niveau ${level} réussi !`:"Tu y es presque !",`${ok} consigne${ok>1?"s":""} réussie${ok>1?"s":""} sur 5. ${pass?(level<6?"Le niveau suivant est débloqué !":"Tu as fini tous les niveaux !"):"Relis bien chaque consigne et réessaie : il faut 4 sur 5."}`,pass?level:0,"Niveau "+level,consignes,pass);return}
   const c=mkCons(level);let step=0,tapped=[],done=false,phase=1;
   main.innerHTML=head()+`<p class="hint">Niveau ${level} · Consigne ${k+1} sur 5${ai?` · Toi ${ok} – ${rok} ${ai.name}`:""}</p><div class="card"><p class="prompt" id="ct">📋 ${esc(c.text)}</p><div class="row"><button class="btn alt" id="rd">🔊 Lire à voix haute</button></div></div>
   <div class="cboard">${c.board.map((it,i)=>`<button class="cit" data-i="${i}" aria-label="${esc(nm(it))}" style="color:${CO[it.c][2]}">${SH[it.s][3]}</button>`).join("")}</div><p id="cf" class="prompt" role="status"></p>`;
   $("#rd").onclick=()=>speak(c.text);
   const items=$$(".cit");
   const finish=(good,msg)=>{done=true;if(good)ok++;k++;
    let rb="";if(ai){const p=Math.max(.3,ai.s-(level-1)*.05),r=Math.random()<p;if(r)rok++;rb=`<br>🤖 ${ai.name} : ${r?"✅ a réussi":"❌ s'est trompé"}`}
    $("#cf").innerHTML=msg+rb;items.forEach(b=>b.disabled=true);
    if(!good){const want=c.set?c.seq.concat(c.after?[c.after]:[]):c.seq;want.forEach(t=>{const j=c.board.findIndex(x=>samei(x,t));items[j].classList.add("hint-it")})}
    later(()=>{$("#cf").innerHTML+=`<br><button class="btn big" id="nx">${k===5?"Terminer":"Consigne suivante →"}</button>`;$("#nx").onclick=next},300)};
   items.forEach((b,i)=>b.onclick=()=>{
    if(done)return;const it=c.board[i];
    if(c.set&&phase===1){
     if(c.forbid.some(x=>samei(x,it)))return finish(false,"❌ Attention : il fallait <b>éviter</b> celle-là. Relis le mot « sauf » !");
     if(!c.seq.some(x=>samei(x,it)))return finish(false,"❌ Cette forme n'est pas demandée. Relis la consigne !");
     if(tapped.includes(i))return;tapped.push(i);b.classList.add("good");
     if(tapped.length===c.seq.length){if(c.after){phase=2;$("#cf").textContent="👍 Bien ! Maintenant, la suite de la consigne…"}else finish(true,"✅ Parfait, tu as tout trouvé !")}
    }else if(c.set&&phase===2){
     if(samei(it,c.after)){b.classList.add("good");finish(true,"✅ Parfait, tu as suivi toute la consigne !")}else finish(false,"❌ Après le « puis », il fallait toucher une autre forme. Relis la consigne !");
    }else{
     if(samei(it,c.seq[step])){b.classList.add("good");step++;if(step===c.seq.length)finish(true,"✅ Bravo, tu as bien suivi la consigne !")}
     else finish(false,step>0&&c.seq.some(x=>samei(x,it))?"❌ Attention à l'<b>ordre</b> : c'est « puis » qui le dit.":"❌ Ce n'est pas la bonne forme. Relis la consigne !");
    }
   });
  };
  next();
 }

 /* ---------- 4. LA GRANDE CHASSE ---------- */
 const LOOK=[["🍎","🍅"],["🐱","🐯"],["⭐","🌟"],["🟦","🟪"],["🍋","🍊"],["🐶","🐺"],["⬛","⬜"],["🟥","🟧"],["🐻","🐼"],["🍓","🍒"]];
 const CL=[[12,4,2,"Niveau 1 · 12 images, 2 intrus"],[16,4,3,"Niveau 2 · 16 images, 3 intrus"],[25,5,4,"Niveau 3 · 25 images, 4 intrus"],[36,6,5,"Niveau 4 · 36 images, 5 intrus"],[49,7,6,"Niveau 5 · 49 images, 6 intrus"],[64,8,7,"Niveau 6 · 64 images, 7 intrus"]];
 function chasse(){
  const unlocked=Math.min(6,best()+1);
  main.innerHTML=head()+`<div class="card"><p class="prompt">Une grille d'images presque toutes pareilles… mais quelques <b>intrus</b> sont cachés. Trouve-les tous, sans te presser !</p>
  <div class="row" id="lv">${CL.map((c,i)=>`<button class="btn big opt" data-l="${i+1}" ${i+1>unlocked?"disabled":""}>${i+1>unlocked?"🔒 ":""}${c[3]}</button>`).join("")}</div></div>${duelBox()}<p class="hint">En duel, Robo cherche en même temps que toi, mais à son rythme : celui qui trouve le plus d'intrus gagne.</p>`;
  $$("#lv .opt").forEach(b=>b.onclick=()=>cPlay(+b.dataset.l,getAI()));
 }
 function cPlay(level,ai){
  const[n,cols,ni]=CL[level-1];const[a,b]=pick(LOOK);const intr=new Set(shuffle([...Array(n).keys()]).slice(0,ni));
  let found=0,err=0,robo=0,over=false;
  const cells=()=>$$(".cell");
  const stat=()=>$("#cs").textContent=ai?`Toi : ${found} · ${ai.name} : ${robo} · Restants : ${ni-found-robo}`:`Intrus trouvés : ${found} / ${ni}`;
  main.innerHTML=head()+`<p class="prompt" id="cs"></p><p class="hint">Cherche l'image qui n'est pas comme les autres, puis touche-la.</p><div class="chasse" style="grid-template-columns:repeat(${cols},1fr);max-width:${cols>6?600:520}px">${[...Array(n).keys()].map(i=>`<button class="cell" data-i="${i}" aria-label="Image ${i+1}">${intr.has(i)?b:a}</button>`).join("")}</div>`;stat();
  function check(){
   if(found+robo<ni)return;over=true;
   if(ai){const r=found>robo?1:found===robo?0:-1;return later(()=>duelEnd(ai,r,`Toi : <b>${found}</b> intrus · ${ai.name} : <b>${robo}</b>.`,chasse),700)}
   const stars=err<=1?"⭐⭐⭐":err<=3?"⭐⭐":"⭐";later(()=>endCard("Tous les intrus sont trouvés !",`${stars}<br>${err===0?"Aucune erreur : œil de lynx !":err+" erreur"+(err>1?"s":"")+", mais tu as réussi !"}`,level,"Niveau "+level,chasse,true),600)}
  cells().forEach(c=>c.onclick=()=>{const i=+c.dataset.i;if(over||c.classList.contains("found")||c.classList.contains("robo"))return;
   if(intr.has(i)){c.classList.add("found");found++;stat();say("Bien vu !");check()}
   else{err++;c.classList.add("shake");later(()=>c.classList.remove("shake"),500);say("Regarde bien : celle-ci est comme les autres.")}});
  if(ai){const base=[9000,6000,4000][AIL.findIndex(x=>x[0]===ai.name)]*(level>3?1.2:1)*(((S.set||{}).robo)||1);
   const step=()=>{if(over)return;later(()=>{if(over)return;const left=[...intr].filter(i=>!cells()[i].classList.contains("found")&&!cells()[i].classList.contains("robo"));if(!left.length)return;
    const i=pick(left);cells()[i].classList.add("robo");robo++;stat();say("🤖 "+ai.name+" a trouvé un intrus !");check();step()},base*(.7+Math.random()*.6))};step()}
 }

 /* ---------- 5. LES NOMBRES SECRETS ---------- */
 function nombres(){
  main.innerHTML=head()+`<div class="card"><p class="prompt">Des chiffres apparaissent un par un. Retiens-les, puis tape-les. Tu as 2 vies ❤️❤️. On peut aller jusqu'à 12 chiffres !</p>
  <div class="row" id="md"><button class="btn big opt" data-m="0" data-f="0">➡️ Dans l'ordre</button><button class="btn big opt" data-m="1" data-f="0">⬅️ À l'envers</button><button class="btn big opt" data-m="0" data-f="1">⚡ Dans l'ordre, rapide</button><button class="btn big opt" data-m="1" data-f="1">⚡ À l'envers, rapide</button></div></div>${duelBox()}`;
  $$("#md .opt").forEach(b=>b.onclick=()=>nPlay(+b.dataset.m,+b.dataset.f,getAI()));
 }
 function nPlay(rev,fast,ai){
  let len=3,lives=2,top=0,alives=2,atop=0,amsg="";
  const T=fast?[600,350]:[1100,800];
  const lab=(rev?" · à l'envers":"")+(fast?" · rapide":"");
  const ap=L=>Math.max(.05,ai.s+.15-(L-3)*(.16-ai.s*.08));
  const robo=()=>{if(!ai)return "";const ok=Math.random()<ap(len);if(ok){atop=Math.max(atop,len);return `🤖 ${ai.name} a réussi ✅`}alives--;return `🤖 ${ai.name} s'est trompé ❌`};
  const stat=()=>ai?` · ${ai.name} : ${"❤️".repeat(alives)}${"🤍".repeat(2-alives)}`:"";
  const finishGame=(who)=>{
   if(!ai)return endCard("Belle partie !",`Tu as retenu jusqu'à <b>${top||2} chiffres</b>.`,top,top+" chiffres"+lab,nombres,top>=6);
   const r=who==="ai-out"?1:top>atop?1:top===atop?0:-1;
   duelEnd(ai,r,`Toi : <b>${top||2}</b> chiffres · ${ai.name} : <b>${atop||2}</b> chiffres.`,nombres)};
  const round=()=>{
   const seq=Array.from({length:len},()=>Math.floor(Math.random()*10));
   main.innerHTML=head()+`<div class="card" style="text-align:center"><p class="hint">Tes vies : ${"❤️".repeat(lives)}${"🤍".repeat(2-lives)}${stat()} · ${len} chiffres${lab}</p><p class="prompt">👀 Regarde et écoute…</p><div class="bignum" id="bn">&nbsp;</div></div>`;
   seq.forEach((d,i)=>{later(()=>{$("#bn").textContent=d;speak(String(d),"fr-FR")},800+i*T[0]);later(()=>{$("#bn").innerHTML="&nbsp;"},800+i*T[0]+T[1])});
   later(()=>ask(seq),800+len*T[0]);
  };
  const ask=seq=>{
   const want=(rev?seq.slice().reverse():seq).join("");let cur="";
   main.innerHTML=head()+`<div class="card" style="text-align:center"><p class="prompt">✋ Tape les ${len} chiffres${rev?" <b>à l'envers</b> (le dernier d'abord)":" dans l'ordre"}.</p><div class="bignum" id="bn" aria-live="polite">&nbsp;</div>
   <div class="keypad">${[1,2,3,4,5,6,7,8,9].map(d=>`<button class="key" data-d="${d}">${d}</button>`).join("")}<button class="key alt" id="kc">⌫</button><button class="key" data-d="0">0</button><button class="key ok" id="kv" disabled>✔</button></div></div>`;
   const upd=()=>{$("#bn").textContent=cur||" ";$("#kv").disabled=cur.length!==len};
   $$(".key[data-d]").forEach(k=>k.onclick=()=>{if(cur.length<len){cur+=k.dataset.d;upd()}});
   $("#kc").onclick=()=>{cur=cur.slice(0,-1);upd()};
   $("#kv").onclick=()=>{
    const good=cur===want;if(good)top=Math.max(top,len);else lives--;
    const rm=robo();
    if(good&&len>=12)return finishGame("me");
    if(lives<=0)return finishGame("me");
    if(ai&&alives<=0)return later(()=>finishGame("ai-out"),100);
    if(good)len++;
    main.innerHTML=head()+`<div class="card" style="text-align:center"><div class="bigemo">${good?"✅":"🙂"}</div><p class="prompt">${good?"Bravo !":`Pas grave ! C'était <b>${want}</b>.`} ${good?"On ajoute un chiffre.":"On réessaie avec de nouveaux chiffres."}</p>${rm?`<p class="prompt">${rm}</p>`:""}</div>`;
    later(round,rm?2200:good?1200:2200);
   };
  };
  round();
 }
 ({memory,suite,consignes,chasse,nombres})[G.k]();
})();
