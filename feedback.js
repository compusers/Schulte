(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SchulteFeedback=api;})(typeof globalThis!=='undefined'?globalThis:this,function factory(){
  function create(env){
    let context=null, serial=0, player=null;
    const tones={correct:[740,.12],wrong:[220,.20],start:[520,.18],complete:[880,.25],timeout:[300,.22],test:[660,.25]};
    const patterns={correct:100,wrong:[100,55,100],start:120,complete:[100,55,160],timeout:[120,60,120],test:400};
    const motor=()=>typeof env.navigator?.vibrate==='function'?env.navigator.vibrate:typeof env.navigator?.webkitVibrate==='function'?env.navigator.webkitVibrate:null;
    function vibrate(kind){
      const fn=motor();if(!fn)return {ok:false,reason:'unsupported'};
      if(env.document?.visibilityState==='hidden')return {ok:false,reason:'hidden'};
      if(env.navigator?.userActivation?.hasBeenActive===false&&env.navigator?.userActivation?.isActive!==true)return {ok:false,reason:'activation'};
      try{return fn.call(env.navigator,patterns[kind]||patterns.test)===true?{ok:true}:{ok:false,reason:'blocked'};}catch{return {ok:false,reason:'blocked'};}
    }
    function stopVibration(){try{motor()?.call(env.navigator,0);}catch{}}
    function stopSound(){serial++;try{player?.pause();}catch{}}
    function wav(freq,duration){
      const rate=16000,n=Math.round(rate*duration),bytes=new Uint8Array(44+n*2),v=new DataView(bytes.buffer);
      const str=(p,s)=>{for(let i=0;i<s.length;i++)bytes[p+i]=s.charCodeAt(i);};
      str(0,'RIFF');v.setUint32(4,36+n*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*2,true);
      for(let i=0;i<n;i++){const t=i/rate,shape=Math.min(1,t/.008,(duration-t)/.04);v.setInt16(44+2*i,Math.round(8000*Math.max(0,shape)*Math.sin(2*Math.PI*freq*t)),true);}
      return 'data:audio/wav;base64,'+env.btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''));
    }
    async function fallback(freq,duration,id){
      if(id!==serial)return {ok:false,reason:'superseded'};
      try{if(typeof env.Audio!=='function')return {ok:false,reason:'unsupported'};player?.pause();player=new env.Audio(wav(freq,duration));player.volume=.7;await player.play();return {ok:true,method:'media'};}catch{return {ok:false,reason:'blocked'};}
    }
    async function sound(kind){
      const id=++serial,[freq,duration]=tones[kind]||tones.test;
      if(env.document?.visibilityState==='hidden')return {ok:false,reason:'hidden'};
      try{
        const A=env.AudioContext||env.webkitAudioContext;
        if(!A)return fallback(freq,duration,id);
        if(!context||context.state==='closed')context=new A();
        if(context.state!=='running'){
          // Invoke resume synchronously within the gesture, then schedule the tone only when running.
          const resume=context.resume();
          let timer;
          try{await Promise.race([resume,new Promise((_,reject)=>{timer=env.setTimeout(()=>reject(Error('audio resume timeout')),800);})]);}
          finally{if(timer!==undefined)env.clearTimeout(timer);}
        }
        if(id!==serial)return {ok:false,reason:'superseded'};
        if(context.state!=='running')return fallback(freq,duration,id);
        const t=context.currentTime,o=context.createOscillator(),g=context.createGain();
        o.type='sine';o.frequency.setValueAtTime(freq,t);
        g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.18,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+duration);
        o.connect(g);g.connect(context.destination);o.onended=()=>{try{o.disconnect();g.disconnect();}catch{}};
        o.start(t);o.stop(t+duration+.01);return {ok:true,method:'webaudio'};
      }catch{return fallback(freq,duration,id);}
    }
    return {sound,vibrate,stopSound,stopVibration,canVibrate:()=>!!motor(),canSound:()=>!!(env.AudioContext||env.webkitAudioContext||env.Audio)};
  }
  return {create};
});
