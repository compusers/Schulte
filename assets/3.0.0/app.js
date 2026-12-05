'use strict';
(async()=>{
 const R=window.SchulteRules,S=window.SchulteStorage,U=window.SchulteUI,{$,text}=U;
 const params=new URLSearchParams(location.search),embedded=params.get('embed')==='1'&&window.parent!==window&&location.origin!=='null';
 const embedId=params.get('profile'),namespace=embedded?'embed.'+(/^[-\w]{1,80}$/.test(embedId||'')?embedId:'guest'):'main';
 let store,meta,rows=[],view='home',dataBusy=false,bridgeReady=false,installPrompt=null;
 const audio=window.SchulteFeedback.create(window);
 try{
  store=await S.open(namespace);meta=store.meta;rows=await store.list(meta.active);
  if(store.notice)U.notice(store.notice);
 }catch(e){text('boot',e.message);return;}
 const ctx={store,meta,embedded,get rows(){return rows;},get profile(){return meta.profiles.find(p=>p.id===meta.active);},
  async saveMeta(){try{await store.save(meta);return true;}catch(e){U.notice('No se pudieron guardar los ajustes: '+e.message);return false;}},
  async reloadRows(){rows=await store.list(meta.active);},
  async changeProfile(id){if(!meta.profiles.some(p=>p.id===id))return;meta.active=id;await ctx.reloadRows();if(!await ctx.saveMeta())throw Error('No se pudo guardar el perfil activo.');},
  async addRound(r){const clean=R.clean(r);if(!clean)throw Error('Partida inválida');if(rows.some(x=>x.id===clean.id))return;const next=[...rows,clean];if(rows.length&&rows.at(-1).date>clean.date)next.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));const obsolete=next.slice(0,Math.max(0,next.length-S.MAX)).map(x=>x.id);rows=next.slice(-S.MAX);await store.append(meta.active,clean,obsolete);},
  setDataBusy(value){dataBusy=value;document.querySelectorAll('[data-view]').forEach(b=>b.disabled=value);},
  applyTheme(){document.documentElement.dataset.theme=meta.theme;document.querySelector('meta[name="theme-color"]').content={light:'#f2f6fc',warm:'#f4edde',dark:'#11151f',contrast:'#000000'}[meta.theme];document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===meta.theme)));},
  beep(kind,force=false){if(!meta.sound&&!force)return;void audio.sound(kind).then(r=>{if(force&&r.ok)U.notice('Prueba de sonido enviada.');else if(force&&!r.ok&&r.reason!=='superseded')U.notice('El navegador no pudo reproducir el sonido.');});},
  sendResult(r){if(embedded&&bridgeReady){const {id,date,day,size,mode,score,errors,elapsed,daily}=r;window.parent.postMessage({type:'schulte:result',version:'3.0.0',result:{id,date,day,size,mode,score,errors,elapsed,daily}},location.origin);}},
  show(name){if(dataBusy||ctx.game?.busy()||embedded&&name!=='game')return;view=name;for(const id of ['home','game','daily','progress','settings'])$(id).hidden=id!==name;document.querySelectorAll('[data-view]').forEach(b=>{if(b.dataset.view===name)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});if(name==='home')ctx.views.home();if(name==='daily')ctx.views.daily();if(name==='progress')ctx.views.progress();if(name==='settings')ctx.settings.render();if(!embedded)window.scrollTo(0,0);}
 };
 ctx.game=window.SchulteGame(ctx);ctx.views=window.SchulteViews(ctx);ctx.settings=window.SchulteSettings(ctx);
 function soundIcon(){const b=$('sound');b.setAttribute('aria-pressed',String(meta.sound));b.setAttribute('aria-label',meta.sound?'Desactivar sonido':'Activar sonido');b.title=b.getAttribute('aria-label');}
 $('sound').onclick=()=>{meta.sound=!meta.sound;soundIcon();if(meta.sound)ctx.beep('test',true);else audio.stopSound();void ctx.saveMeta();};
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>ctx.show(b.dataset.view);
 $('brand').onclick=e=>{e.preventDefault();ctx.show('home');};
 function online(){text('online',navigator.onLine?'En línea':'Sin conexión');}online();window.addEventListener('online',online);window.addEventListener('offline',online);
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false;});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true;}};window.addEventListener('appinstalled',()=>{$('install').hidden=true;});
 if('serviceWorker'in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!ctx.game.busy())U.notice('Actualización disponible. Recarga después de guardar tu partida.');});}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stopSound();else if(view==='home'&&!ctx.game.busy())ctx.views.home();});
 ctx.applyTheme();soundIcon();text('storageStatus',store.fallback?'Almacenamiento alternativo local.':'Historial en IndexedDB. Las copias anteriores se conservan.');
 $('boot').hidden=true;document.documentElement.dataset.schulteReady='3.0.0';
 if(embedded){document.body.classList.add('embedded');window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===window.parent&&e.data?.type==='schulte:init'){bridgeReady=true;window.parent.postMessage({type:'schulte:ready',version:'3.0.0'},location.origin);}});let c;try{const size=Number(params.get('size')),mode=params.get('mode');if(size>7||!['asc','desc','letters'].includes(mode))throw Error();c=R.config(size,mode,25);}catch{c=R.config(3,'asc',25);}ctx.game.open(c);window.parent.postMessage({type:'schulte:available',version:'3.0.0'},location.origin);}
 else ctx.show('home');
})().catch(e=>{console.error(e);const boot=document.getElementById('boot');if(boot){boot.hidden=false;boot.textContent='No se pudo iniciar Schulte25. Recarga la aplicación.';}});
