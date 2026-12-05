'use strict';
window.SchulteGame=(ctx)=>{
 const R=window.SchulteRules,G=window.SchulteRound,U=window.SchulteUI,{$,text,node}=U;
 const colors=['#25678c','#a64057','#985c24','#226f59','#84661b','#6350a4','#934578'];
 let phase='idle',selection=null,day=null,engine=null,clock=null,stage=null,tiles=[],lastDisplay='',currentBoard=[];
 const busy=()=>['countdown','preview','running','saving'].includes(phase);
 function lock(){document.body.classList.toggle('playing',busy());document.querySelectorAll('[data-view]').forEach(b=>b.disabled=busy());$('cancel').hidden=!busy()||phase==='saving';$('gameHome').hidden=busy();$('backGame').disabled=phase==='saving';}
 function clear(){clearInterval(clock);clearTimeout(stage);clock=stage=null;}
 function feedback(message,kind=''){text('gameFeedback',message);$('gameFeedback').className='centered '+kind;}
 function describe(c){
  switch(c.mode){case 'desc':return 'Encuentra los números del mayor al menor.';case 'letters':return 'Encuentra las letras en orden alfabético.';case 'mixed':return 'Alterna 1, A, 2, B y continúa la secuencia.';case 'gorbov':return 'Alterna A ascendente y B descendente. Las letras distinguen ambas series.';case 'memory':return 'Memoriza las posiciones durante 5 segundos y localiza los números ocultos.';case 'math':return 'Selecciona la operación cuyo resultado coincide con el siguiente número.';default:return 'Encuentra los números del menor al mayor.';}
 }
 function renderBoard(values=[],hiddenLabels=false,enabled=false){
  const board=$('board'),c=selection,n=c.size*c.size;board.style.setProperty('--n',c.size);board.dataset.dense=String(c.size>=8);tiles=[];
  const fragment=document.createDocumentFragment();
  for(let i=0;i<n;i++){
   const value=values[i],b=node('button',value===undefined?'':hiddenLabels?'?':R.tile(value,c),'tile');
   b.type='button';b.disabled=!enabled||value===undefined;
   if(value===undefined){b.classList.add('placeholder');b.setAttribute('aria-hidden','true');}
   else{b.dataset.value=String(value);b.setAttribute('aria-label',hiddenLabels?'Posición '+(i+1):R.tile(value,c));if(c.mode==='math')b.classList.add('math');b.style.background=c.mode==='gorbov'?(value<=Math.ceil(n/2)?'#a64057':'#252935'):ctx.meta.neutral||ctx.meta.theme==='contrast'?'#344b75':colors[Math.floor((day?window.SchulteCore.seeded(day+':color:'+i)():Math.random())*colors.length)];}
   tiles.push(b);fragment.append(b);
  }
  board.replaceChildren(fragment);
 }
 function metrics(s={step:0,errors:0,next:R.sequence(selection.size,selection.mode)[0],elapsed:0,remaining:selection.limit*1000}){
  const c=selection,ms=c.limit?s.remaining:s.elapsed;
  const display=(Math.max(0,Math.ceil(ms/100)/10)).toFixed(1)+' s';
  if(lastDisplay!==display){text('timer',display);lastDisplay=display;}
  text('next',s.next===undefined?'✓':R.label(s.next,c));text('hits',s.step+'/'+c.size**2);text('errors',s.errors);
  $('track').hidden=!c.limit;$('track').setAttribute('aria-valuenow',String(c.limit?Math.round(s.remaining/(c.limit*10)):100));$('timeBar').style.width=c.limit?Math.max(0,Math.min(100,s.remaining/(c.limit*10)))+'%':'100%';$('track').classList.toggle('urgent',c.limit>0&&s.remaining<=5000);
 }
 function open(c,d=null){
  if(busy())return;
  clear();selection={...R.config(c.size,c.mode,c.limit),...(c.board?{board:c.board}:{})};day=d;phase='ready';engine=null;lastDisplay='';
  ctx.show('game');text('gameKind',d?'DESAFÍO DIARIO':selection.limit?'PRÁCTICA':'MODO ZEN');text('gameTitle',selection.size+' × '+selection.size+' · '+R.MODES[selection.mode]);text('gameStatus','Listo');text('overlayTitle','¿Preparado?');text('overlayText',describe(selection)+(selection.limit?' Tienes '+selection.limit+' segundos.':' Sin límite de entrenamiento.'));
  $('start').hidden=false;text('start','Comenzar');$('overlay').hidden=false;renderBoard();metrics();feedback('El tablero se revelará al comenzar.');lock();
 }
 function begin(){
  if(phase!=='ready'&&phase!=='finished')return;
  clear();phase='countdown';lock();$('start').hidden=true;$('overlay').hidden=false;text('gameStatus','Preparación');ctx.beep('start');currentBoard=selection.board||R.board(selection);
  const end=performance.now()+3000;
  function count(){
   if(phase!=='countdown')return;const left=Math.ceil((end-performance.now())/1000);
   if(left>0){text('overlayTitle',left);text('overlayText','Prepárate');stage=setTimeout(count,Math.min(100,Math.max(10,end-performance.now())));return;}
   if(selection.mode==='memory'){phase='preview';text('gameStatus','Memoriza');$('overlay').hidden=true;renderBoard(currentBoard,false,false);feedback('Memoriza las posiciones durante 5 segundos.');stage=setTimeout(launch,5000);}else launch();
  }
  count();
 }
 function launch(){
  if(!['countdown','preview'].includes(phase))return;
  phase='running';engine=G.create({...selection,board:currentBoard},{id:window.SchulteStorage.uid(),day:R.dateKey(),daily:day});
  $('overlay').hidden=true;renderBoard(engine.board,selection.mode==='memory',true);text('gameStatus','En juego');metrics(engine.read());feedback('Busca '+R.label(engine.read().next,selection)+'.');clock=setInterval(tick,100);lock();
 }
 function tick(){
  if(phase!=='running')return;const s=engine.read();
  if(s.expired){void finish();return;}
  const ms=selection.limit?s.remaining:s.elapsed,display=(Math.ceil(ms/100)/10).toFixed(1)+' s';
  if(display!==lastDisplay){text('timer',display);lastDisplay=display;if(selection.limit){$('track').setAttribute('aria-valuenow',String(Math.round(s.remaining/(selection.limit*10))));$('timeBar').style.width=Math.max(0,s.remaining/(selection.limit*10))+'%';$('track').classList.toggle('urgent',s.remaining<=5000);}}
 }
 async function finish(){
  if(phase!=='running')return;
  const s=engine.read();if(!s.complete&&!s.expired)return;
  phase='saving';clear();lock();const r=engine.finish();
  metrics(s);renderBoard();$('overlay').hidden=false;text('overlayTitle',s.complete?'¡Reto completado!':'Tiempo agotado');text('gameStatus',s.complete?'Completado':'Finalizado');ctx.beep(s.complete?'complete':'timeout');
  if(r){text('overlayText',r.score+'/'+r.size**2+' · '+r.elapsed.toFixed(2)+' s · '+U.number(R.points(r))+' puntos');try{await ctx.addRound(r);feedback('Resultado guardado · +'+R.xp(r)+' XP','good');ctx.sendResult(r);}catch{feedback('No se pudo guardar el resultado. Se conserva en memoria durante esta sesión.','bad');}}
  else{text('overlayText','Sesión finalizada sin guardar una partida incompleta.');}
  phase='finished';$('start').hidden=false;text('start','Volver a jugar');lock();$('start').focus({preventScroll:true});
 }
 $('board').addEventListener('click',e=>{
  const b=e.target.closest('button[data-value]');if(!b||b.disabled||phase!=='running')return;
  const value=Number(b.dataset.value),result=engine.choose(value);
  if(result==='ignored'){tick();return;}
  if(result==='wrong'){ctx.beep('wrong');b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),220);feedback('Busca '+R.label(engine.read().next,selection)+'.','bad');}
  else{b.disabled=true;b.classList.add('done');b.textContent='✓';if(result==='complete'){void finish();return;}ctx.beep('correct');feedback('Correcto. Busca '+R.label(engine.read().next,selection)+'.','good');}
  metrics(engine.read());
 });
 function leave(){if(phase==='saving')return;if(busy()&&!confirm('¿Cancelar sin registrar esta partida?'))return;clear();phase='idle';engine=null;lock();if(ctx.embedded)open(selection,day);else ctx.show('home');}
 $('start').onclick=begin;$('cancel').onclick=leave;$('backGame').onclick=leave;$('gameHome').onclick=leave;
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&['countdown','preview'].includes(phase)){clear();phase='ready';open(selection,day);}else tick();});
 window.addEventListener('pageshow',tick);
 return {open,busy,describe};
};