(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./core.js'));else root.SchulteRules=factory(root.SchulteCore);})(typeof globalThis!=='undefined'?globalThis:this,function rulesFactory(C){
  'use strict';
  const MODES={asc:'Ascendente',desc:'Descendente',letters:'Letras',mixed:'Alfanumérico',gorbov:'Schulte-Gorbov',memory:'Memoria visual',math:'Operaciones'};
  const LEVELS=['','', '', 'Principiante','Básico','Clásico','Avanzado','Experto','Maestro','Extremo'];
  const LIMITS=[0,25,40,60,90,120];
  const ALPHABET='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const config=(size,mode,limit=25)=>{
    size=Number(size);limit=Number(limit);
    if(!Number.isInteger(size)||size<3||size>9||!Object.hasOwn(MODES,mode)||!LIMITS.includes(limit))throw Error('Configuración inválida');
    if((mode==='letters'&&size>5)||(mode==='mixed'&&size>7))throw Error('Modo no disponible para este tamaño');
    return {size,mode,limit};
  };
  function sequence(size,mode){
    const n=config(size,mode).size**2;
    const a=Array.from({length:n},(_,i)=>i+1);
    if(mode==='desc')return a.reverse();
    if(mode==='gorbov'){
      const red=Math.ceil(n/2), black=Math.floor(n/2),out=[];
      for(let i=1;i<=red;i++){out.push(i);if(i<=black)out.push(n-i+1);}
      return out;
    }
    return a;
  }
  function label(id,c){
    if(c.mode==='letters')return ALPHABET[id-1];
    if(c.mode==='mixed')return id%2?String((id+1)/2):ALPHABET[id/2-1];
    if(c.mode==='gorbov')return id<=Math.ceil(c.size**2/2)?`A${id}`:`B${id-Math.ceil(c.size**2/2)}`;
    return String(id);
  }
  function tile(id,c){if(c.mode==='math'){const a=1+(id%4);return id%3===0?`${id+a}−${a}`:id%3===1?`${id-1}+1`:`${id+2}−2`;}return label(id,c);}
  function board(c,rng=Math.random){const a=sequence(c.size,c.mode);for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function daily(day){const d=C.daily(day);return {...d,limit:25};}
  function unlocked(rows,size){
    if(size<=5)return true;
    const threshold={6:3,7:5,8:10,9:15}[size];
    return rows.filter(r=>r.size===size-1&&r.mode==='asc'&&r.limit>0&&r.score===r.size**2).length>=threshold;
  }
  function clean(r){
    if(!r||typeof r.id!=='string'||!/^[-\w]{1,100}$/.test(r.id)||typeof r.date!=='string'||!Number.isFinite(Date.parse(r.date))||!C.validDay(r.day))return null;
    const date=new Date(r.date).toISOString();if(!/^\d{4}-/.test(date))return null;
    if(!Number.isInteger(r.size)||!Object.hasOwn(MODES,r.mode))return null;
    let c;try{c=config(r.size,r.mode,r.limit??25);}catch{return null;}
    if(r.limit!==undefined&&!Number.isInteger(r.limit))return null;
    const {score,errors,elapsed}=r,n=c.size*c.size;
    if(!Number.isInteger(score)||score<0||score>n||!Number.isInteger(errors)||errors<0||errors>100000||!Number.isFinite(elapsed)||elapsed<0||elapsed>(c.limit||3600))return null;
    if(score!==n&&(c.limit===0||elapsed!==c.limit))return null;
    if(r.daily!==null&&(!C.validDay(r.daily)||r.daily>r.day||c.size!==5||c.limit!==25||daily(r.daily).mode!==c.mode))return null;
    let samples=[];
    if(Array.isArray(r.samples)&&r.samples.length<=n){
      const seen=new Set();
      samples=r.samples.filter(s=>Array.isArray(s)&&s.length===2&&Number.isInteger(s[0])&&s[0]>=0&&s[0]<n&&Number.isInteger(s[1])&&s[1]>=0&&s[1]<=3600000&&!seen.has(s[0])&&seen.add(s[0])).slice(0,score);
    }
    let misses=[];
    if(Array.isArray(r.misses)&&r.misses.length<=n){
      const seen=new Set();let count=0;
      for(const x of r.misses){if(!Array.isArray(x)||x.length!==2||!Number.isInteger(x[0])||x[0]<0||x[0]>=n||!Number.isInteger(x[1])||x[1]<1||seen.has(x[0])||count+x[1]>errors)continue;seen.add(x[0]);count+=x[1];misses.push(x);}
    }
    return {id:r.id,date,day:r.day,size:c.size,mode:c.mode,score,errors,elapsed,daily:r.daily,limit:c.limit,samples,misses};
  }
  function merge(...lists){const m=new Map();for(const list of lists)if(Array.isArray(list))for(const x of list){const r=clean(x);if(r&&!m.has(r.id))m.set(r.id,r);}return [...m.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));}
  function points(r){const n=r.size*r.size;return Math.max(0,Math.round(r.score*300+(r.score===n&&r.limit?Math.max(0,r.limit-r.elapsed)*250:0)-r.errors*100));}
  function xp(r){return Math.floor(r.score*(1+(r.size-3)*.2))+(r.score===r.size**2?10:0);}
  function summarize(rows,{zoneLimit=100}={}){
    let hits=0,errors=0,best=0,record=Infinity,completed=0,peak=0,experience=0;
    const times=[],zone=Array.from({length:zoneLimit?rows[0]?.size**2||0:0},()=>[0,0]);
    for(const r of rows){hits+=r.score;errors+=r.errors;best=Math.max(best,r.score);peak=Math.max(peak,points(r));experience+=xp(r);if(r.score===r.size**2){completed++;record=Math.min(record,r.elapsed);times.push(r.elapsed);}}
    const wrongZone=zone.map(()=>0);
    if(zoneLimit>0)for(const r of rows.slice(-zoneLimit)){for(const [i,ms] of r.samples||[]){if(zone[i]){zone[i][0]+=ms;zone[i][1]++;}}for(const [i,count] of r.misses||[])if(i<wrongZone.length)wrongZone[i]+=count;}
    const median=a=>{if(!a.length)return null;const t=[...a].sort((x,y)=>x-y),i=Math.floor(t.length/2);return t.length%2?t[i]:(t[i-1]+t[i])/2;};
    const k=Math.min(5,Math.floor(times.length/2)),first=median(times.slice(0,k)),last=median(times.slice(-k)),mid=median(times);
    return {count:rows.length,best,accuracy:hits+errors?100*hits/(hits+errors):null,record:completed?record:null,completed,peak,experience,median:mid,consistency:mid===null?null:median(times.map(t=>Math.abs(t-mid))),wrongZone,improvement:k&&first>0?100*(first-last)/first:null,zone:zone.map(([sum,n])=>n?sum/n/1000:null)};
  }
  function month(year,mon){const start=new Date(year,mon,1,12);return {offset:(start.getDay()+6)%7,days:new Date(year,mon+1,0,12).getDate(),label:start.toLocaleDateString('es-MX',{month:'long',year:'numeric'})};}
  return {MODES,LEVELS,LIMITS,config,sequence,label,tile,board,daily,unlocked,clean,merge,points,xp,summarize,month,dateKey:C.dateKey,shiftDay:C.shiftDay,streak:C.streak,validDay:C.validDay,migrate:C.migrate};
});
