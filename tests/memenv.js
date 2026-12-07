const crypto=require('crypto');
module.exports=function(today){
  const T={};const tb=t=>T[t]=T[t]||[];
  let c=0;const sess={};
  return {T,
   db:{all:t=>tb(t),get:(t,id)=>tb(t).find(r=>r.id===id)||null,insert:(t,o)=>tb(t).push(Object.assign({},o)),
     update:(t,id,p)=>{const r=tb(t).find(r=>r.id===id);if(r)Object.assign(r,p)},remove:(t,id)=>{T[t]=tb(t).filter(r=>r.id!==id)},
     insertMany:(t,a)=>a.forEach(o=>tb(t).push(Object.assign({},o)))},
   today:()=>today||'2026-11-19',nowTime:()=>'07:45',nowISO:()=>new Date().toISOString(),uid:p=>p+(++c).toString(36)+Math.random().toString(36).slice(2,6),
   hash:s=>crypto.createHash('sha256').update(s).digest('hex'),
   session:{get:t=>sess[t],put:(t,u)=>sess[t]=u,remove:t=>delete sess[t]}};
};
