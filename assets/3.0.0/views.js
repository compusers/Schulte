'use strict';
window.SchulteViews=(ctx)=>{
 const R=window.SchulteRules,C=window.SchulteCore,U=window.SchulteUI,{$,text,node,options}=U;
 let selected=R.dateKey(),month=new Date(selected+'T12:00:00'),historyLimit=30;
 const counts=()=>ctx.rows.reduce((m,r)=>(r.daily&&m.set(r.daily,(m.get(r.daily)||false)||r.score===r.size**2),m),new Map());
 const eligible=size=>R.unlocked(ctx.rows,size)||ctx.rows.some(r=>r.size>=size);
 const requirement=size=>'Completa '+({6:3,7:5,8:10,9:15}[size]||0)+' retos ascendentes con tiempo de '+(size-1)+' × '+(size-1);
 function home(){
  const today=R.dateKey(),d=R.daily(today),rows=ctx.rows,classic=rows.filter(r=>r.size===5&&r.mode==='asc'&&r.limit===25),s=R.summarize(classic,{zoneLimit:0});
  text('welcomeName','Perfil: '+ctx.profile.name);text('homeDate',U.date(today));text('homeDaily',R.MODES[d.mode]+' · 5 × 5 · 25 segundos');text('homeRecord',s.count?U.number(s.peak)+' pts':'Sin récord');
  const xp=rows.reduce((a,r)=>a+R.xp(r),0);text('homeXP',U.number(xp)+' XP · Nivel de experiencia '+(Math.floor(xp/100)+1)+(s.record!==null?' · '+U.time(s.record):''));
  const recent=rows.filter(r=>r.mode==='asc'&&r.limit===25).slice(-5),size=recent.length?recent.at(-1).size:5;
  const last=recent.filter(r=>r.size===size),ratio=last.length?last.reduce((a,r)=>a+r.score/r.size**2,0)/last.length:0;
  const recommended=ratio>=.9&&size<9&&eligible(size+1)?size+1:ratio<.45&&last.length>=3?Math.max(3,size-1):size;
  text('recommendation','Nivel sugerido: '+R.LEVELS[recommended]+' · '+recommended+' × '+recommended+'.');
 }
 function daily(){
  const today=R.dateKey(),status=counts(),y=month.getFullYear(),m=month.getMonth(),cal=R.month(y,m);text('monthLabel',cal.label);
  $('monthNext').disabled=y*12+m>=new Date(today+'T12:00:00').getFullYear()*12+new Date(today+'T12:00:00').getMonth();
  const grid=$('calendar'),items=['L','M','M','J','V','S','D'].map(x=>node('span',x));
  for(let i=0;i<cal.offset;i++)items.push(node('span',''));
  let done=0;
  for(let i=1;i<=cal.days;i++){const day=R.dateKey(new Date(y,m,i,12)),b=node('button',i,status.get(day)?'completed':status.has(day)?'attempted':'');b.type='button';b.disabled=day>today;b.setAttribute('aria-label',U.date(day)+(status.get(day)?', completado':status.has(day)?', practicado':''));b.setAttribute('aria-pressed',String(day===selected));b.onclick=()=>{selected=day;daily();};items.push(b);if(status.get(day))done++;}
  grid.replaceChildren(...items);text('monthProgress',done+'/'+cal.days+' completados'+(done===cal.days?' · Trofeo mensual obtenido':''));
  const d=R.daily(selected),first=ctx.rows.find(r=>r.daily===selected);text('selectedDate',U.date(selected));text('dailyDetails',R.MODES[d.mode]+' · 5 × 5 · 25 s'+(first?' · Primer intento: '+first.score+'/25':' · Sin intentos'));$('dailyPlay').disabled=selected>today;
 }
 $('monthPrev').onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1,12);daily();};
 $('monthNext').onclick=()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1,12);daily();};
 $('dailyPlay').onclick=()=>ctx.game.open(R.daily(selected),selected);
 $('homeDailyStart').onclick=()=>{const d=R.dateKey();ctx.game.open(R.daily(d),d);};
 const selectedRows=()=>{const size=Number($('filterSize').value),mode=$('filterMode').value,limit=Number($('filterLimit').value),period=$('filterPeriod').value,today=R.dateKey(),min=period==='all'?null:R.shiftDay(today,1-Number(period));return ctx.rows.filter(r=>r.size===size&&r.mode===mode&&r.limit===limit&&(!min||r.day>=min&&r.day<=today));};
 function filterModes(){const size=Number($('filterSize').value);options('filterMode',Object.entries(R.MODES).filter(([v])=>!(v==='letters'&&size>5||v==='mixed'&&size>7)),$('filterMode').value||'asc');}
 function progress(){
  const rows=selectedRows(),s=R.summarize(rows),size=Number($('filterSize').value),total=size**2,all=ctx.rows,xp=all.reduce((a,r)=>a+R.xp(r),0),today=R.dateKey(),week=R.shiftDay(today,-((new Date(today+'T12:00:00').getDay()+6)%7));
  text('xpSummary',U.number(xp)+' XP · Nivel '+(1+Math.floor(xp/100)));text('weekly',all.filter(r=>r.day>=week&&r.day<=today).length+'/'+ctx.profile.goal+' partidas esta semana · Racha '+R.streak(all,today)+' días');
  const badges=C.BADGES.filter(b=>b[3](all)).map(b=>b[1]);if(all.some(r=>r.size===9&&r.score===81))badges.push('Extremo');text('badges',badges.length?'Logros: '+badges.join(' · '):'Completa partidas para obtener logros.');
  const stats=[['Partidas',s.count],['Mejor resultado',s.count?s.best+'/'+total:'—'],['Precisión',s.accuracy===null?'—':s.accuracy.toFixed(1)+'%'],['Mejor tiempo',U.time(s.record)],['Mediana',U.time(s.median)],['Variación mediana',U.time(s.consistency)],['Mejora',s.improvement===null?'—':s.improvement.toFixed(1)+'%'],['Récord de puntos',s.count?U.number(s.peak):'—'],['Completadas',s.completed]];
  $('stats').replaceChildren(...stats.map(([k,v])=>{const box=node('div',undefined,'stat');box.append(node('small',k),node('strong',v));return box;}));
  $('chart').replaceChildren(...rows.slice(-20).map(r=>{const slot=node('div',undefined,'chart-slot'),bar=node('div',undefined,'bar');bar.style.height=(r.score/total*90)+'%';slot.title=r.day+' · '+r.score+'/'+total;slot.append(node('span',r.score),bar);return slot;}));
  if(!rows.length)$('chart').append(node('p','Sin partidas comparables.'));
  const completed=rows.filter(r=>r.score===total).slice(-20),max=Math.max(1,...completed.map(r=>r.elapsed));$('timeChart').replaceChildren(...completed.map(r=>{const slot=node('div',undefined,'chart-slot'),bar=node('div',undefined,'bar');bar.style.height=(r.elapsed/max*85)+'%';slot.title=r.day+' · '+U.time(r.elapsed);slot.append(node('span',r.elapsed.toFixed(1)),bar);return slot;}));if(!completed.length)$('timeChart').append(node('p','Sin tableros completados.'));
  $('heat').style.setProperty('--n',size);$('heat').replaceChildren(...Array.from({length:total},(_,i)=>{const v=s.zone[i],n=node('div',v==null?'—':v.toFixed(1)+'s',v==null?'':v<.7?'fast':v<1.4?'medium':'slow');n.title='Posición '+(i+1);return n;}));
  $('errorHeat').style.setProperty('--n',size);$('errorHeat').replaceChildren(...Array.from({length:total},(_,i)=>{const v=s.wrongZone[i]||0,n=node('div',v||'—',v>2?'slow':v?'medium':'');n.title='Posición '+(i+1)+' · '+v+' errores registrados';return n;}));
  $('history').replaceChildren(...rows.slice(-historyLimit).reverse().map(r=>{const box=node('div',undefined,'history-row'),left=node('div'),right=node('div');left.append(node('strong',new Date(r.date).toLocaleString('es-MX')),node('small',(r.daily?'Diario · ':'')+r.errors+' errores'));right.append(node('strong',r.score+'/'+total),node('small',U.time(r.elapsed)+' · '+U.number(R.points(r))+' pts'));box.append(left,right);return box;}));
  if(!rows.length)$('history').append(node('p','Sin partidas para esta selección.'));$('more').hidden=rows.length<=historyLimit;$('csv').disabled=!rows.length;
 }
 options('filterSize',Array.from({length:7},(_,i)=>[i+3,(i+3)+' × '+(i+3)]),5);filterModes();
 options('filterLimit',R.LIMITS.map(v=>[v,v?v+' segundos':'Zen']),25);
 for(const id of ['filterSize','filterMode','filterLimit','filterPeriod'])$(id).onchange=()=>{if(id==='filterSize')filterModes();historyLimit=30;progress();};
 $('more').onclick=()=>{historyLimit+=30;progress();};
 $('csv').onclick=()=>{const rows=selectedRows(),csv='fecha_iso,dia,nivel,modo,limite,aciertos,total,errores,segundos,puntos,diario\n'+rows.map(r=>[r.date,r.day,r.size,r.mode,r.limit,r.score,r.size**2,r.errors,r.elapsed,R.points(r),r.daily||''].join(',')).join('\n');U.download('schulte25-historial.csv','\uFEFF'+csv,'text/csv;charset=utf-8');};
 let setupSize=5,custom=false;
 function setup(isCustom){custom=isCustom;setupSize=eligible(ctx.meta.selection.size)?ctx.meta.selection.size:5;$('mode').replaceChildren();$('limit').replaceChildren();$('customFields').hidden=!custom;renderLevels();if(!$('setup').open)$('setup').showModal();}
 function renderLevels(){
  $('levelList').replaceChildren(...Array.from({length:7},(_,i)=>{const size=i+3,ok=eligible(size),b=node('button');b.type='button';b.disabled=!ok;b.setAttribute('aria-pressed',String(setupSize===size));b.append(node('strong',R.LEVELS[size]+' · '+size+' × '+size),node('small',ok?'Disponible':requirement(size)));b.onclick=()=>{setupSize=size;renderLevels();};return b;}));
  const mode=$('mode').value||ctx.meta.selection.mode,limit=$('limit').value||ctx.meta.selection.limit;
  options('mode',Object.entries(R.MODES).filter(([v])=>!(v==='letters'&&setupSize>5||v==='mixed'&&setupSize>7)),mode);options('limit',R.LIMITS.map(v=>[v,v?v+' segundos':'Zen · sin cronómetro límite']),limit);hint();
 }
 function hint(){text('modeHint',ctx.game.describe({size:setupSize,mode:$('mode').value||'asc'}));}
 $('mode').onchange=hint;$('closeSetup').onclick=()=>$('setup').close();
 $('newGame').onclick=()=>setup(false);$('customGame').onclick=()=>setup(true);
 $('playSelected').onclick=()=>{if(!eligible(setupSize))return;const c=R.config(setupSize,custom?$('mode').value:'asc',custom?Number($('limit').value):25);ctx.meta.selection=c;void ctx.saveMeta();$('setup').close();ctx.game.open(c);};
 return {home,daily,progress};
};