const S=require('./sim.js');const cfg=require('./levels_final.json');const E=0.70;
function scaled(c,d){const L={types:c.types,ice:c.ice||null,target:c.target||null,collect:null};
 L.moves=Math.max(12,Math.round(c.moves*(1-.02*d)));
 if(c.collect){L.collect={};for(const t in c.collect)L.collect[t]=Math.ceil(c.collect[t]*(1+.04*d))}
 if(c.target)L.target=Math.ceil(c.target*(1+.03*d)/100)*100;return L}
for(const i of [19,29,49,48]){const row=[];for(const d of [0,3,6]){const L=scaled(cfg[i],d);let w=0;const N=24;
 for(let s=0;s<N;s++){if(S.runReal(L,333+s*7919+i,Math.floor(E*L.moves)).win)w++}row.push(`vuelta${d+1}:${Math.round(100*w/N)}%`)}
 console.log('Nivel',i+1,row.join('  '))}
