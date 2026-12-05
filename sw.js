'use strict';
const RELEASE='3.0.0',SCOPE=self.registration.scope,CACHE='schulte25-v'+RELEASE+'-'+SCOPE;
const INDEX=new URL('index.html',SCOPE).href;
const FILES=["index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","assets/3.0.0/core.js","assets/3.0.0/rules.js","assets/3.0.0/round.js","assets/3.0.0/feedback.js","assets/3.0.0/storage.js","assets/3.0.0/ui.js","assets/3.0.0/game.js","assets/3.0.0/views.js","assets/3.0.0/settings.js","assets/3.0.0/app.js","assets/3.0.0/styles.css"];
const urls=new Set(FILES.map(p=>new URL(p,SCOPE).href));
const releaseOK=async r=>(await r.clone().text()).includes('data-schulte-release="'+RELEASE+'"');
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{for(const path of FILES){const u=new URL(path,SCOPE).href,r=await fetch(u,{cache:'reload'});if(!r.ok||(path==='index.html'&&!await releaseOK(r)))throw Error('Recurso incoherente');await cache.put(u,r);}await self.skipWaiting();}
 catch(e){await caches.delete(CACHE);throw e;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const n of await caches.keys()){if(n===CACHE||!n.startsWith('schulte25-'))continue;const c=await caches.open(n),keys=await c.keys();if(keys.length&&keys.every(r=>r.url.startsWith(SCOPE)))await caches.delete(n);}
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!r.url.startsWith(SCOPE))return;
 const home=u.pathname===new URL(SCOPE).pathname||u.pathname===new URL(INDEX).pathname;
 if(r.mode==='navigate'&&home){event.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r,{cache:'no-store'});if(!res.ok)throw Error('HTTP');if(await releaseOK(res))await c.put(INDEX,res.clone());return res;}catch{return await c.match(INDEX)||Response.error();}})());return;}
 if(urls.has(r.url))event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(r)||fetch(r);})());
});
