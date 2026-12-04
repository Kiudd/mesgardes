
const RATE=12.31,KEY="mes-gardes-v1",MAPS="https://www.google.com/maps/dir/?api=1&destination=";
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parse=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mondayOf=d=>{const x=addD(d,-((d.getDay()+6)%7));x.setHours(0,0,0,0);return x};
const mins=t=>{const[h,m]=t.split(":").map(Number);return h*60+m};
const hrs=s=>Math.max(0,(mins(s.end)-mins(s.start))/60);
const eur=n=>n.toFixed(2).replace(".",",")+" €";
const hfmt=h=>{const m=Math.round(h*60);return Math.floor(m/60)+"h"+pad(m%60)};
const short=a=>a.length>24?a.slice(0,23)+"…":a;
const isoWeek=d=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7)};
const SH=["LUN","MAR","MER","JEU","VEN","SAM","DIM"];
let S={children:[],sessions:[]},view="plan",mode="day",cur=new Date(),q="";
try{const r=localStorage.getItem(KEY);if(r)S=JSON.parse(r)}catch(e){}
if(!S.children.length&&!S.sessions.length){
 const m=mondayOf(new Date()),d=n=>iso(addD(m,n)),P="Maison des parents, 12 rue des Lilas, 75020 Paris",C="Crèche Les Petits Loups, 5 avenue de la République, 75011 Paris";
 S={children:[{id:1,name:"Léa",age:"2 ans",status:"current",home:P,drop:C},{id:2,name:"Noah",age:"8 mois",status:"current",home:"Maison de Noah, 3 rue Victor Hugo, 75020 Paris",drop:"3 rue Victor Hugo, 75020 Paris"},{id:3,name:"Emma",age:"3 ans",status:"past",home:"",drop:""}],
 sessions:[{id:1,childId:1,date:d(0),start:"08:00",end:"17:30",stops:[{time:"08:00",addr:P,note:"Récupérer chez les parents"},{time:"12:30",addr:"Parc des Buttes-Chaumont, 75019 Paris",note:"Sortie au parc"},{time:"17:30",addr:C,note:"Déposer à la crèche"}]},{id:2,childId:2,date:d(1),start:"09:00",end:"16:00",from:"Maison de Noah, 3 rue Victor Hugo, 75020 Paris",to:"3 rue Victor Hugo, 75020 Paris"},{id:3,childId:1,date:d(2),start:"08:00",end:"12:00",from:P,to:C},{id:4,childId:2,date:d(2),start:"10:00",end:"15:00",from:"",to:""},{id:5,childId:3,date:d(-20),start:"08:00",end:"18:00",from:"",to:""}]};
}
S.sessions.forEach(s=>{if(!s.stops){s.stops=[];if(s.from)s.stops.push({time:s.start,addr:s.from,note:"Récupérer"});if(s.to)s.stops.push({time:s.end,addr:s.to,note:"Déposer"})}});
S.notes=S.notes||[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const nid=a=>a.reduce((m,x)=>Math.max(m,x.id),0)+1;
const kid=id=>S.children.find(c=>c.id===id);
const kc=id=>"k"+(S.children.findIndex(c=>c.id===id)%4);
const total=id=>{const l=S.sessions.filter(s=>s.childId===id);return{h:l.reduce((a,s)=>a+hrs(s),0),n:l.length}};
const byStart=(a,b)=>mins(a.start)-mins(b.start);
const dayS=d=>S.sessions.filter(s=>s.date===d&&kid(s.childId));
const goBtn=a=>a?`<a class="go" href="${MAPS+encodeURIComponent(a)}" target="_blank" rel="noopener">📍 Y aller</a>`:"";

function stops(d){const o=[];dayS(d).forEach(s=>{const l=s.stops||[];if(!l.length)o.push({t:s.start,s,a:"",n:"Début de la garde"});l.forEach(x=>o.push({t:x.time,s,a:x.addr,n:x.note}))});return o.sort((x,y)=>mins(x.t)-mins(y.t))}
function agenda(d,hl){const l=stops(d);if(!l.length)return`<div class="empty">Rien de prévu ce jour-là.</div>`;
 return l.map(x=>`<div class="stop ${hl&&x.s.id===hl?"me":""}"><div class="st">${x.t}</div><div class="sd ${kc(x.s.childId)}"></div><div class="sb"><b>${esc(kid(x.s.childId).name)}${x.n?" · "+esc(x.n):""}</b><small>${x.a?esc(x.a):"Pas d’adresse"}</small>${goBtn(x.a)}</div></div>`).join("")}
function lanes(l){const res=[],ends=[];let grp=[],gEnd=0;
 const flush=()=>{const n=Math.max(1,...grp.map(x=>x.lane+1));grp.forEach(x=>res.push({s:x.s,lane:x.lane,ln:n}));grp=[]};
 l.forEach(s=>{const st=mins(s.start),en=mins(s.end);if(grp.length&&st>=gEnd){flush();ends.length=0}
  let i=ends.findIndex(e=>e<=st);if(i<0)i=ends.length;ends[i]=en;grp.push({s,lane:i});gEnd=Math.max(gEnd,en)});
 flush();return res}
function grid(days,px){
 const all=S.sessions.filter(s=>days.includes(s.date)&&kid(s.childId));
 let a=7,b=19;all.forEach(s=>{a=Math.min(a,Math.floor(mins(s.start)/60));b=Math.max(b,Math.ceil(mins(s.end)/60))});
 const H=b-a,T=iso(new Date()),n=days.length,cols=`56px repeat(${n},minmax(0,1fr))`;
 const head=`<div class="gh" style="grid-template-columns:${cols}"><div class="wk">${n>1?"S "+isoWeek(parse(days[0])):""}</div>`+days.map(d=>{const x=parse(d);return`<button class="dp ${d===T?"today":""}" data-act="goday" data-d="${d}"><small>${SH[(x.getDay()+6)%7]}</small>${pad(x.getDate())}/${pad(x.getMonth()+1)}${S.notes.some(n=>n.date===d)?" 📝":""}</button>`}).join("")+`</div>`;
 const lab=`<div class="hl" style="height:${H*px}px">`+Array.from({length:H+1},(_,i)=>`<i style="top:${i*px}px">${pad(a+i)}:00</i>`).join("")+`</div>`;
 const cs=days.map(d=>`<div class="col" style="height:${H*px}px">`+lanes(all.filter(s=>s.date===d).sort(byStart)).map(({s,lane,ln})=>{
  const top=(mins(s.start)-a*60)*px/60,h=Math.max(30,hrs(s)*px);
  return`<button class="ev ${kc(s.childId)}" data-act="sess" data-id="${s.id}" style="top:${top}px;height:${h-3}px;left:calc(${lane}*100%/${ln} + 2px);width:calc(100%/${ln} - 4px)"><b>${esc(kid(s.childId).name)}</b><span>${s.start} – ${s.end}</span>${(s.stops||[]).slice().sort((x,y)=>mins(x.time)-mins(y.time)).map(x=>`<span>${x.time} · ${esc(short(x.addr||x.note||""))}</span>`).join("")}</button>`}).join("")+`</div>`).join("");
 const nw=new Date(),nm=nw.getHours()*60+nw.getMinutes();
 const now=days.includes(T)&&nm>=a*60&&nm<=b*60?`<div class="now" style="top:${(nm-a*60)*px/60}px"><i>${pad(nw.getHours())}:${pad(nw.getMinutes())}</i></div>`:"";
 return`<div class="gscroll"><div class="${n>1?"gw":""}">${head}<div class="tb" style="grid-template-columns:${cols};--px:${px}px">${lab}${cs}${now}</div></div></div>`}

const SRC=["Crèche","École","Parents","Autre"];
const FAV=[["music","🎵","Musique préférée","ex : une comptine, un artiste…"],["cake","🍰","Gâteau préféré","ex : gâteau au chocolat"],["food","🍽️","Plat préféré","ex : purée de carottes"],["toy","🧸","Doudou / jouet préféré","ex : Lapinou, les Lego"],["activity","🎨","Activité préférée","ex : peinture, parc"],["nap","😴","Heures de sieste","ex : 13h – 15h"],["bottle","🍼","Biberon / repas (horaires)","ex : biberon 10h et 16h, déjeuner 12h"],["meds","💊","Médicaments","ex : Doliprane si fièvre (prescrit)"],["allergy","⚠️","Allergies / à éviter","ex : œufs, arachides"],["contact","📞","Contact d’urgence des parents","ex : Maman : 06 12 34 56 78"],["more","✨","Autre","ex : peur du noir"]];
const TRAITS=["Énergique","Timide","Calme","Curieux","Câlin","Joueur","Sociable","Sensible","Têtu","Rieur","Indépendant","Gourmand"];
const telOf=s=>{const m=String(s||"").match(/\+?\d[\d .-]{7,}\d/);return m?m[0].replace(/[^\d+]/g,""):""};
const traitRow=c=>(c.traits||[]).length?`<div class="tr-row">${c.traits.map(x=>`<span class="trait">${esc(x)}</span>`).join("")}</div>`:"";
function notesList(d,ro){return S.notes.filter(n=>n.date===d&&(!n.childId||kid(n.childId))).map(n=>`<div class="note"><div class="nh"><span class="chip ${n.childId?kc(n.childId):"k3"}">${n.childId?esc(kid(n.childId).name):"Général"}</span><span class="src">${esc(n.src)}</span><small>${n.time||""}</small>${ro?"":`<span class="sp"></span><button data-act="editnote" data-id="${n.id}">Modifier</button><button data-act="delnote" data-id="${n.id}">Supprimer</button>`}</div><p>${esc(n.text)}</p></div>`).join("")}
function notesPanel(d){const ids=[...new Set(dayS(d).map(s=>s.childId))],cs=ids.length?ids.map(kid):S.children;
 const opts=cs.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join("")+`<option value="0">Général</option>`;
 return`<section class="panel" style="margin-top:16px"><h2>📝 Carnet de transmissions</h2><p class="sub" style="margin-bottom:10px">Les infos de la crèche, de l’école ou des parents</p><div class="row"><select id="n-k">${opts}</select><select id="n-s">${SRC.map(x=>`<option>${x}</option>`).join("")}</select></div><textarea id="n-t" rows="3" placeholder="Ex : a bien mangé, sieste de 2h, un peu de fièvre, goûter à prévoir demain…"></textarea><button class="btn" data-act="addnote" data-d="${d}">+ Ajouter la note</button>${notesList(d)||`<div class="empty" style="margin-top:6px">Aucune transmission notée ce jour-là.</div>`}</section>`}
function render(){
 document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("on",b.dataset.view===view));
 $("#main").innerHTML=view==="dash"?dash():view==="plan"?plan():kids();
}
function plan(){
 const T=iso(new Date());let label,body;
 if(mode==="day"){const d=iso(cur),l=dayS(d),h=l.reduce((a,s)=>a+hrs(s),0);
  label=cur.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
  body=`<div class="dayv"><div><section class="panel"><h2>Ma journée</h2><p class="sub" style="margin-bottom:12px">${l.length} garde${l.length>1?"s":""} · ${hfmt(h)} · ${eur(h*RATE)}</p>${agenda(d)}</section>${notesPanel(d)}</div><section>${grid([d],72)}</section></div>`;
 }else if(mode==="week"){const m=mondayOf(cur),days=[0,1,2,3,4,5,6].map(i=>iso(addD(m,i)));
  const f=x=>x.toLocaleDateString("fr-FR",{day:"numeric",month:"short"});label=f(m)+" – "+f(addD(m,6));body=grid(days,64);
 }else{const f=new Date(cur.getFullYear(),cur.getMonth(),1),off=(f.getDay()+6)%7,dim=new Date(cur.getFullYear(),cur.getMonth()+1,0).getDate(),rows=Math.ceil((off+dim)/7),st=addD(f,-off);
  label=cur.toLocaleDateString("fr-FR",{month:"long",year:"numeric"});let cells="";
  for(let i=0;i<rows*7;i++){const x=addD(st,i),d=iso(x),l=dayS(d).sort(byStart);
   cells+=`<button class="mc ${x.getMonth()!==cur.getMonth()?"out":""} ${d===T?"tod":""}" data-act="goday" data-d="${d}"><b>${x.getDate()}${S.notes.some(n=>n.date===d)?" 📝":""}</b>${l.slice(0,3).map(s=>`<span class="chip ${kc(s.childId)}">${s.start} ${esc(kid(s.childId).name)}</span>`).join("")}${l.length>3?`<small>+${l.length-3} autres</small>`:""}</button>`}
  body=`<div class="gscroll"><div class="gm"><div class="mh">${SH.map(x=>`<span>${x}</span>`).join("")}</div><div class="mg">${cells}</div></div></div>`}
 const seg=[["day","Jour"],["week","Semaine"],["month","Mois"]].map(([k,v])=>`<button class="${mode===k?"on":""}" data-act="mode" data-m="${k}">${v}</button>`).join("");
 return`<h1>Reste à jour 👋</h1><p class="sub">Clique sur un jour pour voir ta journée heure par heure, avec les adresses.</p>
 <div class="ctl"><div class="rng"><button class="ib" data-act="prev">‹</button><span>${label}</span><button class="ib" data-act="next">›</button></div><button class="btn ghost" data-act="today">Aujourd’hui</button><span class="sp"></span><div class="seg">${seg}</div></div>${body}`;
}
function kids(){
 const ql=q.toLowerCase(),match=c=>!ql||[c.name,c.age,c.home,c.drop,...FAV.map(f=>c[f[0]]),...(c.traits||[])].join(" ").toLowerCase().includes(ql);
 const grp=st=>{const l=S.children.filter(c=>c.status===st&&match(c));return l.length?`<div class="list">`+l.map(c=>{const t=total(c.id);
  return`<button class="kcard ${kc(c.id)}" data-act="kid" data-id="${c.id}"><div class="kh"><span class="av">${esc((c.name[0]||"?").toUpperCase())}</span><div><b>${esc(c.name)}</b><small>${c.age?esc(c.age):"Âge non renseigné"}</small></div></div>${traitRow(c)}<div class="kr"><span>Temps de garde</span><b>${hfmt(t.h)}</b></div><div class="kr"><span>Rapporté</span><b>${eur(t.h*RATE)}</b></div><div class="kr"><span>Nombre de gardes</span><b>${t.n}</b></div>${(c.music||c.cake)?`<div class="kr"><span>${c.music?"🎵 "+esc(c.music):""}</span><span>${c.cake?"🍰 "+esc(c.cake):""}</span></div>`:""}${c.allergy?`<div class="kr"><span>⚠️ ${esc(c.allergy)}</span></div>`:""}</button>`}).join("")+`</div>`:`<div class="empty">Aucun enfant ici.</div>`};
 return`<h1>Mes enfants</h1><p class="sub">Clique sur un enfant pour voir le détail de ses gardes et ses adresses.</p><div class="ctl"><button class="btn" data-act="addkid">+ Ajouter un enfant</button></div>
 <h2>Gardes en cours</h2>${grp("current")}<h2>Anciennes gardes</h2>${grp("past")}`;
}
function dash(){
 const now=new Date(),T=iso(now),ym=T.slice(0,7),m=mondayOf(now),ws=iso(m),we=iso(addD(m,6));
 const sum=l=>l.reduce((a,s)=>a+hrs(s),0),all=sum(S.sessions),mo=S.sessions.filter(s=>s.date.startsWith(ym)),moH=sum(mo),wH=sum(S.sessions.filter(s=>s.date>=ws&&s.date<=we));
 const rows=S.children.map(c=>({c,h:sum(mo.filter(s=>s.childId===c.id))})).filter(r=>r.h>0);
 return`<h1>Bonjour 👋</h1><p class="sub">Voici ta journée et tes comptes.</p>
 <div class="stats"><div class="stat hero"><small>Gagné ce mois-ci</small><b>${eur(moH*RATE)}</b></div><div class="stat"><small>Heures ce mois-ci</small><b>${hfmt(moH)}</b></div><div class="stat"><small>Heures cette semaine</small><b>${hfmt(wH)}</b></div><div class="stat"><small>Total gagné</small><b>${eur(all*RATE)}</b></div></div>
 <div class="two"><section class="panel"><h2 style="margin-top:0">Aujourd’hui</h2><p class="sub" style="margin-bottom:12px">${now.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</p>${agenda(T)}</section>
 <section><h2 style="margin-top:0">Détail du mois par enfant</h2>${rows.length?`<table><tr><th>Enfant</th><th>Heures</th><th>Gain</th></tr>${rows.map(r=>`<tr><td>${esc(r.c.name)}</td><td>${hfmt(r.h)}</td><td><b>${eur(r.h*RATE)}</b></td></tr>`).join("")}</table>`:`<div class="empty">Aucune garde ce mois-ci.</div>`}</section></div>`;
}
const err=m=>{let e=$("#err");if(!e){e=document.createElement("div");e.id="err";e.className="err";$("#modal").appendChild(e)}e.textContent=m};
function modal(h){$("#modal").innerHTML=h;$("#ov").classList.add("on")}
function close(){$("#ov").classList.remove("on")}
let draft=[];
const rangeDates=()=>{const d=$("#f-d").value,u=$("#f-u")?$("#f-u").value:"";if(!d)return[];if(!u)return[d];const on=[...document.querySelectorAll("#f-days input:checked")].map(x=>+x.value),o=[];let x=parse(d);const e=parse(u);for(let i=0;x<=e&&i<400;i++,x=addD(x,1))if(on.includes((x.getDay()+6)%7))o.push(iso(x));return o};
const updCnt=()=>{const el=$("#f-cnt");if(!el)return;const n=rangeDates().length;el.textContent=$("#f-u").value?(n?"→ "+n+" garde"+(n>1?"s":"")+" seront créées":"Aucun jour ne correspond"):""};
const stopRows=()=>draft.map((x,i)=>`<div class="strow"><input type="time" class="sx-t" value="${esc(x.time)}"><input class="sx-a" value="${esc(x.addr)}" placeholder="Adresse où aller"><button type="button" class="xs" data-act="delstop" data-i="${i}">×</button><input class="sx-n" value="${esc(x.note)}" placeholder="À faire (ex : récupérer, déposer…)"></div>`).join("")||`<div class="empty">Aucune étape pour l’instant.</div>`;
const readStops=()=>{draft=[...document.querySelectorAll(".strow")].map(r=>({time:r.querySelector(".sx-t").value,addr:r.querySelector(".sx-a").value,note:r.querySelector(".sx-n").value}))};
const showStops=()=>{$("#stops").innerHTML=stopRows()};
const defStops=(c,st,en)=>{const o=[];if(c.home)o.push({time:st,addr:c.home,note:"Récupérer"});if(c.drop)o.push({time:en,addr:c.drop,note:"Déposer"});return o};
function sessForm(o={}){
 if(!S.children.length){modal(`<h3>Ajoute d’abord un enfant</h3><div class="acts"><button class="btn" data-act="addkid">+ Ajouter un enfant</button><button class="btn ghost" data-act="close">Fermer</button></div>`);return}
 const s=o.id?S.sessions.find(x=>x.id===o.id):null,cid=s?s.childId:(o.cid||(S.children.find(c=>c.status==="current")||S.children[0]).id),c=kid(cid);
 draft=s?(s.stops||[]).map(x=>({...x})):defStops(c,"08:00","17:00");
 const opts=[...S.children].sort((a,b)=>(a.status==="past")-(b.status==="past")).map(k=>`<option value="${k.id}" ${k.id===cid?"selected":""}>${esc(k.name)}${k.status==="past"?" (ancienne garde)":""}</option>`).join("");
 modal(`<h3>${s?"Modifier la garde":"Nouvelle garde"}</h3><label>Enfant</label><select id="f-k">${opts}</select><label>${s?"Date":"À partir du"}</label><input type="date" id="f-d" value="${s?s.date:iso(cur)}">${s?"":`<label>Jusqu’au (laisse vide pour un seul jour)</label><input type="date" id="f-u"><div class="dsel" id="f-days">${SH.map((d,i)=>`<label class="dchip"><input type="checkbox" value="${i}" ${i<5?"checked":""}><span>${d[0]+d.slice(1).toLowerCase()}</span></label>`).join("")}</div><small id="f-cnt" style="color:var(--mute)"></small>`}<div class="row"><div><label>Début de garde</label><input type="time" id="f-s" value="${s?s.start:"08:00"}"></div><div><label>Fin de garde</label><input type="time" id="f-e" value="${s?s.end:"17:00"}"></div></div>
 <label>Étapes de la journée : à chaque heure, l’adresse où aller</label><div id="stops">${stopRows()}</div><button type="button" class="btn ghost" style="margin-top:4px" data-act="addstop">+ Ajouter une heure et une adresse</button>
 <div class="acts"><button class="btn" data-act="savesess" data-id="${s?s.id:""}">Enregistrer</button><button class="btn ghost" data-act="close">Annuler</button></div>`);
}
function kidForm(id){
 const c=id?kid(id):{name:"",age:"",status:"current",home:"",drop:""};
 modal(`<h3>${id?"Modifier l’enfant":"Nouvel enfant"}</h3><label>Prénom</label><input id="f-n" value="${esc(c.name)}"><label>Âge</label><input id="f-a" value="${esc(c.age)}" placeholder="ex : 2 ans ou 8 mois"><label>Statut</label><select id="f-st"><option value="current" ${c.status==="current"?"selected":""}>Garde en cours</option><option value="past" ${c.status==="past"?"selected":""}>Ancienne garde</option></select>
 <label>Adresse habituelle de début (maison des parents…)</label><input id="f-h" value="${esc(c.home)}" placeholder="12 rue des Lilas, 75020 Paris"><label>Adresse habituelle de fin (crèche, école…)</label><input id="f-dr" value="${esc(c.drop)}" placeholder="Crèche, 5 avenue de la République"><h2 style="font-size:15px;margin:18px 0 6px">Son profil</h2><div class="dsel">${TRAITS.map(x=>`<label class="dchip"><input type="checkbox" class="tr" value="${x}" ${(c.traits||[]).includes(x)?"checked":""}><span>${x}</span></label>`).join("")}</div><h2 style="font-size:15px;margin:18px 0 0">Goûts &amp; infos importantes</h2>${FAV.map(([k,i,l,ph])=>`<label>${i} ${l}</label><input id="f-${k}" value="${esc(c[k])}" placeholder="${ph}">`).join("")}
 <div class="acts"><button class="btn" data-act="savekid" data-id="${id||""}">Enregistrer</button><button class="btn ghost" data-act="close">Annuler</button></div>`);
}
function kidModal(id){
 const c=kid(id),t=total(id),l=S.sessions.filter(s=>s.childId===id).sort((a,b)=>b.date.localeCompare(a.date)||b.start.localeCompare(a.start));
 modal(`<h3>${esc(c.name)} <small style="font-weight:400;color:var(--mute)">· ${c.age?esc(c.age)+" · ":""}${c.status==="current"?"garde en cours":"ancienne garde"}</small></h3>
 ${traitRow(c)}<div class="stats" style="grid-template-columns:1fr 1fr;margin-bottom:10px"><div class="stat"><small>Temps de garde</small><b>${hfmt(t.h)}</b></div><div class="stat hero"><small>Rapporté</small><b>${eur(t.h*RATE)}</b></div></div>
 ${c.home?`<div class="srow"><span>🏠 ${esc(c.home)}</span>${goBtn(c.home)}</div>`:""}${c.drop?`<div class="srow"><span>🏫 ${esc(c.drop)}</span>${goBtn(c.drop)}</div>`:""}${FAV.some(f=>c[f[0]])?`<h2 style="font-size:15px;margin:14px 0 2px">Goûts &amp; infos importantes</h2>`+FAV.filter(f=>c[f[0]]).map(([k,i,l])=>`<div class="srow"><span>${i} ${l}</span><span style="text-align:right"><b>${esc(c[k])}</b>${k==="contact"&&telOf(c[k])?`<a class="go" style="margin-left:8px" href="tel:${telOf(c[k])}">📞 Appeler</a>`:""}</span></div>`).join(""):""}
 ${l.length?l.map(s=>`<div class="srow"><span>${parse(s.date).toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"})} · ${s.start}–${s.end}<br><small style="color:var(--mute)">${hfmt(hrs(s))} · ${eur(hrs(s)*RATE)}</small></span><button data-act="delsess" data-id="${s.id}" data-k="${id}">Supprimer</button></div>`).join(""):`<div class="empty">Aucune garde enregistrée.</div>`}
 <div class="acts"><button class="btn" data-act="addsess" data-k="${id}">+ Garde</button><button class="btn ghost" data-act="editkid" data-id="${id}">Modifier</button><button class="btn ghost" data-act="toggle" data-id="${id}">${c.status==="current"?"Passer en ancienne garde":"Remettre en cours"}</button><button class="btn danger" data-act="delkid" data-id="${id}">Supprimer</button><button class="btn ghost" data-act="close">Fermer</button></div>`);
}
function step(n){if(mode==="day")cur=addD(cur,n);else if(mode==="week")cur=addD(cur,7*n);else cur=new Date(cur.getFullYear(),cur.getMonth()+n,1);render()}
document.addEventListener("change",e=>{if(e.target.id==="f-k"){draft=defStops(kid(+e.target.value),$("#f-s").value||"08:00",$("#f-e").value||"17:00");showStops()}if(e.target.closest("#f-days")||e.target.id==="f-d"||e.target.id==="f-u")updCnt()});
$("#q").addEventListener("input",e=>{q=e.target.value.trim();if(q)view="kids";render()});
document.addEventListener("click",e=>{
 const nb=e.target.closest(".nav[data-view]");if(nb){view=nb.dataset.view;q="";$("#q").value="";render();return}
 if(e.target.id==="ov"){close();return}
 const b=e.target.closest("[data-act]");if(!b)return;
 const a=b.dataset.act,id=+b.dataset.id;
 if(a==="close")close();
 else if(a==="prev")step(-1);else if(a==="next")step(1);
 else if(a==="today"){cur=new Date();render()}
 else if(a==="mode"){mode=b.dataset.m;render()}
 else if(a==="goday"){cur=parse(b.dataset.d);mode="day";view="plan";render()}
 else if(a==="addsess")sessForm({cid:+b.dataset.k||undefined});
 else if(a==="addstop"){readStops();const l=draft[draft.length-1];draft.push({time:l?l.time:"12:00",addr:"",note:""});showStops()}
 else if(a==="delstop"){readStops();draft.splice(+b.dataset.i,1);showStops()}
 else if(a==="savesess"){readStops();
  if(draft.some(x=>!x.time&&(x.addr.trim()||x.note.trim()))){err("Une étape n’a pas d’heure : ajoute l’heure ou supprime-la.");return}
  const s={childId:+$("#f-k").value,date:$("#f-d").value,start:$("#f-s").value,end:$("#f-e").value,stops:draft.filter(x=>x.time&&(x.addr.trim()||x.note.trim())).map(x=>({time:x.time,addr:x.addr.trim(),note:x.note.trim()})).sort((x,y)=>mins(x.time)-mins(y.time))};
  if(!s.date||!s.start||!s.end||mins(s.end)<=mins(s.start)){err("Vérifie la date et les horaires (la fin doit être après le début).");return}
  if(id)Object.assign(S.sessions.find(x=>x.id===id),s);
  else{const uu=$("#f-u");if(uu&&uu.value&&uu.value<s.date){err("La date de fin doit être après la date de début.");return}
   const ds=rangeDates();if(!ds.length){err("Aucun jour ne correspond à cette période : vérifie les dates et les jours cochés.");return}
   ds.forEach(d=>S.sessions.push({id:nid(S.sessions),...s,date:d,stops:s.stops.map(x=>({...x}))}));cur=parse(ds[0])}
  save();close();render();
 }
 else if(a==="sess"){const s=S.sessions.find(x=>x.id===id),c=kid(s.childId);
  modal(`<h3>Ma journée · ${parse(s.date).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</h3><p class="sub" style="margin-bottom:10px">Ce que j’ai à faire, heure par heure</p>${agenda(s.date,s.id)}${notesList(s.date,1)?`<h2 style="font-size:15px">📝 Transmissions du jour</h2>`+notesList(s.date,1):""}
  <div class="srow" style="margin-top:4px"><span><b>${esc(c.name)}</b> · garde de ${s.start} à ${s.end}<br><small style="color:var(--mute)">${hfmt(hrs(s))} · ${eur(hrs(s)*RATE)}</small></span></div>
  <div class="acts"><button class="btn" data-act="editsess" data-id="${s.id}">Modifier cette garde</button><button class="btn ghost" data-act="kid" data-id="${c.id}">Voir ${esc(c.name)}</button><button class="btn danger" data-act="delsess" data-id="${s.id}">Supprimer</button><button class="btn ghost" data-act="close">Fermer</button></div>`)}
 else if(a==="editsess")sessForm({id});
 else if(a==="delsess"){S.sessions=S.sessions.filter(x=>x.id!==id);save();render();b.dataset.k?kidModal(+b.dataset.k):close()}
 else if(a==="addnote"){const tx=$("#n-t").value.trim();if(!tx){$("#n-t").focus();return}
  const o={date:b.dataset.d,childId:+$("#n-k").value,src:$("#n-s").value,text:tx};
  if(id)Object.assign(S.notes.find(x=>x.id===id),o);else{const n=new Date();S.notes.push({id:nid(S.notes),...o,time:pad(n.getHours())+":"+pad(n.getMinutes())})}
  save();render()}
 else if(a==="editnote"){const n=S.notes.find(x=>x.id===id);$("#n-k").value=n.childId;$("#n-s").value=n.src;$("#n-t").value=n.text;const ab=document.querySelector('[data-act="addnote"]');ab.dataset.id=id;ab.textContent="Enregistrer la modification";$("#n-t").focus()}
 else if(a==="delnote"){S.notes=S.notes.filter(x=>x.id!==id);save();render()}
 else if(a==="logout"){try{localStorage.removeItem(AK);sessionStorage.removeItem(AK)}catch(e){}document.body.classList.add("locked");$("#l-p").value=""}
 else if(a==="kid")kidModal(id);
 else if(a==="addkid")kidForm();
 else if(a==="editkid")kidForm(id);
 else if(a==="savekid"){const n=$("#f-n").value.trim();if(!n)return;
  const c={name:n,age:$("#f-a").value.trim(),status:$("#f-st").value,home:$("#f-h").value.trim(),drop:$("#f-dr").value.trim()};FAV.forEach(([k])=>c[k]=$("#f-"+k).value.trim());c.traits=[...document.querySelectorAll(".tr:checked")].map(x=>x.value);
  if(id)Object.assign(kid(id),c);else S.children.push({id:nid(S.children),...c});
  save();close();if(!id)view="kids";render()}
 else if(a==="toggle"){const c=kid(id);c.status=c.status==="current"?"past":"current";save();render();kidModal(id)}
 else if(a==="delkid"){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Confirmer la suppression ?";return}S.children=S.children.filter(c=>c.id!==id);S.sessions=S.sessions.filter(s=>s.childId!==id);S.notes=S.notes.filter(n=>n.childId!==id);save();close();render()}
});
render();
const AUTH={salt:"d51ce9bdba11c9e3d30a0710878a00f2",iter:150000,hash:"006ccf87f2770c2a42fcb67c70378797b8993473a6d0cc7996639a8de14c54f1"},AK="mg-auth";
const hex2buf=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
async function kdf(u,p){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(u.trim().toLowerCase()+"\n"+p),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:hex2buf(AUTH.salt),iterations:AUTH.iter},key,256);
 return[...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,"0")).join("")}
const getA=()=>{try{return localStorage.getItem(AK)||sessionStorage.getItem(AK)}catch(e){return null}};
if(getA()===AUTH.hash)document.body.classList.remove("locked");
let fails=0;
async function doLogin(){const m=$("#l-err");
 if(!(window.crypto&&crypto.subtle)){m.textContent="Ce navigateur ne permet pas la connexion sécurisée.";return}
 const h=await kdf($("#l-u").value,$("#l-p").value);
 if(h===AUTH.hash){try{($("#l-r").checked?localStorage:sessionStorage).setItem(AK,h)}catch(e){}$("#l-p").value="";m.textContent="";document.body.classList.remove("locked");render()}
 else{fails++;m.textContent="Nom d’utilisateur ou mot de passe incorrect.";const b=$("#l-go");b.disabled=true;setTimeout(()=>{b.disabled=false},Math.min(fails*1500,15000))}}
$("#l-go").addEventListener("click",doLogin);
["l-u","l-p"].forEach(i=>$("#"+i).addEventListener("keydown",e=>{if(e.key==="Enter")doLogin()}));
