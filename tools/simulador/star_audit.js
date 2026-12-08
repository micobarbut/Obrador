const S=require('./sim.js');const G=require('./gamelv.js');const E=0.70;
const [,,d,N]=process.argv.map(Number);G.prog.round=d;const out=[];
for(let i=0;i<50;i++){const L=G.lv(i);const def={types:L.types,collect:L.collect||null,ice:L.ice||null,target:L.target||null,moves:L.moves};
 const mbud=Math.floor(E*L.moves);const sc=[];let w=0;
 for(let s=0;s<N;s++){const r=S.runReal(def,777+s*7919+i*104729+d*31,mbud);if(r.win){w++;sc.push(r.score)}}
 sc.sort((a,b)=>a-b);out.push({i,stars:L.stars,win:w/N,sc})}
process.stdout.write(JSON.stringify(out));
