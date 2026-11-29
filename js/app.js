/* Sakhi core: state, navigation (sticky glass bar + tab bar), shared components, overlays, boot.
   Feature modules (auth, ride, safety) register their screens into V / A / LOAD / FOOT. */
const IM=Object.fromEntries(['wave','scoot','fast','stand','f0','f1','f2','f3','f4','f5','f6'].map(k=>[k,'assets/img/'+k+'.webp']));
const LS={g(k,d){try{const v=localStorage.getItem('sakhi.'+k);return v==null?d:v}catch(e){return d}},s(k,v){try{v==null?localStorage.removeItem('sakhi.'+k):localStorage.setItem('sakhi.'+k,v)}catch(e){}}};
const S={l:'en',s:'login',u:null,contacts:[],hist:[],places:[],recent:[],incs:[],rmap:{},from:CAMPUS,dest:null,rt:null,env:null,r:0,auto:1,chk:1,pay:'cash',trip:null,rider:null,res:[],off:[0,0],star:5,tags:[],fc:'Ammi',form:{},w:null};
let raf,iv,fcIv,ring,st;
const TABS=['home','trips','safety','profile'],HASHED=['login','signup','home','search','trips','safety','profile','safetylog'],AUTH=['home','search','opts','find','asg','trip','done','trips','safety','safetylog','profile'],NEEDS=['opts','find','asg','trip','done'];
const META={login:['Sign in','landing'],signup:['Create account','login'],home:['Sakhi',null],search:['Where to?','home'],opts:['Choose your ride','home'],find:['Finding a rider',0],asg:['Your rider',0],trip:['Trip in progress',null],done:['Trip complete',null],trips:['Your trips',null],safety:['Safety',null],safetylog:['Safety log','safety'],profile:['Profile',null],watch:['Live trip',null]};
const t=k=>D[S.l][k]||D.en[k]||k;
const fare=o=>Math.round((o.b+o.r*(S.rt?S.rt.km:0))/10)*10;
const envTxt=()=>S.env?`${S.env.day?'Daylight':'After dark'}${S.env.temp!=null?' · '+Math.round(S.env.temp)+'°C':''}`:'Checking daylight…';
const dark=()=>S.env&&!S.env.day;
function toast(m){const e=$('#toast');e.textContent=m;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2600)}
const has=n=>typeof self[n]=='function';
/* ---------- navigation ---------- */
let hz=0;function setHash(s){try{if(location.hash.slice(1)!==s){hz=1;location.hash=s}}catch(e){}}
async function go(s,x,fh){Object.assign(S,x||{});if(AUTH.includes(s)&&!S.u)s='login';if(NEEDS.includes(s)&&!S.dest)s='home';if(!V[s])s=S.u?'home':'login';if(S.s!==s)S.form={};S.s=s;if(LOAD[s])await LOAD[s]();if(!fh&&HASHED.includes(s))setHash(s);R()}
window.addEventListener('hashchange',()=>{if(hz){hz=0;return}const s=location.hash.slice(1);if(HASHED.includes(s)&&document.body.classList.contains('in'))go(s,{},1)});
function goBack(){const s=S.s;if(s=='find'||s=='asg')return askCancel();const b=META[s][1];b=='landing'?toLanding():go(b)}
const LOAD={};
/* ---------- chrome ---------- */
const lg2=()=>`<button class="chip" onclick="lang('${S.l=='en'?'ur':'en'}')" aria-label="Change language">${S.l=='en'?'اردو':'EN'}</button>`;
function bar(){const m=META[S.s]||['',null],b=m[1],left=b!==null?`<button class="ibtn" onclick="goBack()" aria-label="Back">${ic('back')}</button>`:`<div class="brand">${LOGO.replace('width="38" height="38"','width="30" height="30"')}</div>`;
 const right=(S.s=='asg'||S.s=='trip')?(has('sos')?`<button class="sosb" onclick="sos()">SOS</button>`:''):(TABS.includes(S.s)||S.s=='login'||S.s=='signup')?lg2():'';
 return `${left}<div class="ttl">${m[0]}</div><div class="rgt">${right}</div>`}
const tabs=()=>[['home','home','home'],['trips','receipt','trips'],['safety','shield','safety'],['profile','user','me']].filter(([k])=>V[k]).map(([k,i,l])=>`<button class="${S.s==k?'on':''}" ${S.s==k?'aria-current="page"':''} onclick="go('${k}')">${ic(i)}${t(l)}</button>`).join('');
const FOOT={};['home','trips','safety','profile'].forEach(k=>FOOT[k]=tabs);
function R(){cancelAnimationFrame(raf);clearInterval(iv);const a=$('#app');a.className='app'+(S.l=='ur'?' ur':'');a.dir=S.l=='ur'?'rtl':'ltr';document.documentElement.lang=S.l;
 $('#bar').innerHTML=bar();const v=$('#v');v.innerHTML=V[S.s]();v.scrollTop=0;const f=FOOT[S.s];$('#nav').innerHTML=f?f():'';$('#nav').className=TABS.includes(S.s)?'tabs':'act';A[S.s]&&A[S.s]()}
/* ---------- components ---------- */
const val=id=>esc(S.form[id]||'');
const fld=(id,label,type,icon,ph)=>`<div><label class="l" for="${id}">${label}</label><div class="fld">${ic(icon,'mut')}<input id="${id}" type="${type}" value="${val(id)}" placeholder="${ph||''}" autocomplete="off"></div></div>`;
const li=(icon,title,sub,on,right)=>`<button class="li" onclick="${on}"><span class="ib">${ic(icon)}</span><span class="grow"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span>${right==null?ic('chev','mut'):right}</button>`;
const place=(p,i)=>li('pin',esc(p.n),esc(p.a),`pick(${i})`);
function proj(pts){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
 const k=Math.cos(y0*Math.PI/180),w=(x1-x0)*k||1e-4,h=(y1-y0)||1e-4,sc=Math.min(300/w,160/h),ox=(360-w*sc)/2,oy=(220-h*sc)/2;return pts.map(([x,y])=>[ox+(x-x0)*k*sc,220-oy-(y-y0)*sc])}
function map(rt,mk){let body='',a=[180,110];
 if(rt){const p=proj(rt.pts),d='M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'),e=p[p.length-1];a=p[0];
  body=`<path d="${d}" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path id="rt" d="${d}" stroke="var(--plum)" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="1 9"/><path id="rt2" d="${d}" stroke="var(--pri)" stroke-width="5.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${e[0]} ${e[1]})"><circle r="11" fill="#fff"/><circle r="6" fill="var(--pri)"/></g>`}
 return `<svg class="map" viewBox="0 0 360 220" role="img" aria-label="Route map"><defs><pattern id="g" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M0 0H36M0 0V36" stroke="var(--road)" stroke-width="4" fill="none"/></pattern></defs><rect width="360" height="220" fill="var(--land)"/><rect width="360" height="220" fill="url(#g)"/><rect x="215" y="140" width="70" height="46" rx="14" fill="var(--park)"/><rect x="18" y="30" width="80" height="44" rx="14" fill="var(--park)"/><path d="M0 128 C90 156 200 86 360 134" stroke="var(--water)" stroke-width="14" fill="none"/>${body}<circle cx="${a[0]}" cy="${a[1]}" r="8" fill="var(--plum)" stroke="#fff" stroke-width="3"/>${mk?`<g id="mk" transform="translate(${a[0]} ${a[1]})"><circle class="pulse" r="14" fill="var(--pri)"/><circle r="8" fill="var(--pri)" stroke="#fff" stroke-width="3"/></g>`:''}<text x="354" y="214" text-anchor="end" font-size="8" fill="var(--mut)">${rt&&rt.live?'© OpenStreetMap · OSRM':'Estimated map'}</text></svg>`}
const V={},A={};
const capture=()=>$$('#v input').forEach(i=>S.form[i.id]=i.value);
const fail=m=>{const e=$('#err');e&&(e.textContent=m);return false};
async function savePrefs(){if(S.u){S.u.prefs.lang=S.l;await DB.put('users',S.u)}}
function applyTheme(m){m=m||'auto';m=='auto'?document.documentElement.removeAttribute('data-theme'):document.documentElement.dataset.theme=m}
function lang(l){capture();S.l=l;savePrefs();R()}
async function inc(type){if(S.u)await DB.put('incidents',{id:uid(),uid:S.u.id,tripId:S.trip&&S.trip.id,type,ts:Date.now()})}
function sheet(html,msg,title){resume();let h=html;if(!h){S.msg=msg;const e=encodeURIComponent(msg);h=`<div class="h3">${title}</div>${S.contacts.map(c=>`<div class="card row sp" style="box-shadow:none"><b>${esc(c.name)}</b><span class="row" style="gap:8px"><a class="chip" target="_blank" rel="noopener" href="https://wa.me/${num(c.phone)}?text=${e}">WhatsApp</a><a class="chip" href="sms:${num(c.phone)}?&body=${e}">SMS</a></span></div>`).join('')}<button class="btn sec" onclick="copyT()">Copy message</button>${navigator.share?`<button class="btn sec" onclick="navigator.share({title:'Sakhi',text:S.msg}).catch(()=>{})">Share via other apps</button>`:''}<button class="btn sec" onclick="closeO()">${t('close')}</button>`}
 $('#ov').innerHTML=`<div class="sheet" onclick="if(event.target===this)closeO()"><div><i class="g"></i>${h}</div></div>`}
function resume(){const f=window._cb;window._cb=null;f&&f()}
function closeO(){typeof ringOff=='function'&&ringOff();clearInterval(fcIv);$('#ov').innerHTML='';resume()}
async function launch(to){await ready;document.body.classList.add('in');await go(S.u?'home':(to||'login'))}
function toLanding(){document.body.classList.remove('in');setHash('')}
async function boot(){await seed();const id=LS.g('uid');if(id){const u=await DB.get('users',id);if(u){S.u=u;S.l=u.prefs.lang||'en';applyTheme(u.prefs.theme);S.contacts=await DB.by('contacts','uid',u.id)}}
 const w=new URLSearchParams(location.search).get('watch');if(w&&V.watch){try{S.w=JSON.parse(decodeURIComponent(escape(atob(w))));document.body.classList.add('in');S.s='watch'}catch(e){}}R()}
