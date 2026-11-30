/* Database layer: IndexedDB (a real, persistent, transactional browser database).
   Object stores: users, contacts, riders, places, trips, incidents. */
const DB=(()=>{let p;const N=['users','contacts','riders','places','trips','incidents'];
 const open=()=>p||(p=new Promise((ok,no)=>{const r=indexedDB.open('sakhi-db',1);r.onupgradeneeded=()=>{const d=r.result;N.forEach(n=>{const s=d.createObjectStore(n,{keyPath:'id'});if(n=='users')s.createIndex('email','email',{unique:true});if(['contacts','trips','incidents'].includes(n))s.createIndex('uid','uid')})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
 const run=(n,m,f)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction(n,m),q=f(t.objectStore(n));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)}));
 return{put:(n,o)=>run(n,'readwrite',s=>s.put(o)),get:(n,id)=>run(n,'readonly',s=>s.get(id)),all:n=>run(n,'readonly',s=>s.getAll()),by:(n,i,v)=>run(n,'readonly',s=>s.index(i).getAll(v)),del:(n,id)=>run(n,'readwrite',s=>s.delete(id))}})();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
async function hashPw(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function mkUser(f){const salt=uid(),u={id:uid(),name:f.name,email:f.email.trim().toLowerCase(),phone:f.phone,salt,hash:await hashPw(f.pw,salt),prefs:{lang:'en',theme:'auto'},createdAt:Date.now()};
 await DB.put('users',u);await DB.put('contacts',{id:uid(),uid:u.id,name:f.cn,phone:f.cp});return u}
async function seed(){if((await DB.all('riders')).length)return;
 const R=[['Sana K.',4.9,320,'LEB-4821','Honda CD 70','f0'],['Maryam R.',4.8,212,'LXZ-1190','Suzuki Alto','f6'],['Hira A.',5.0,148,'LEC-7305','Honda City','f1']];
 for(const[i,r]of R.entries())await DB.put('riders',{id:'r'+i,name:r[0],rating:r[1],trips:r[2],plate:r[3],vehicle:r[4],face:r[5],verified:true});
 for(const[i,p]of PLACES.entries())await DB.put('places',{id:'p'+i,...p});
 await mkUser({name:'Ayesha Khan',email:DEMO.email,phone:'0300 1234567',pw:DEMO.pw,cn:'Ammi',cp:'0300 1234567'})}
