(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./rules.js'),root);else root.SchulteStorage=factory(root.SchulteRules,root);})(typeof globalThis!=='undefined'?globalThis:this,function storageFactory(R,env){
  'use strict';
  const MAX=10000,MAX_PROFILES=32,MAX_IMPORT=50000,KEY='schulte25.state.v3';
  const uid=()=>env.crypto?.randomUUID?.()||'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const name=s=>typeof s==='string'?s.trim().slice(0,40):'';
  const profile=(p={})=>({id:typeof p.id==='string'&&/^[-\w]{1,100}$/.test(p.id)?p.id:uid(),name:name(p.name)||'Mi perfil',goal:Number.isInteger(p.goal)&&p.goal>=1&&p.goal<=100?p.goal:7});
  function normalize(raw){
    const profiles=Array.isArray(raw?.profiles)?raw.profiles.filter(p=>p&&typeof p.id==='string'&&/^[-\w]{1,100}$/.test(p.id)&&name(p.name)).slice(0,MAX_PROFILES).map(profile):[];
    const unique=[...new Map(profiles.map(p=>[p.id,p])).values()];if(!unique.length)unique.push(profile({id:'default'}));
    return {profiles:unique,active:unique.some(p=>p.id===raw?.active)?raw.active:unique[0].id,sound:raw?.sound===true,neutral:raw?.neutral===true,theme:['dark','light','warm','contrast'].includes(raw?.theme)?raw.theme:'dark',selection:{size:5,mode:'asc',limit:25,...safeSelection(raw?.selection)}};
  }
  function safeSelection(c){try{return R.config(c.size,c.mode,c.limit);}catch{return {};}}
  const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  const done=t=>new Promise((resolve,reject)=>{t.oncomplete=resolve;t.onabort=t.onerror=()=>reject(t.error||Error('Transacción fallida'));});
  function openDB(dbName){
    return new Promise((resolve,reject)=>{
      const q=env.indexedDB.open(dbName,1);let blocked=false;
      q.onupgradeneeded=()=>{const db=q.result;db.createObjectStore('meta');const rounds=db.createObjectStore('rounds',{keyPath:['profile','id']});rounds.createIndex('profile','profile');};
      q.onsuccess=()=>{if(blocked){q.result.close();return;}q.result.onversionchange=()=>q.result.close();resolve(q.result);};
      q.onerror=()=>reject(q.error);q.onblocked=()=>{blocked=true;const error=Error('Cierra otras ventanas de la aplicación.');error.name='StorageBlocked';reject(error);};
    });
  }
  async function open(namespace='main'){
    const key=KEY+'.'+namespace,legacyKey=namespace==='main'?'schulte25.state.v2':'schulte25.state.v2.embed.'+namespace.slice(6);
    let db=null,meta=null,localRows=Object.create(null),notice='',fallback=false;
    function read(k){const raw=env.localStorage.getItem(k);return raw?JSON.parse(raw):null;}
    let legacy=null,local=null,readFailed=false;
    try{local=read(key);legacy=read(legacyKey);if(namespace!=='main'&&legacy)legacy={profiles:[legacy],active:legacy.id};if(namespace==='main'&&!legacy){const old=read('schulte25.history.v1');if(old)legacy={profiles:[{id:'default',name:'Mi perfil',rows:R.migrate(old)}],active:'default'};}}catch{readFailed=true;notice='No se pudo leer el almacenamiento anterior. No se ha eliminado.';}
    try{
      if(!env.indexedDB)throw Error('IndexedDB no disponible');
      db=await openDB('schulte25-v3-'+namespace);
      let tx=db.transaction('meta','readonly');meta=await req(tx.objectStore('meta').get('state'));
      if(!meta){
        const source=local?.meta||legacy;meta=normalize(source);
        const rows=Object.assign(Object.create(null),local?.rows||Object.fromEntries((legacy?.profiles||[]).filter(p=>p&&typeof p.id==='string').map(p=>[p.id,p.rows||[]])));
        tx=db.transaction(['meta','rounds'],'readwrite');const finished=done(tx);
        tx.objectStore('meta').put(meta,'state');
        for(const p of meta.profiles)for(const r of R.merge(rows[p.id]||[]).slice(-MAX))tx.objectStore('rounds').put({...r,profile:p.id});
        await finished;
      }
      meta=normalize(meta);
    }catch(error){
      if(error.name==='StorageBlocked')throw error;
      if(db){db.close();throw Error('No se pudo abrir el historial de IndexedDB. Cierra otras pestañas y vuelve a intentar.');}
      fallback=true;meta=normalize(local?.meta||legacy);localRows=Object.assign(Object.create(null),local?.rows||Object.fromEntries((legacy?.profiles||[]).filter(p=>p&&typeof p.id==='string').map(p=>[p.id,R.merge(p.rows||[]).slice(-MAX)])));
      notice='Almacenamiento alternativo local; exporta copias periódicas.';
    }
    async function list(id){
      if(!db)return R.merge(localRows[id]||[]).slice(-MAX);
      const tx=db.transaction('rounds','readonly');const all=await req(tx.objectStore('rounds').index('profile').getAll(id));return R.merge(all).slice(-MAX);
    }
    function flush(){env.localStorage.setItem(key,JSON.stringify({meta,rows:localRows}));}
    async function save(next){meta=normalize(next);if(db){const tx=db.transaction('meta','readwrite'),p=done(tx);tx.objectStore('meta').put(meta,'state');await p;}else flush();}
    async function append(id,row,obsolete=[]){
      const r=R.clean(row);if(!r)throw Error('Partida inválida');
      if(db){const tx=db.transaction('rounds','readwrite'),p=done(tx),s=tx.objectStore('rounds');s.put({...r,profile:id});for(const old of obsolete)s.delete([id,old]);await p;}
      else{localRows[id]=R.merge(localRows[id]||[],[r]).slice(-MAX);flush();}
    }
    async function replace(id,rows){
      const clean=R.merge(rows).slice(-MAX);
      if(db){const tx=db.transaction('rounds','readwrite'),p=done(tx),s=tx.objectStore('rounds'),q=s.index('profile').openKeyCursor(env.IDBKeyRange.only(id));q.onsuccess=()=>{const cursor=q.result;if(cursor){s.delete(cursor.primaryKey);cursor.continue();}else for(const r of clean)s.put({...r,profile:id});};await p;}
      else{localRows[id]=clean;flush();}
    }
    async function remove(id){await replace(id,[]);if(!db){delete localRows[id];flush();}}
    async function backup(){const profiles=[];for(const p of meta.profiles)profiles.push({...p,rows:await list(p.id)});return {format:'schulte25-v3',profiles};}
    return {meta,list,save,append,replace,remove,backup,notice,readFailed,fallback};
  }
  function parseBackup(data){
    if(!data||!['schulte25-v2','schulte25-v3'].includes(data.format)||!Array.isArray(data.profiles)||!data.profiles.length||data.profiles.length>MAX_PROFILES)throw Error('Formato de respaldo inválido');
    let total=0;
    return data.profiles.map(p=>{if(!p||typeof p.id!=='string'||!/^[-\w]{1,100}$/.test(p.id)||!name(p.name)||!Array.isArray(p.rows)||p.rows.length>MAX||(total+=p.rows.length)>MAX_IMPORT)throw Error('Respaldo fuera de límites');const rows=R.merge(p.rows);if(rows.length!==new Set(p.rows.map(r=>r?.id)).size)throw Error('Partidas inválidas');return {...profile(p),rows};});
  }
  return {open,parseBackup,normalize,profile,uid,MAX,MAX_PROFILES,MAX_IMPORT};
});
