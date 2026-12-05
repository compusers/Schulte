(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./rules.js'));else root.SchulteRound=factory(root.SchulteRules);})(typeof globalThis!=='undefined'?globalThis:this,function roundFactory(R){
  'use strict';
  function create(c,{now=()=>performance.now(),wall=()=>Date.now(),rng=Math.random,id='round',day=R.dateKey(),daily=null}={}){
    const seq=R.sequence(c.size,c.mode),board=c.board||R.board(c,rng),positions=new Map(board.map((v,i)=>[v,i]));
    let started=now(),last=started,wallStart=wall(),step=0,errors=0,ended=false;
    const samples=[],misses=new Map();
    const elapsed=()=>Math.max(0,now()-started,wall()-wallStart);
    const cap=(c.limit||3600)*1000;
    const read=()=>({step,errors,next:seq[step],elapsed:Math.min(cap,elapsed()),remaining:Math.max(0,cap-elapsed()),expired:elapsed()>=cap,complete:step===seq.length,ended});
    function choose(value){
      const status=read();
      if(ended||status.expired||status.complete)return 'ignored';
      if(!positions.has(value))return 'ignored';
      if(value!==seq[step]){if(errors<100000){errors++;const pos=positions.get(value);misses.set(pos,(misses.get(pos)||0)+1);}return 'wrong';}
      const t=now();samples.push([positions.get(value),Math.min(3600000,Math.max(0,Math.round(t-last)))]);last=t;step++;
      return step===seq.length?'complete':'correct';
    }
    function finish(){
      if(ended)return null;const s=read();if(!s.complete&&!s.expired)return null;ended=true;
      if(!s.complete&&c.limit===0)return null;
      return R.clean({id,date:new Date(wallStart).toISOString(),day,size:c.size,mode:c.mode,score:step,errors,elapsed:s.complete?Math.round(s.elapsed)/1000:c.limit,daily,limit:c.limit,samples,misses:[...misses]});
    }
    return {board,read,choose,finish};
  }
  return {create};
});
