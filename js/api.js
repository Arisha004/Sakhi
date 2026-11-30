/* Live data from free, key-less public APIs, each with an offline fallback.
   Nominatim (places) and OSRM (routing) use OpenStreetMap data; Open-Meteo gives daylight + weather. */
const API={
 geo:()=>new Promise(r=>{if(!navigator.geolocation)return r(null);navigator.geolocation.getCurrentPosition(p=>r({lat:p.coords.latitude,lng:p.coords.longitude}),()=>r(null),{timeout:7000})}),
 async search(q){const j=await(await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=pk&viewbox=74.15,31.7,74.55,31.35&q='+encodeURIComponent(q))).json();
  return j.map(x=>({n:x.name||x.display_name.split(',')[0],a:x.display_name.split(',').slice(1,3).join(',').trim(),lat:+x.lat,lng:+x.lon}))},
 async route(a,b){const j=await(await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=simplified&geometries=geojson`)).json();
  const r=j.routes[0];return{km:r.distance/1000,min:r.duration/60,pts:r.geometry.coordinates,live:1}},
 async env(lat,lng){const j=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=is_day,temperature_2m&timezone=auto`)).json();
  return{day:j.current.is_day===1,temp:j.current.temperature_2m}},
 fallback(a,b){const r=x=>x*Math.PI/180,h=Math.sin(r(b.lat-a.lat)/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(r(b.lng-a.lng)/2)**2,km=2*6371*Math.asin(Math.sqrt(h))*1.35,pts=[];
  for(let i=0;i<=24;i++){const f=i/24;pts.push([a.lng+(b.lng-a.lng)*f,a.lat+(b.lat-a.lat)*f+Math.sin(f*Math.PI)*.09*(b.lng-a.lng)])}return{km,min:km/.45,pts,live:0}}
};
