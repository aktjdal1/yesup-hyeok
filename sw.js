// 예숲감리 웹 V0.3: GPS 트랙 연결 수정. 기존 캐시 유지.
const CACHE='yesup-gamri-shell-v2',HOME=new URL('./',self.registration.scope).href;
const libs=['ol@10.6.1/ol.css','ol@10.6.1/dist/ol.js','proj4@2.15.0/dist/proj4.js','polygon-clipping@0.15.7/dist/polygon-clipping.umd.min.js'].map(x=>'https://cdn.jsdelivr.net/npm/'+x);
async function latest(){
 const c=await caches.open(CACHE);
 try{
  const r=await fetch(HOME,{cache:'no-store'});
  if(!r.ok||r.redirected||!(await r.clone().text()).includes('예숲감리 V'))throw Error('invalid page');
  await c.put(HOME,r.clone()).catch(()=>{});return r;
 }catch(err){
  const old=await c.match(HOME);if(old)return old;throw err;
 }
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await Promise.all(libs.concat(['./manifest.webmanifest','./icon-192.png','./icon-512.png','./logo.jpg']).map(url=>c.add(url).catch(()=>{})));
 await latest();await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 if(req.mode==='navigate'&&(req.url===HOME||req.url===HOME+'index.html'))e.respondWith(latest());
 else if(libs.includes(req.url))e.respondWith(caches.open(CACHE).then(async c=>(await c.match(req.url))||fetch(req)));
 else if(req.url.startsWith(HOME)&&!req.url.startsWith(HOME+'sw.js'))e.respondWith(caches.open(CACHE).then(async c=>{
 try{const r=await fetch(req);if(r.ok&&!r.redirected)await c.put(req,r.clone()).catch(()=>{});return r;}
 catch(err){const old=await c.match(req);if(old){if(new URL(req.url).pathname.endsWith('/common-list.json')){const h=new Headers(old.headers);h.set('X-Yesup-Cached','1');return new Response(await old.blob(),{status:old.status,statusText:old.statusText,headers:h});}return old;}throw err;}
 }));
});
