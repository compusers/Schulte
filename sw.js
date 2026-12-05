'use strict';
const RELEASE='2.2.0',SCOPE=self.registration.scope,CACHE='schulte25-v'+RELEASE+'-'+SCOPE,INDEX=new URL('index.html',SCOPE).href;
const FILES=['index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','assets/2.2.0/core.js','assets/2.2.0/feedback.js','assets/2.2.0/app.js'];
const releaseOK=async r=>(await r.clone().text()).includes('data-schulte-release="'+RELEASE+'"');
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);for(const p of FILES){const u=new URL(p,SCOPE).href,r=await fetch(u,{cache:'reload'});if(!r.ok||(p==='index.html'&&!await releaseOK(r)))throw Error('Recurso incoherente');await c.put(u,r);}await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();for(const n of await caches.keys()){if(n===CACHE||!n.startsWith('schulte25-'))continue;const c=await caches.open(n),keys=await c.keys();if(keys.length&&keys.every(r=>r.url.startsWith(SCOPE)))await caches.delete(n);}})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!r.url.startsWith(SCOPE))return;const home=u.pathname===new URL(SCOPE).pathname||u.pathname===new URL(INDEX).pathname;
if(r.mode==='navigate'&&home){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r,{cache:'no-store'});if(!res.ok)throw Error('HTTP');if(await releaseOK(res))await c.put(INDEX,res.clone());return res;}catch{return await c.match(INDEX)||Response.error();}})());return;}
if(FILES.slice(1).some(p=>new URL(p,SCOPE).href===r.url))e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(r)||fetch(r);})());
});
