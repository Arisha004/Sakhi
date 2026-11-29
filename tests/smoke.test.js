// End-to-end test: plays the whole journey in a simulated browser (IndexedDB via fake-indexeddb, public APIs mocked).
// Run: npm install && npm test   (optional arg: path to an index.html)
const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path'),wc=require('crypto').webcrypto;
const {IDBFactory,IDBKeyRange}=require('fake-indexeddb');
const file=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const sl=ms=>new Promise(r=>setTimeout(r,ms));
let html=fs.readFileSync(file,'utf8').replace(/<script src="(js\/[^"]+)"><\/script>/g,(m,p)=>'<script>'+fs.readFileSync(path.join(path.dirname(file),p),'utf8')+'</script>');
function boot(query,mode,idb,uid){const errs=[];const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://sakhi.test/index.html'+(query||''),beforeParse(w){
 const b=Date.now();w.Date.now=()=>b+(Date.now()-b)*6;w.indexedDB=idb||new IDBFactory();w.IDBKeyRange=IDBKeyRange;
 Object.defineProperty(w,'crypto',{value:{subtle:wc.subtle,getRandomValues:a=>wc.getRandomValues(a)},configurable:true});w.TextEncoder=TextEncoder;w.confirm=()=>true;
 if(uid)w.localStorage.setItem('sakhi.uid',uid);
 w.Element.prototype.getTotalLength=()=>300;w.Element.prototype.getPointAtLength=l=>({x:l/3,y:100});w.Element.prototype.scrollIntoView=()=>{};
 w.fetch=async u=>{u=String(u);if(mode=='off')throw new Error('offline');return{json:async()=>u.includes('osrm')?{routes:[{distance:12345,duration:1100,geometry:{coordinates:[[74.2,31.4],[74.25,31.43],[74.35,31.47]]}}]}:u.includes('nominatim')?[{name:'Test Place',display_name:'Test Place, Johar Town, Lahore',lat:'31.47',lon:'74.27'}]:{current:{is_day:0,temperature_2m:19}}}};
 w.addEventListener('error',e=>errs.push(e.message));w.console.error=(...a)=>errs.push(a.join(' ').slice(0,140));}});
 const w=dom.window,d=w.document;return{w,d,errs,idb:w.indexedDB,$:s=>d.querySelector(s),$$:s=>[...d.querySelectorAll(s)],tx:()=>d.querySelector('#v').textContent.replace(/\s+/g,' '),ov:()=>d.querySelector('#ov').textContent.replace(/\s+/g,' '),
  btn:t=>[...d.querySelectorAll('#v .btn,#nav .btn,#ov .btn')].find(b=>b.textContent.includes(t)),all:n=>w.eval('DB').all(n)}}
(async()=>{try{
let B=boot('','on'),{w,d,$,$$,tx,ov,btn,all}=B;await sl(1500);
ok(!d.body.classList.contains('in')&&!!$('#landing .lcopy h1')&&$$('#landing svg.i').length>5,'landing page shows with hero and icons');
w.hi();ok($('#bub').textContent.includes('verified'),'tapping the character changes her speech bubble');w.info('privacy');ok($('#gm').style.display==='flex','footer links open info panels');$('#gm .btn').click();
ok((await all('riders')).length===3&&(await all('places')).length===4&&(await all('users')).length===1,'database is seeded: 3 riders, 4 places, 1 demo user');
$('.lnav .btn:not(.sec)').click();await sl(300);ok(d.body.classList.contains('in')&&!!$('#em')&&!!$('#pw'),'Launch app opens the login page');
ok($('#bar').children.length>=2&&!!$('#bar .ibtn'),'sticky top bar with back button is present on login');
$('#bar .ibtn').click();ok(!d.body.classList.contains('in'),'back from login returns to the landing page');
$('.lnav .btn.sec').click();await sl(300);ok(!!$('#em'),'Sign in button opens login again');
$('#em').value='demo@students.demo.pk';$('#pw').value='wrong';btn('Sign in').click();await sl(500);ok($('#err').textContent.includes('Wrong'),'wrong password is rejected');
btn('demo account').click();await sl(600);ok(tx().includes('Ayesha')&&$('#nav').children.length===4&&!!$('#bar .ttl'),'demo login opens home with top bar and bottom tabs');
// sign up a new user, stored in DB
w.logout();await sl(300);$('.lnav .btn:not(.sec)').click();await sl(300);$('#v .lk').click();await sl(300);ok(d.querySelector('#bar .ttl').textContent.includes('Create'),'signup screen opens');
const set=o=>Object.entries(o).forEach(([k,v])=>$('#'+k).value=v);
set({nm:'Sara Ahmed',em:'sara@uni.edu.pk',ph:'0311 1112223',pw:'abc',cn:'Amma',cp:'0311 7654321'});btn('Create account').click();await sl(300);ok($('#err').textContent.includes('6+'),'short password is rejected');
set({pw:'secret1'});btn('Create account').click();await sl(900);ok(tx().includes('Sara'),'signup creates the account and opens home');
const users=await all('users'),sara=users.find(u=>u.email=='sara@uni.edu.pk');ok(users.length===2&&sara&&sara.hash.length===64&&!JSON.stringify(sara).includes('secret1'),'user saved in DB with a hashed password (no plain text)');
ok((await w.eval('DB').by('contacts','uid',sara.id))[0].phone==='0311 7654321','trusted contact saved in DB');
// search + route + ride flow
$('#v button.fld').click();await sl(300);$('#q').value='test place';$('#q').dispatchEvent(new w.Event('input'));await sl(1100);
ok($('#res').textContent.includes('Test Place')&&$('#src').textContent.includes('OpenStreetMap'),'live place search returns results');
$('#res .li').click();await sl(600);ok(tx().includes('12.3 km')&&tx().includes('After-dark guard')&&$$('.sw[disabled]').length===2,'real route distance shown; after-dark guard locks toggles');
ok(/Rs \d+/.test(btn('Book').textContent)&&!btn('Book').disabled,'fare computed from route; Book button enabled in the bottom bar');
$('#bar .ibtn').click();await sl(300);ok(tx().includes('Sara'),'back from ride options returns home');
$$('#v .li')[0].click();await sl(600);$$('.opt')[1].click();btn('Book').click();await sl(400);
let trips=await all('trips');ok(trips.length===1&&trips[0].status==='searching'&&trips[0].uid===sara.id,'booking writes a trip record to the DB');
$('#bar .ibtn').click();await sl(200);ok(ov().includes('Cancel this ride'),'back during search asks to confirm cancellation');btn('Yes, cancel').click();await sl(500);
trips=await all('trips');ok(trips[0].status==='cancelled'&&(await all('incidents')).some(i=>i.type==='trip_cancelled')&&tx().includes('Sara'),'cancel updates the DB, logs an incident, returns home');
$$('#v .li')[1].click();await sl(600);btn('Book').click();await sl(3600);
trips=(await all('trips')).filter(x=>x.status==='matched');ok(trips.length===1&&!!trips[0].riderId&&tx().includes(trips[0].pin)&&/[A-Z]{3}-\d{4}/.test(tx()),'rider matched from DB riders; PIN and plate match the stored trip');
btn('Share').click();await sl(200);const links=[...d.querySelectorAll('#ov a')].map(a=>a.href);
ok(links.some(h=>h.startsWith('https://wa.me/923117654321?text='))&&links.some(h=>h.startsWith('sms:'))&&decodeURIComponent(links[0]).includes('?watch='),'share opens WhatsApp and SMS to the DB contact with a live trip link');w.closeO();
btn('in the car').click();await sl(400);ok(tx().includes('Trip in progress')&&(await all('trips')).some(x=>x.status==='in_progress'),'trip starts and status saved as in_progress');
await sl(1500);ok(ov().includes('Safety check-in'),'safety check-in appears mid-trip');btn('okay').click();await sl(100);
w.fake();ok(ov().includes('incoming call'),'fake call rings');$('.cb[aria-label=Accept]').click();ok(ov().includes('On call'),'fake call can be answered');w.closeO();
w.deviate();ok(ov().includes('Route deviation'),'route guard flags a wrong turn');w.closeO();
w.sos();ok(d.querySelector('#ov').innerHTML.includes('tel:15')&&d.querySelector('#ov').innerHTML.includes('tel:1122'),'SOS offers alert, Police 15 and Rescue 1122');btn('Alert trusted').click();await sl(500);
ok([...d.querySelectorAll('#ov a')].some(a=>a.href.includes('wa.me/923117654321')),'SOS alert opens WhatsApp to the circle with location');w.closeO();
await sl(3200);ok(tx().includes('arrived'),'trip completes at arrival');
$$('.star')[3].click();btn('Done').click();await sl(600);
trips=await all('trips');ok(trips.some(x=>x.status==='completed'&&x.star===4),'finish saves status completed and rating in DB');
const types=(await all('incidents')).map(i=>i.type);ok(['trip_shared','fake_call','route_deviation','sos_opened','sos_alert','checkin_ok'].every(k=>types.includes(k)),'all safety events recorded in the incidents table');
// DB-backed screens
$$('#nav button')[1].click();await sl(500);ok(tx().includes('Rs')&&tx().includes('completed')&&tx().includes('cancelled'),'Trips tab reads history from the DB');
$$('#v button.card')[0].click();await sl(200);ok(ov().includes('Book again')&&ov().includes('Distance'),'trip detail sheet opens');btn('Close').click();
$$('#nav button')[2].click();await sl(500);ok(tx().includes('Amma')&&tx().includes('recorded event'),'Safety tab reads contacts and events from the DB');
$('#cn').value='Sister';$('#cp').value='0322 5556667';btn('Add contact').click();await sl(500);ok((await w.eval('DB').by('contacts','uid',sara.id)).length===2&&tx().includes('Sister'),'contact added through UI is saved in DB');
$$('#v .li button').length&&$$('#v .li button')[0].click();await sl(400);ok((await w.eval('DB').by('contacts','uid',sara.id)).length===1,'contact can be removed from DB');
$$('#v .li').find(x=>x.textContent.includes('Safety log')).click();await sl(500);ok(tx().includes('Trip shared')&&tx().includes('SOS alert sent'),'Safety log lists recorded events');
$('#bar .ibtn').click();await sl(300);ok(tx().includes('Your circle'),'back from safety log returns to Safety');
$$('#nav button')[3].click();await sl(400);$('#nm').value='Sara A.';btn('Save changes').click();await sl(400);ok((await w.eval('DB').get('users',sara.id)).name==='Sara A.','profile edit saved to DB');
$$('.seg button').find(b=>b.textContent=='dark').click();await sl(300);ok(d.documentElement.dataset.theme==='dark'&&(await w.eval('DB').get('users',sara.id)).prefs.theme==='dark','theme preference saved to DB');
w.lang('ur');await sl(300);ok($('#app').dir==='rtl'&&(await w.eval('DB').get('users',sara.id)).prefs.lang==='ur','Urdu preference saved to DB with RTL layout');w.lang('en');await sl(200);
btn('Log out').click();await sl(400);ok(!d.body.classList.contains('in'),'log out returns to landing');
$('.lnav .btn.sec').click();await sl(300);set({em:'sara@uni.edu.pk',pw:'secret1'});btn('Sign in').click();await sl(800);
$$('#nav button')[1].click();await sl(500);ok(tx().includes('Rs')&&tx().includes('completed'),'after logging in again the history is retrieved from the DB');
// session restore across reload, same database
const sid=sara.id,idb=B.idb;let B2=boot('','on',idb,sid);await sl(1500);B2.w.launch();await sl(700);ok(B2.tx().includes('Sara'),'session is restored after reload (no login needed)');
// delete account
B2.w.delAcct();await sl(900);ok((await B2.all('users')).length===1&&(await B2.all('trips')).length===0,'delete account removes the user and their data from the DB');
// contact tracking page
const w2={n:'Ayesha',d:'Packages Mall',a:[31.4,74.2],b:[31.47,74.35],r:'Sana K.',p:'LEB-4821',v:'Honda City',ts:Date.now(),m:15};
let B3=boot('?watch='+encodeURIComponent(Buffer.from(JSON.stringify(w2)).toString('base64')),'on');await sl(2000);
ok(B3.tx().includes('Ayesha is on a Sakhi ride')&&B3.tx().includes('LEB-4821')&&/En route|Arrived safely/.test(B3.tx()),'contact link opens a live trip tracking page');
// offline fallback
let B4=boot('','off');await sl(1300);B4.w.launch();await sl(300);B4.btn('demo account').click();await sl(700);B4.$$('#v .li')[0].click();await sl(600);
ok(/estimated route/.test(B4.tx())&&/Rs \d+/.test(B4.btn('Book').textContent),'works offline with an estimated route fallback');
const src=html+(fs.existsSync(path.join(path.dirname(file),'js'))?fs.readdirSync(path.join(path.dirname(file),'js')):[]).map(f=>fs.readFileSync(path.join(path.dirname(file),'js',f),'utf8')).join('');
const miss=[...new Set([...src.matchAll(/onclick="(\w+)\(/g)].map(m=>m[1]))].filter(n=>typeof w[n]!=='function'&&!['go','R','if'].includes(n));ok(!miss.length,'every onclick handler exists'+(miss.length?': '+miss:''));
ok(!/href="#"/.test(src),'no dead "#" links');ok(!/sk-ant|AIza|api[_-]?key|secret key/i.test(src),'no API keys in code');
const all2=[B,B2,B3,B4].flatMap(x=>x.errs);ok(!all2.length,'no JavaScript errors'+(all2.length?': '+all2.slice(0,3).join(' | '):''));
}catch(e){ok(false,'test crashed: '+e.stack.split('\n').slice(0,4).join(' '))}
console.log(fails?`\n${fails} FAILED`:'\nALL CHECKS PASSED');process.exit(fails?1:0)})();
