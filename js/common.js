/* Données et utilitaires communs – Le Défi du Temps */
const JOURS=["lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];
const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const NBJ=[31,28,31,30,31,30,31,31,30,31,30,31];
const ORD=["premier","deuxième","troisième","quatrième","cinquième","sixième","septième","huitième","neuvième","dixième","onzième","douzième"];
const TOPICS=[
 {k:"jours",s:"francais",t:"Les jours de la semaine",e:"📅",col:"var(--jours)",sub:"7 jours à connaître et à écrire",lesson:"lecon-jours.html"},
 {k:"mois",s:"francais",t:"Les mois de l'année",e:"🗓️",col:"var(--mois)",sub:"12 mois à connaître et à écrire",lesson:"lecon-mois.html"},
 {k:"annee",s:"maths",t:"Les jours de l'année",e:"🎂",col:"var(--annee)",sub:"365 jours, mois de 30 ou 31 jours",lesson:"lecon-annee.html"},
 {k:"romains",s:"maths",t:"Les chiffres romains",e:"🏛️",col:"var(--romains)",sub:"I, V, X… comme les Romains !",lesson:"lecon-romains.html"},
 {k:"alphabet",s:"anglais",t:"English : the alphabet",e:"🔤",col:"var(--alphabet)",sub:"Les 26 lettres en anglais",lesson:"lecon-alphabet.html"},
 {k:"phrases",s:"anglais",t:"English : basic phrases",e:"💬",col:"var(--phrases)",sub:"Dire bonjour, se présenter, être poli",lesson:"lecon-phrases.html"},
 {k:"nombres",s:"anglais",t:"English : numbers & colours",e:"🔢",col:"var(--nombres)",sub:"Compter jusqu'à 20 et dire les couleurs",lesson:"lecon-nombres.html"},
 {k:"tables",s:"maths",t:"Maths : les tables de multiplication",e:"✖️",col:"var(--tables)",sub:"Apprendre les tables de 2 à 9 et les retenir",lesson:"lecon-tables.html"},
 {k:"animaux",s:"anglais",t:"English : the animals",e:"🐻",col:"var(--animaux)",sub:"Ours, oiseau, grenouille, cheval… en anglais",lesson:"lecon-animaux.html"},
 {k:"futur",s:"francais",t:"Le futur : être, avoir, faire",e:"🚀",col:"var(--futur)",sub:"Conjuguer 3 verbes très importants au futur",lesson:"lecon-futur.html"},
 {k:"futur2",s:"francais",t:"Le futur : les verbes irréguliers",e:"🛸",col:"var(--futur2)",sub:"faire, aller, dire, venir, pouvoir, voir, vouloir, prendre",lesson:"lecon-futur2.html"},
 {k:"corps",s:"francais",t:"Orthographe : le corps humain",e:"🧍",col:"var(--corps)",sub:"Écrire les parties du corps, les mots de la famille de « bras » et le mot « cœur »",lesson:"lecon-corps.html"},
 {k:"portrait",s:"francais",t:"Orthographe : décrire une personne",e:"🧑‍🎨",col:"var(--portrait)",sub:"Cheveux, yeux, corps : les bons mots, leurs contraires et des expressions",lesson:"lecon-portrait.html"}
];
const SUBJECTS=[
 {k:"francais",t:"Français",e:"✍️",col:"#C2410C",sub:"Jours, mois, verbes au futur, corps et portrait"},
 {k:"maths",t:"Maths",e:"🔢",col:"#4338CA",sub:"Calendrier, chiffres romains, tables de multiplication"},
 {k:"anglais",t:"English",e:"🇬🇧",col:"#0E7490",sub:"Alphabet, phrases, nombres, couleurs et animaux"}];
const GAMES=[
 {k:"memory",t:"Memory",e:"🃏",page:"jeu-memory.html",sub:"Retrouve les paires de cartes",trains:"Mémoire visuelle · attention",unit:"paires"},
 {k:"suite",t:"La suite de couleurs",e:"🔴",page:"jeu-suite.html",sub:"Regarde, retiens, rejoue dans le même ordre",trains:"Mémoire de travail · concentration",unit:"couleurs"},
 {k:"consignes",t:"Le chef a dit",e:"📋",page:"jeu-consignes.html",sub:"Lis la consigne et fais exactement ce qui est demandé",trains:"Respect des consignes · lecture attentive",unit:"niveau"},
 {k:"chasse",t:"La grande chasse",e:"🔍",page:"jeu-chasse.html",sub:"Trouve tous les intrus cachés dans la grille",trains:"Attention sélective · patience",unit:"niveau"},
 {k:"nombres",t:"Les nombres secrets",e:"🔢",page:"jeu-nombres.html",sub:"Retiens les chiffres et redis-les",trains:"Mémoire des nombres · écoute",unit:"chiffres"}];
function duelTotal(){return Object.values(S.games||{}).reduce((a,g)=>a+((g.extra||{}).duelWins||0),0)}
/* ----- Révision des erreurs ----- */
function addDays(d,n){const t=new Date(d+"T12:00:00Z");t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function errKey(q){return (q.prompt||"")+"|"+JSON.stringify(q.answer)}
function addErrors(id,qs){S=load();const have=new Set(S.errs.map(e=>e.k));qs.forEach(q=>{const k=errKey(q);if(!have.has(k)){S.errs.push({k:k,id:id,q:JSON.parse(JSON.stringify(q)),due:addDays(today(),2)});have.add(k)}});S.errs=S.errs.slice(-60);save()}
function dueErrors(){S=load();return S.errs.filter(e=>e.due<=today())}
function resolveErrors(okKeys,badKeys){S=load();S.fixed=(S.fixed||0)+S.errs.filter(e=>okKeys.includes(e.k)).length;S.errs=S.errs.filter(e=>!okKeys.includes(e.k));S.errs.forEach(e=>{if(badKeys.includes(e.k))e.due=addDays(today(),1)});S.revs=(S.revs||0)+1;markDay();save()}
function backupDays(){S=load();if(S.hist.length<3)return null;if(!S.lastExport)return 999;return Math.round((Date.parse(today()+"T12:00:00Z")-Date.parse(S.lastExport+"T12:00:00Z"))/864e5)}
function backupBanner(){const d=backupDays();return d!==null&&d>=14?'<a class="card bkb" href="carnet.html#sauvegarde">💾 <b>Pense à sauvegarder ta progression</b> '+(d===999?"(jamais sauvegardée)":"(dernière sauvegarde il y a "+d+" jours)")+' · <u>Sauvegarder →</u></a>':""}
function recordGame(k,score,label,extra){S=load();const g=S.games[k]||{plays:0,best:0};g.plays++;if(score>g.best){g.best=score;g.bestLabel=label||String(score)}g.last=today();if(extra)g.extra=Object.assign(g.extra||{},extra);S.games[k]=g;markDay();save()}
const BLAGUES=[
 "Pourquoi le calendrier est stressé ? Parce que ses jours sont comptés !",
 "Quel est le mois le plus fatigant ? Mars… il faut toujours marcher !",
 "Le I voulait passer devant le V. Résultat : IV. Il a perdu 1 point, mais il a gagné une place !",
 "Février est le plus petit mois. Alors tous les 4 ans, il s'offre un jour en plus !",
 "Pourquoi presque tous les jours finissent par « di » ? Parce que dimanche, lui, l'a mis au début !",
 "Quel jour les chiffres romains préfèrent ? Le X-trême dimanche !"
];
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const strip=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"");
function toRoman(n){const m=[[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];let r="";for(const [v,s] of m){while(n>=v){r+=s;n-=v}}return r}
let _toasted=false;
function toast(m){try{let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),6000)}catch(e){}}
function voiceCheck(lang){try{const v=speechSynthesis.getVoices();if(v.length&&!_toasted&&!v.some(x=>x.lang.toLowerCase().startsWith((lang||"fr").slice(0,2).toLowerCase()))){_toasted=true;toast("🔇 Cet appareil n'a pas de voix pour cette langue. Les textes restent lisibles, mais le son peut manquer.")}}catch(e){}}
function speak(t,lang){try{const u=new SpeechSynthesisUtterance(t);u.lang=lang||"fr-FR";u.rate=((S.set||{}).rate)||.8;voiceCheck(u.lang);speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function speakSeq(list,lang){try{speechSynthesis.cancel();list.forEach(t=>{const u=new SpeechSynthesisUtterance(t);u.lang=lang||"en-GB";u.rate=.7;speechSynthesis.speak(u)})}catch(e){}}
/* Alphabet anglais : lettre, prononciation (écrite à la française), son lu par la synthèse, mot, image */
const ALPHA=[["A","éï","ay","apple","🍎","pomme"],["B","bi","bee","ball","⚽","ballon"],["C","si","see","cat","🐱","chat"],["D","di","dee","dog","🐶","chien"],["E","i","ee","egg","🥚","œuf"],["F","èf","eff","fish","🐟","poisson"],["G","dji","jee","girl","👧","fille"],["H","éïtch","aitch","hat","🎩","chapeau"],["I","aï","eye","ice cream","🍦","glace"],["J","djéï","jay","juice","🧃","jus"],["K","kéï","kay","kite","🪁","cerf-volant"],["L","èl","el","lion","🦁","lion"],["M","èm","em","moon","🌙","lune"],["N","èn","en","nose","👃","nez"],["O","oh","oh","orange","🍊","orange"],["P","pi","pee","pen","🖊️","stylo"],["Q","kiou","queue","queen","👑","reine"],["R","ar","ar","rabbit","🐰","lapin"],["S","ès","ess","sun","☀️","soleil"],["T","ti","tee","tree","🌳","arbre"],["U","iou","you","umbrella","☂️","parapluie"],["V","vi","vee","van","🚐","camionnette"],["W","dabeul-iou","double you","water","💧","eau"],["X","èks","ex","xylophone","🎶","xylophone"],["Y","ouaï","why","yellow","💛","jaune"],["Z","zèd","zed","zebra","🦓","zèbre"]];
const EN="en-GB";
function say(t){const b=$("#bubble");if(b)b.textContent=t}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function confetti(){let c=$("#confetti");if(!c){c=document.createElement("div");c.id="confetti";c.className="confetti";c.setAttribute("aria-hidden","true");document.body.appendChild(c)}const e=["🎉","⭐","✨","🎈","🌟"];for(let i=0;i<24;i++){const s=document.createElement("span");s.textContent=pick(e);s.style.left=Math.random()*100+"%";s.style.animationDelay=Math.random()*.6+"s";c.appendChild(s)}setTimeout(()=>c.innerHTML="",3200)}

/* Sauvegarde locale (facultative) */
const KEY="defi-temps-v2";
function load(){const d={name:"",scores:{},plan:{},hist:[],lessons:{},days:[],games:{},errs:[],set:{},seances:[],revs:0,fixed:0};try{return Object.assign(d,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){return d}}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function badge(sc){ // sc = {best,n}
 if(!sc)return {c:"none",t:"Pas encore fait"};
 const r=sc.best/sc.n;
 if(r>=.9)return {c:"ok",t:"🌟 Maîtrisé ("+sc.best+"/"+sc.n+")"};
 if(r>=.6)return {c:"mid",t:"👍 En progrès ("+sc.best+"/"+sc.n+")"};
 return {c:"ko",t:"📚 À revoir ("+sc.best+"/"+sc.n+")"};
}

/* En-tête commun */
function applySettings(){try{const s=S.set||{};document.body.style.fontSize=({grand:"21px",tres:"25px"})[s.font]||"";document.body.classList.toggle("calm",!!s.calm)}catch(e){}}
function shell(active,msg){applySettings();try{var m=location.pathname.match(/lecon-([a-z0-9]+)\.html/);if(active==="lecons"&&m)recordLesson(m[1])}catch(e){}
 const nav=[["index.html","home","🏠 Accueil"],["seance.html","seance","⭐ Ma séance"],["lecons.html","lecons","📖 Leçons"],["evaluations.html","evals","📝 Évaluations"],["jeux.html","jeux","🧠 Jeux"],["fiches.html","fiches","✏️ Fiches"],["carnet.html","carnet","🏅 Mon carnet"],["parents.html","parents","👨‍👩‍👦 Parents"]];
 $("#shell").innerHTML=`<header>
  <svg id="mascot" viewBox="0 0 100 100" aria-hidden="true">
   <circle cx="24" cy="16" r="11" fill="#29ABE2" stroke="#0B2A4A" stroke-width="4"/><circle cx="76" cy="16" r="11" fill="#29ABE2" stroke="#0B2A4A" stroke-width="4"/>
   <circle cx="50" cy="56" r="40" fill="#FFFFFF" stroke="#0B2A4A" stroke-width="4"/>
   <circle cx="37" cy="48" r="7" fill="#fff" stroke="#0B2A4A" stroke-width="3"/><circle cx="63" cy="48" r="7" fill="#fff" stroke="#0B2A4A" stroke-width="3"/>
   <circle cx="38" cy="49" r="3" fill="#0B2A4A"/><circle cx="64" cy="49" r="3" fill="#0B2A4A"/>
   <path d="M33 64 Q50 82 67 64" fill="#fff" stroke="#0B2A4A" stroke-width="4" stroke-linecap="round"/></svg>
  <div class="bubble" id="bubble" role="status" aria-live="polite">${esc(msg||"Salut ! Moi, c'est Tic-Tac.")}</div></header>
  <nav class="main" aria-label="Menu principal">${nav.map(([h,k,l])=>`<a href="${h}" ${active===k?'aria-current="page"':""}>${l}</a>`).join("")}</nav>`;
}

/* Éléments interactifs des leçons */
function wireLesson(){
 $$("[data-speak]").forEach(b=>b.addEventListener("click",()=>speak(b.dataset.speak,b.dataset.lang)));
 $$(".qa").forEach(q=>{const b=$("button",q),a=$(".ans",q);b.addEventListener("click",()=>{a.hidden=!a.hidden;b.setAttribute("aria-expanded",String(!a.hidden))})});
 $$(".cc").forEach(initCopycat);
}
/* Regarde – Cache – Écris – Vérifie (sans note) */
function initCopycat(el){
 const lang=el.dataset.lang||"fr-FR",en=lang.startsWith("en");
 const words=el.dataset.words.split(el.dataset.sep||",");let i=0,ph="look";
 const speak=t=>window.speak(t,lang);
 const norm=s=>en?s.toLowerCase().replace(/[’`]/g,"'").replace(/[.,!?]/g,"").replace(/\s+/g," ").trim():s.toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g," ").trim();
 function draw(){
  const w=words[i];
  if(ph==="look"){el.innerHTML=`<div class="hint">Étape 1 – Je <b>regarde</b> bien le mot (mot ${i+1}/${words.length})</div><div class="cc-word">${w}</div><div class="row" style="justify-content:center"><button class="btn alt" data-s>🔊 Écouter</button><button class="btn big" data-n>🙈 Je cache le mot</button></div>`;
   $("[data-s]",el).onclick=()=>speak(w);$("[data-n]",el).onclick=()=>{ph="write";draw()}}
  else if(ph==="write"){el.innerHTML=`<div class="hint">Étape 2 – J'<b>écris</b> le mot de mémoire</div><div class="cc-word hid" style="font-size:${en?"1.6rem":"2.4rem"}">${w.split(" ").map(x=>"•".repeat(x.length)).join("&nbsp;&nbsp; ")}</div><input class="txt" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Écris le mot"><div class="row" style="margin-top:10px"><button class="btn big" data-v>✔️ Vérifier</button><button class="btn alt" data-r>👀 Revoir le mot</button></div>`;
   const inp=$("input",el);inp.focus();const chk=()=>{if(inp.value.trim()){ph="check";el.dataset.v=inp.value.trim().toLowerCase();draw()}};
   $("[data-v]",el).onclick=chk;inp.addEventListener("keydown",e=>{if(e.key==="Enter")chk()});$("[data-r]",el).onclick=()=>{ph="look";draw()}}
  else{const v=el.dataset.v,ok=norm(v)===norm(w),acc=!ok&&!en&&strip(v)===strip(w);
   el.innerHTML=`<div class="hint">Étape 3 – Je <b>vérifie</b> lettre par lettre</div><div class="cc-word">${w}</div><div class="fb ${ok?"good":acc?"mid":"bad"}">${ok?"✅ Bravo, bien écrit !":acc?"Presque ! Il manque un accent ou il y en a un en trop.":"Tu as écrit « "+esc(v)+" ». Compare avec le modèle, puis réessaie !"}</div><div class="row" style="margin-top:10px">${ok?"":'<button class="btn alt" data-a>🔁 Réessayer ce mot</button>'}<button class="btn big" data-n>${i<words.length-1?"Mot suivant →":"Recommencer la liste 🔁"}</button></div>`;
   const a=$("[data-a]",el);if(a)a.onclick=()=>{ph="look";draw()};
   $("[data-n]",el).onclick=()=>{i=(i+1)%words.length;ph="look";draw()};if(ok)confetti()}
 }
 draw();
}
document.addEventListener("DOMContentLoaded",()=>{if($(".cc,[data-speak],.qa"))wireLesson()});

/* Phrases de base en anglais : [anglais, français] */
const PH_GROUPS=[
 {t:"👋 Dire bonjour et au revoir",items:[["Hello!","Bonjour !"],["Hi!","Salut !"],["Good morning!","Bonjour ! (le matin)"],["Good night!","Bonne nuit !"],["Goodbye!","Au revoir !"],["See you tomorrow!","À demain !"]]},
 {t:"🙏 Être poli",items:[["Please.","S'il te plaît."],["Thank you.","Merci."],["You're welcome.","De rien."],["Sorry.","Désolé."],["Excuse me.","Excusez-moi."]]},
 {t:"🙋 Se présenter",items:[["Hello, how are you?","Bonjour, comment vas-tu ?"],["I'm fine, thank you.","Ça va bien, merci."],["What's your name?","Comment tu t'appelles ?"],["My name is Tom.","Je m'appelle Tom."],["How old are you?","Quel âge as-tu ?"],["I'm eight years old.","J'ai huit ans."]]},
 {t:"🏫 En classe",items:[["Yes, please.","Oui, s'il te plaît."],["No, thank you.","Non, merci."],["I don't understand.","Je ne comprends pas."],["Can you help me?","Peux-tu m'aider ?"],["I like football.","J'aime le football."]]}
];
const PH=PH_GROUPS.flatMap(g=>g.items);

/* Nombres et couleurs en anglais */
const NUM=[["1","one","un"],["2","two","deux"],["3","three","trois"],["4","four","quatre"],["5","five","cinq"],["6","six","six"],["7","seven","sept"],["8","eight","huit"],["9","nine","neuf"],["10","ten","dix"],["11","eleven","onze"],["12","twelve","douze"],["13","thirteen","treize"],["14","fourteen","quatorze"],["15","fifteen","quinze"],["16","sixteen","seize"],["17","seventeen","dix-sept"],["18","eighteen","dix-huit"],["19","nineteen","dix-neuf"],["20","twenty","vingt"]];
const COL=[["red","rouge","#D32F2F"],["blue","bleu","#1976D2"],["green","vert","#2E7D32"],["yellow","jaune","#FBC02D"],["orange","orange","#F57C00"],["pink","rose","#EC407A"],["purple","violet","#7B1FA2"],["black","noir","#212121"],["white","blanc","#FFFFFF"],["brown","marron","#6D4C41"]];

/* Animaux en anglais : [anglais, français, emoji, prononciation approximative, groupe] */
const ANIM=[
 ["dog","chien","🐶","dogue","maison"],["cat","chat","🐱","cat","maison"],["rabbit","lapin","🐰","rabbite","maison"],["mouse","souris","🐭","maouss","maison"],["cow","vache","🐮","kaou","maison"],
 ["pig","cochon","🐷","pigue","maison"],["sheep","mouton","🐑","chip","maison"],["horse","cheval","🐴","horss","maison"],["duck","canard","🦆","deuk","maison"],["chicken","poule","🐔","tchikine","maison"],
 ["bear","ours","🐻","bèr","nature"],["bird","oiseau","🐦","beurd","nature"],["frog","grenouille","🐸","frogue","nature"],["fox","renard","🦊","foxe","nature"],["wolf","loup","🐺","ououlf","nature"],
 ["owl","hibou","🦉","aoul","nature"],["fish","poisson","🐟","fiche","nature"],["turtle","tortue","🐢","teurtle","nature"],["spider","araignée","🕷️","spaïdeur","nature"],["butterfly","papillon","🦋","beteurflaï","nature"],
 ["lion","lion","🦁","laïeune","safari"],["elephant","éléphant","🐘","élifeunte","safari"],["monkey","singe","🐵","monki","safari"],["tiger","tigre","🐯","taïgueur","safari"],["giraffe","girafe","🦒","djirafe","safari"],
 ["snake","serpent","🐍","sneïke","safari"],["penguin","pingouin","🐧","pingouine","safari"]];
const ANIM_GROUPS=[["maison","🏡 À la maison et à la ferme"],["nature","🌳 Dans la nature"],["safari","🦁 Au zoo et en safari"]];
/* Le futur : être, avoir, faire */
const FUT={
 etre:{inf:"être",f:["serai","seras","sera","serons","serez","seront"],p:["suis","es","est","sommes","êtes","sont"],ctx:"à l'école"},
 avoir:{inf:"avoir",f:["aurai","auras","aura","aurons","aurez","auront"],p:["ai","as","a","avons","avez","ont"],ctx:"un nouveau jeu"},
 faire:{inf:"faire",f:["ferai","feras","fera","ferons","ferez","feront"],p:["fais","fais","fait","faisons","faites","font"],ctx:"du vélo"}};
/* Le futur : verbes irréguliers (faire, aller, dire, venir, pouvoir, voir, vouloir, prendre) */
const FUT2={
 faire:{inf:"faire",rad:"fe",f:["ferai","feras","fera","ferons","ferez","feront"],p:["fais","fais","fait","faisons","faites","font"],ctx:"du vélo"},
 aller:{inf:"aller",rad:"i",f:["irai","iras","ira","irons","irez","iront"],p:["vais","vas","va","allons","allez","vont"],ctx:"au parc"},
 dire:{inf:"dire",rad:"di",f:["dirai","diras","dira","dirons","direz","diront"],p:["dis","dis","dit","disons","dites","disent"],ctx:"bonjour"},
 venir:{inf:"venir",rad:"vien",f:["viendrai","viendras","viendra","viendrons","viendrez","viendront"],p:["viens","viens","vient","venons","venez","viennent"],ctx:"à la fête"},
 pouvoir:{inf:"pouvoir",rad:"pou",f:["pourrai","pourras","pourra","pourrons","pourrez","pourront"],p:["peux","peux","peut","pouvons","pouvez","peuvent"],ctx:"jouer dehors"},
 voir:{inf:"voir",rad:"ve",f:["verrai","verras","verra","verrons","verrez","verront"],p:["vois","vois","voit","voyons","voyez","voient"],ctx:"un film"},
 vouloir:{inf:"vouloir",rad:"vou",f:["voudrai","voudras","voudra","voudrons","voudrez","voudront"],p:["veux","veux","veut","voulons","voulez","veulent"],ctx:"un gâteau"},
 prendre:{inf:"prendre",rad:"pren",f:["prendrai","prendras","prendra","prendrons","prendrez","prendront"],p:["prends","prends","prend","prenons","prenez","prennent"],ctx:"le bus"}};
const subj2=(F,p)=>p[0]==="je"?(/^[aeiouyéèê]/.test(F.f[0])?"j'":"je "):p[1]+" ";
/* Le corps humain : [mot avec article, mot seul, indice] */
const BODY=[
 ["la tête","tête","On y trouve les yeux, le nez et la bouche.","corps"],
 ["les cheveux","cheveux","Ils poussent sur la tête et on les coiffe.","corps"],
 ["les yeux","yeux","On s'en sert pour voir.","corps"],
 ["le cou","cou","Il relie la tête au reste du corps.","corps"],
 ["le bras","bras","Il va de l'épaule à la main.","corps"],
 ["l'épaule","épaule","Elle est tout en haut du bras.","corps"],
 ["le coude","coude","On le plie au milieu du bras.","corps"],
 ["le ventre","ventre","On y sent la faim quand on n'a pas mangé.","corps"],
 ["la main","main","Elle a cinq doigts et sert à attraper.","corps"],
 ["la jambe","jambe","On s'en sert pour marcher et courir.","corps"],
 ["le genou","genou","Il plie au milieu de la jambe.","corps"],
 ["la cheville","cheville","Elle relie la jambe au pied.","corps"],
 ["le pied","pied","On met une chaussure dessus.","corps"],
 ["les orteils","orteils","Ce sont les doigts du pied.","corps"],
 ["le front","front","Il est au-dessus des sourcils.","visage"],
 ["les sourcils","sourcils","Ils sont juste au-dessus des yeux.","visage"],
 ["l'œil","œil","On l'ouvre le matin, on le ferme pour dormir.","visage"],
 ["les oreilles","oreilles","On s'en sert pour entendre.","visage"],
 ["le nez","nez","On sent les odeurs avec lui.","visage"],
 ["la joue","joue","Elle est sur le côté du visage, sous l'œil.","visage"],
 ["la bouche","bouche","On y a les dents et la langue.","visage"],
 ["le menton","menton","Il est sous la bouche.","visage"],
 ["les phalanges","phalanges","Ce sont les petits os qui forment chaque doigt.","main"],
 ["l'ongle","ongle","Il protège le bout du doigt.","main"],
 ["le doigt","doigt","Il y en a cinq au bout de chaque main.","main"],
 ["le dos de la main","dos de la main","C'est le côté de la main opposé à la paume.","main"]];
/* Décrire une personne : [mot, sens, groupe] */
const PORTRAIT=[
 ["frisés","qui font de petites vagues serrées","cheveux"],["crépus","très frisés, en petites boucles serrées","cheveux"],["bouclés","qui forment des boucles","cheveux"],
 ["lisses","tout plats, sans boucle","cheveux"],["raides","bien droits, qui ne bouclent pas","cheveux"],
 ["rares","peu nombreux","cheveux"],["clairsemés","peu nombreux et espacés","cheveux"],["chauve","qui n'a plus de cheveux","cheveux"],
 ["abondants","très nombreux","cheveux"],["épais","nombreux et serrés","cheveux"],
 ["blond","de couleur jaune clair","couleur"],["châtain","brun clair, entre le blond et le brun","couleur"],["brun","de couleur foncée","couleur"],["noir","de la couleur de la nuit","couleur"],
 ["roux","de couleur orange cuivré","couleur"],["gris","de la couleur de la cendre","couleur"],["grisonnant","qui devient gris avec l'âge","couleur"],["poivre et sel","mélange de poils noirs et blancs","couleur"],
 ["globuleux","bien ronds et qui ressortent","yeux"],["en amande","allongés, avec les bouts pointus","yeux"],["cernés","entourés d'un cercle sombre (fatigue)","yeux"],
 ["marron","de la couleur du chocolat","yeuxc"],["noisette","entre le vert et le marron","yeuxc"],["vairon","d'un œil d'une couleur et de l'autre œil d'une autre couleur","yeuxc"],
 ["maigre","qui a très peu de graisse","corps"],["maigrichon","un peu trop maigre","corps"],["squelettique","extrêmement maigre","corps"],["menu","petit et mince","corps"],
 ["chétif","petit et faible","corps"],["svelte","mince et élancé","corps"],["frêle","fin et fragile","corps"],
 ["gras","qui a beaucoup de graisse","corps"],["gros","large, de forte taille","corps"],["rond","un peu gros, tout en rondeurs","corps"],["obèse","très gros","corps"],
 ["corpulent","de forte carrure","corps"],["robuste","solide, résistant","corps"],["trapu","court et large, solide","corps"],["vigoureux","fort et plein d'énergie","corps"]];
const EXPR=[["ouvrir l'œil","faire très attention, être vigilant"],["en un clin d'œil","très vite, en un instant"],["sauter aux yeux","être évident, se voir tout de suite"]];
const PERS=[["je","j'",0],["tu","tu",1],["il","il",2],["elle","elle",2],["on","on",2],["nous","nous",3],["vous","vous",4],["ils","ils",5],["elles","elles",5]];
const subj=(v,p)=>p[0]==="je"?(v==="avoir"?"j'":"je "):p[1]+" ";const swatch=c=>`<span style="display:inline-block;width:56px;height:56px;border-radius:12px;border:3px solid #0B2A4A;background:${c};vertical-align:middle"></span>`;

/* ===== Progression : historique, série, niveaux, médailles ===== */
function today(){return new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function markDay(){const t=today();if(S.days.indexOf(t)<0){S.days.push(t);if(S.days.length>400)S.days.shift()}}
function recordAttempt(id,sc,n){S=load();S.hist.push({id:id,sc:sc,n:n,d:today(),t:Date.now()});if(S.hist.length>600)S.hist.shift();markDay();save()}
function recordLesson(k){S=load();if(!S.lessons[k])S.lessons[k]=today();markDay();save()}
function streaks(){const ds=S.days.slice().sort();const day=s=>Math.round(Date.parse(s+"T12:00:00Z")/864e5);let best=0,run=0,prev=null;ds.forEach(s=>{const d=day(s);if(d===prev)return;run=(prev!==null&&d===prev+1)?run+1:1;prev=d;if(run>best)best=run});const cur=(prev!==null&&day(today())-prev<=1)?run:0;return {cur:cur,best:best}}
const LEVELS=["Apprenti du temps","Petit explorateur","Explorateur","Aventurier","Super élève","Maître du temps","Champion","Légende"];
function levelOf(){let x=0;for(const k in S.lessons)x+=20;for(const id in S.scores)x+=S.scores[id].best*10;x+=S.hist.length*5;for(const g in (S.games||{}))x+=Math.min(S.games[g].plays,20)*4;const l=Math.min(Math.floor(x/150),LEVELS.length-1);return {xp:x,n:l+1,name:LEVELS[l],from:l*150,next:l>=LEVELS.length-1?null:(l+1)*150}}
function okTest(id){const c=S.scores[id];return !!c&&c.best/c.n>=.9}
function lv1(k){return EVALS[k].tests.filter(x=>x.lvl!==2)}
function lv2(k){return EVALS[k].tests.filter(x=>x.lvl===2)}
function topicPct(k){const t=lv1(k);let s=0;t.forEach(x=>{const c=S.scores[x.id];if(c)s+=c.best/c.n});return Math.round(100*s/t.length)}
function topicMastered(k){return lv1(k).every(x=>okTest(x.id))}
function improved(){return Object.keys(S.scores).some(id=>{const h=S.hist.filter(x=>x.id===id);return h.length>1&&Math.max.apply(null,h.map(x=>x.sc))>h[0].sc})}
const BADGES=[
["pas","👣","Premier pas","Faire sa première évaluation",()=>S.hist.length>=1],
["lec","📖","Lecteur","Lire une première leçon",()=>Object.keys(S.lessons).length>=1],
["cur","🔭","Grand curieux","Lire toutes les leçons",()=>Object.keys(S.lessons).length>=TOPICS.length],
["jours","📅","Roi des jours","Maîtriser les jours de la semaine",()=>topicMastered("jours")],
["mois","🗓️","Roi des mois","Maîtriser les mois",()=>topicMastered("mois")],
["annee","🌍","Maître de l'année","Maîtriser les jours de l'année",()=>topicMastered("annee")],
["romains","🏛️","Romain","Maîtriser les chiffres romains",()=>topicMastered("romains")],
["alphabet","🔤","ABC","Maîtriser l'alphabet anglais",()=>topicMastered("alphabet")],
["phrases","💬","Bavard","Maîtriser les phrases de base",()=>topicMastered("phrases")],
["nombres","🎨","Compteur","Maîtriser nombres et couleurs",()=>topicMastered("nombres")],
["tables","✖️","Roi des tables","Maîtriser les tables de multiplication",()=>topicMastered("tables")],
["fe","🇬🇧","English champion","Maîtriser alphabet, phrases et nombres",()=>topicMastered("alphabet")&&topicMastered("phrases")&&topicMastered("nombres")],
["fin","🏆","Contrôle final","Réussir un contrôle final (90 % ou plus)",()=>okTest("final")||okTest("final-english")||okTest("final-maths")],
["par","💯","Sans faute","Obtenir 100 % à une évaluation",()=>Object.keys(S.scores).some(id=>S.scores[id].best===S.scores[id].n)],
["prog","📈","En progrès","Améliorer son score après un premier essai",()=>improved()],
["dix","🎯","10 évaluations","Faire 10 évaluations",()=>S.hist.length>=10],
["s3","🔥","3 jours de suite","S'entraîner 3 jours d'affilée",()=>streaks().best>=3],
["s7","🌋","7 jours de suite","S'entraîner 7 jours d'affilée",()=>streaks().best>=7],
["eclair","⚡","Éclair","Réussir (90 %) une évaluation chronométrée de niveau 2",()=>Object.keys(EVALS).some(k=>lv2(k).some(x=>okTest(x.id)))],
["foudre","🌩️","Foudre","Réussir toutes les évaluations de niveau 2 des tables",()=>EVALS.tables&&lv2("tables").length>0&&lv2("tables").every(x=>okTest(x.id))],
["memo","🐘","Mémoire d'éléphant","Réussir le memory difficile (16 cartes)",()=>((S.games||{}).memory||{best:0}).best>=8],
["simon","🎨","Suite parfaite","Rejouer une suite de 6 couleurs",()=>((S.games||{}).suite||{best:0}).best>=6],
["chef","📋","Super consigne","Réussir le niveau 3 du chef a dit",()=>((S.games||{}).consignes||{best:0}).best>=3],
["chas","🔍","Œil de lynx","Réussir le niveau 3 de la grande chasse",()=>((S.games||{}).chasse||{best:0}).best>=3],
["nbs","🧮","Nombres secrets","Retenir 6 chiffres d'affilée",()=>((S.games||{}).nombres||{best:0}).best>=6],
["f2","🛸","Roi du futur","Maîtriser le futur des verbes irréguliers",()=>topicMastered("futur2")],
["corps","🧍","Expert du corps","Maîtriser l'orthographe du corps humain",()=>topicMastered("corps")],
["portrait","🧑‍🎨","Portraitiste","Maîtriser les mots pour décrire une personne",()=>topicMastered("portrait")],
["roit","👑","Roi des tables","Réussir (90 %) les 8 évaluations « une table à la fois » de niveau 1",()=>lv1("tablesUne").every(x=>okTest(x.id))],
["duel1","🤖","Vainqueur de Robo","Gagner un duel contre Robo",()=>duelTotal()>=1],
["duel5","🏆","Roi des duels","Gagner 5 duels contre Robo",()=>duelTotal()>=5],
["seance1","⭐","Première séance","Terminer une séance du jour",()=>(S.seances||[]).length>=1],
["seance5","🌟","Séances régulières","Terminer 5 séances du jour",()=>(S.seances||[]).length>=5],
["revis","🔁","Réviseur","Corriger 5 erreurs grâce à la révision",()=>(S.fixed||0)>=5],
["joueur","🎮","Joueur complet","Essayer les 5 jeux d'attention",()=>GAMES.every(g=>((S.games||{})[g.k]||{plays:0}).plays>0)]];
function earned(){const o={};BADGES.forEach(b=>{try{if(b[4]())o[b[0]]=1}catch(e){}});return o}
