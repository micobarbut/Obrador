const S=require('./sim.js');const cfg=require('./levels_cal.json');const E=0.70;
const [,,a,b,N]=process.argv.map(Number);const out={};
for(let i=a;i<b;i++){const c=cfg[i];const def={types:c.types,collect:c.collect||null,ice:c.ice||null,target:c.target||null,moves:c.moves};
 const mb=Math.floor(E*c.moves);const res=[];for(let s=0;s<N;s++){const r=S.runReal(def,90000+s*7919+i*104729,mb);res.push(r)}
 out[i]=res}
process.stdout.write(JSON.stringify(out));
