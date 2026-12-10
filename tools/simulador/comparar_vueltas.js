const S=require('./sim.js');const [,,which,d,N]=process.argv;const G=require('./gamelv_'+which+'.js');const E=0.70;const out=[];
for(let i=0;i<50;i++){const L=G.lv(i,+d);const def={types:L.types,collect:L.collect||null,ice:L.ice||null,target:L.target||null,moves:L.moves};
 const mbud=Math.floor(E*L.moves);let w=0,s3=0;
 for(let s=0;s<+N;s++){const r=S.runReal(def,9100+s*6007+i*104729+(+d)*31,mbud);if(r.win){w++;if(r.score>=L.stars[2])s3++}}
 out.push([i,w/+N,w?s3/w:null,L.ice?L.ice.join('|'):'',JSON.stringify(L.collect||L.target)])}
process.stdout.write(JSON.stringify(out));
