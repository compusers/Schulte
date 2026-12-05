'use strict';
window.SchulteUI=(()=>{
 const $=id=>document.getElementById(id);
 const text=(id,value)=>{$(id).textContent=String(value??'');};
 const node=(tag,value,cls)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=String(value);if(cls)el.className=cls;return el;};
 const options=(id,items,value)=>{const el=$(id);el.replaceChildren(...items.map(([v,t])=>{const o=node('option',t);o.value=String(v);return o;}));if(items.some(([v])=>String(v)===String(value)))el.value=String(value);};
 const download=(filename,data,type)=>{const url=URL.createObjectURL(new Blob([data],{type})),a=node('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const date=day=>new Date(day+'T12:00:00').toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric'});
 const time=v=>v===null?'—':v.toFixed(2)+' s';
 const number=v=>Number(v).toLocaleString('es-MX');
 const notice=message=>{text('notice',message);$('notice').hidden=!message;};
 return {$,text,node,options,download,date,time,number,notice};
})();