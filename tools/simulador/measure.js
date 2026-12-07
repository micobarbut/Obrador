// Mide un nivel: N partidas largas registrando, tras cada movimiento, productos recogidos, hielo restante y puntos
const S=require('./sim.js');
const [,, from, to, N]=process.argv.map(Number);
const out={};
for(let i=from;i<to;i++){
 const base=S.LEVELS[i],runs=[];
 for(let s=0;s<N;s++){
  const def={...base,collect:base.collect?Object.fromEntries(Object.keys(base.collect).map(t=>[t,999])):{}};
  runs.push(S.trace(def,1000+s*7919+i*104729,60));
 }
 out[i]=runs;
}
process.stdout.write(JSON.stringify(out));
