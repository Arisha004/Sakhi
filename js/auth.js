/* Auth + account: sign-up, login, session, profile. Users and contacts are stored in the database. */
Object.assign(V,{
login:()=>`<div class="scr col" style="gap:18px"><div><div class="h1">Welcome back</div><p class="mut">Sign in to ride with your circle.</p></div>${fld('em',t('em'),'email','mail','you@university.edu.pk')}${fld('pw','Password','password','lock','Your password')}<div class="err" id="err"></div>
<button class="btn" onclick="doLogin()">Sign in</button><button class="btn sec" onclick="demoLogin()">${ic('user')} Use demo account</button><p class="mut" style="text-align:center">New to Sakhi? <button class="lk" onclick="go('signup')">Create an account</button></p></div>`,
signup:()=>`<div class="scr col"><div><div class="h1">Create your account</div><p class="mut">Takes under a minute. Your data stays in this app’s database.</p></div>${fld('nm','Full name','text','user','Ayesha Khan')}${fld('em',t('em'),'email','mail','you@university.edu.pk')}${fld('ph','Your phone','tel','phone','03xx xxxxxxx')}${fld('pw','Password (6+ characters)','password','lock','Choose a password')}
<div class="h3" style="margin-top:6px">Your trusted contact</div>${fld('cn','Contact name','text','users','Ammi')}${fld('cp','Contact phone (WhatsApp)','tel','phone','03xx xxxxxxx')}<div class="err" id="err"></div><button class="btn" onclick="doSignup()">Create account</button></div>`,
profile:()=>`<div class="scr col"><div class="card row"><img class="av" src="${IM.f0}" alt=""><div class="grow"><div class="h3">${esc(S.u.name)}</div><small>${esc(S.u.email)}</small></div></div>
<div class="card col"><div class="h3">Account</div>${fld('nm','Full name','text','user','')}${fld('ph','Phone','tel','phone','')}<button class="btn sec" onclick="saveProfile()">Save changes</button></div>
<div class="card col" style="gap:14px"><div class="row sp"><span style="font-weight:600">Language</span>${lg2()}</div><div class="row sp"><span style="font-weight:600">Theme</span><div class="seg">${['auto','light','dark'].map(m=>`<button class="${S.u.prefs.theme==m?'on':''}" onclick="theme('${m}')">${m}</button>`).join('')}</div></div></div>
<div class="card" style="padding:6px 12px">${li('shield','Safety guidelines','',"info('safety')")}${li('lock','Privacy','',"info('privacy')")}${li('users','About Sakhi','',"info('about')")}</div>
<button class="btn sec" onclick="logout()">${ic('logout')} Log out</button><button class="btn sec" style="color:var(--bad)" onclick="delAcct()">${ic('trash')} Delete my account and data</button></div>`,
});
Object.assign(A,{
profile(){$('#nm').value=S.u.name;$('#ph').value=S.u.phone},
});
async function startSession(u){S.u=u;LS.s('uid',u.id);S.l=u.prefs.lang||'en';applyTheme(u.prefs.theme);S.contacts=await DB.by('contacts','uid',u.id);await go('home')}
async function doLogin(){const em=$('#em').value.trim().toLowerCase(),pw=$('#pw').value;if(!/^\S+@\S+\.\S+$/.test(em))return fail(t('badEm'));if(!pw)return fail('Enter your password.');
 const u=(await DB.by('users','email',em))[0];if(!u||await hashPw(pw,u.salt)!==u.hash)return fail('Wrong email or password.');await startSession(u)}
async function demoLogin(){const u=(await DB.by('users','email',DEMO.email))[0];if(!u)return toast('Demo account missing');await startSession(u)}
async function doSignup(){const f=Object.fromEntries(['nm','em','ph','pw','cn','cp'].map(k=>[k,$('#'+k).value.trim()])),ph=x=>x.replace(/\D/g,'').length>=10;
 if(f.nm.length<2)return fail('Enter your full name.');if(!/^\S+@\S+\.\S+$/.test(f.em))return fail(t('badEm'));if(!ph(f.ph))return fail('Enter a valid phone number.');if(f.pw.length<6)return fail('Password needs 6+ characters.');if(f.cn.length<2||!ph(f.cp))return fail('Add a trusted contact name and phone.');
 if((await DB.by('users','email',f.em.toLowerCase())).length)return fail('An account with this email already exists.');
 await startSession(await mkUser({name:f.nm,email:f.em,phone:f.ph,pw:f.pw,cn:f.cn,cp:f.cp}))}
function logout(){LS.s('uid',null);S.u=null;S.dest=null;S.trip=null;S.env=null;toLanding();go('login')}
async function delAcct(){if(!confirm('Delete your account and all saved data?'))return;const id=S.u.id;for(const n of['contacts','trips','incidents'])for(const o of await DB.by(n,'uid',id))await DB.del(n,o.id);await DB.del('users',id);logout()}
async function saveProfile(){const n=$('#nm').value.trim(),p=$('#ph').value.trim();if(n.length<2)return toast('Enter your name');S.u.name=n;S.u.phone=p;await DB.put('users',S.u);toast('Profile saved');R()}
async function theme(m){S.u.prefs.theme=m;applyTheme(m);await DB.put('users',S.u);R()}
