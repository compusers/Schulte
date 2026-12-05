'use strict';
window.SchulteSettings=(ctx)=>{
 const R=window.SchulteRules,S=window.SchulteStorage,U=window.SchulteUI,{$,text,options}=U;
 const keys=new Map();let busy=false;
 const goodKey=k=>/^[a-f0-9]{64}$/.test(k);
 function lock(value){busy=value;ctx.setDataBusy(value);for(const id of ['profile','newProfile','renameProfile','removeProfile','backup','restore','saveGoal','goal','syncKey','showKey','makeKey','syncNow','rotateKey','unlink','deleteRemote'])$(id).disabled=value;$('removeProfile').disabled=value||ctx.meta.profiles.length<=1;}
 async function operation(fn){if(busy||ctx.game.busy())return;lock(true);try{await fn();}catch(e){U.notice(e.message||'No se pudo completar la operación.');}finally{lock(false);}}
 function render(){
  options('profile',ctx.meta.profiles.map(p=>[p.id,p.name]),ctx.meta.active);$('goal').value=ctx.profile.goal;$('neutral').checked=ctx.meta.neutral;$('syncKey').value=keys.get(ctx.meta.active)||'';$('syncKey').type='password';text('showKey','Mostrar');
  text('syncStatus',keys.has(ctx.meta.active)?'Clave disponible durante esta sesión.':'Sin conexión configurada.');lock(busy);ctx.applyTheme();
 }
 $('profile').onchange=()=>void operation(async()=>{await ctx.changeProfile($('profile').value);render();});
 $('newProfile').onclick=()=>void operation(async()=>{if(ctx.meta.profiles.length>=S.MAX_PROFILES)throw Error('Límite de perfiles alcanzado.');const name=prompt('Nombre del perfil:')?.trim().slice(0,40);if(!name)return;const p=S.profile({name});ctx.meta.profiles.push(p);await ctx.changeProfile(p.id);render();});
 $('renameProfile').onclick=()=>void operation(async()=>{const name=prompt('Nombre del perfil:',ctx.profile.name)?.trim().slice(0,40);if(!name)return;ctx.profile.name=name;await ctx.saveMeta();render();});
 $('removeProfile').onclick=()=>void operation(async()=>{if(ctx.meta.profiles.length<=1||!confirm('¿Eliminar el perfil y sus partidas locales? La copia remota se conserva.'))return;const id=ctx.meta.active;const next=ctx.meta.profiles.filter(p=>p.id!==id);ctx.meta.profiles=next;await ctx.changeProfile(next[0].id);await ctx.store.remove(id);keys.delete(id);render();});
 $('saveGoal').onclick=()=>void operation(async()=>{const n=Number($('goal').value);if(!Number.isInteger(n)||n<1||n>100){$('goal').reportValidity();return;}ctx.profile.goal=n;await ctx.saveMeta();U.notice('Objetivo guardado.');});
 $('neutral').onchange=()=>{ctx.meta.neutral=$('neutral').checked;void ctx.saveMeta();};
 document.querySelectorAll('[data-theme-choice]').forEach(b=>b.onclick=()=>{ctx.meta.theme=b.dataset.themeChoice;ctx.applyTheme();void ctx.saveMeta();});
 $('soundTest').onclick=()=>ctx.beep('test',true);
 $('backup').onclick=()=>void operation(async()=>{const backup=await ctx.store.backup();const current=backup.profiles.find(p=>p.id===ctx.meta.active);if(current)current.rows=R.merge(current.rows,ctx.rows).slice(-S.MAX);const data=JSON.stringify(backup);U.download('schulte25-copia-'+R.dateKey()+'.json',data,'application/json');});
 $('restore').onchange=e=>{const file=e.target.files[0];e.target.value='';if(!file)return;void operation(async()=>{if(file.size>25*1024*1024)throw Error('El respaldo supera 25 MiB.');const imported=S.parseBackup(JSON.parse(await file.text()));if(new Set([...ctx.meta.profiles.map(p=>p.id),...imported.map(p=>p.id)]).size>S.MAX_PROFILES)throw Error('Demasiados perfiles.');if(!confirm('¿Combinar el respaldo con los perfiles locales?'))return;for(const p of imported){if(!ctx.meta.profiles.some(x=>x.id===p.id))ctx.meta.profiles.push(S.profile(p));await ctx.store.replace(p.id,R.merge(await ctx.store.list(p.id),p.rows).slice(-S.MAX));}await ctx.changeProfile(ctx.meta.active);render();U.notice('Respaldo importado.');});};
 $('showKey').onclick=()=>{const input=$('syncKey');input.type=input.type==='password'?'text':'password';text('showKey',input.type==='password'?'Mostrar':'Ocultar');};
 $('unlink').onclick=()=>{keys.delete(ctx.meta.active);$('syncKey').value='';$('syncKey').type='password';text('showKey','Mostrar');text('syncStatus','Desvinculado. Los datos locales se conservan.');};
 async function sync(action){
  if(location.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname))throw Error('La sincronización requiere HTTPS.');
  const id=ctx.meta.active,key=$('syncKey').value.trim().toLowerCase();
  if(action!=='register'&&!goodKey(key))throw Error('Introduce una clave de 64 caracteres hexadecimales.');
  if(action==='register'&&!confirm('¿Crear una cuenta por clave? Guarda la clave antes de cerrar la aplicación.'))return;
  if(action==='rotate'&&!confirm('¿Rotar la clave? La anterior dejará de funcionar.'))return;
  if(action==='delete'&&!confirm('¿Eliminar la copia remota? Las partidas locales se conservan.'))return;
  if(action==='merge'&&keys.get(id)!==key&&!confirm('¿Combinar las partidas locales con el historial de esta clave?'))return;
  const body=JSON.stringify(action==='merge'?{action,rows:ctx.rows}:{action});
  if(new Blob([body]).size>5*1024*1024)throw Error('El historial supera el límite remoto de 5 MiB. Exporta una copia local; no se enviaron datos.');
  text('syncStatus','Conectando…');
  const headers={'Content-Type':'application/json'};if(action!=='register')headers.Authorization='Bearer '+key;
  try{
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);let response;
   try{response=await fetch('sync.php',{method:'POST',headers,body,cache:'no-store',signal:controller.signal});}finally{clearTimeout(timeout);}
   const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'Respuesta no válida');
   if(action==='register'||action==='rotate'){if(!goodKey(data.key))throw Error('Respuesta no válida');keys.set(id,data.key);$('syncKey').value=data.key;$('syncKey').type='text';text('showKey','Ocultar');text('syncStatus','Guarda esta clave ahora. No se conserva al cerrar la aplicación.');}
   else if(action==='merge'){if(!Array.isArray(data.rows)||data.rows.length>S.MAX)throw Error('Historial remoto inválido');await ctx.store.replace(id,R.merge(ctx.rows,data.rows).slice(-S.MAX));await ctx.reloadRows();keys.set(id,key);text('syncStatus','Historial sincronizado · '+ctx.rows.length+' partidas. Resultados no certificados.');}
   else{keys.delete(id);$('syncKey').value='';$('syncKey').type='password';text('showKey','Mostrar');text('syncStatus','Copia remota eliminada.');}
  }catch(e){text('syncStatus','No se pudo sincronizar: '+e.message);throw e;}
 }
 for(const [id,action] of [['makeKey','register'],['syncNow','merge'],['rotateKey','rotate'],['deleteRemote','delete']])$(id).onclick=()=>void operation(()=>sync(action));
 return {render};
};