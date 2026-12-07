// Simulador sin interfaz del motor de Obrador + jugador automático "codicioso"
let G,ice,goals,score,L,R,nid=1;
const rnd=n=>R()*n|0;
eval(require('fs').readFileSync(__dirname+'/engine_src.js','utf8').replace(/^const /gm,'var '));

function step(set,spawns,mult,fx=[]){collect(set,mult,spawns,fx);gravity()}
function cascade(pref){let m=1;for(let i=0;i<40;i++){const gs=findMatches(pref);if(!gs.length)break;const set=new Set(),sp=new Map();for(const g of gs){g.set.forEach(k=>set.add(k));if(g.spawn)sp.set(g.spawn.k,g.spawn.p)}step(set,sp,m);m++;pref=null}}
function doCombo(a,ra,ca,b,rb,cb){
 const set=new Set([K(ra,ca),K(rb,cb)]),fx=[];
 if(a.t===6&&b.t===6){cells().forEach(k=>set.add(k));a.dead=b.dead=true}
 else if(a.t===6||b.t===6){const rw=a.t===6?a:b,o=a.t===6?b:a;rw.dead=true;const ks=cells(p=>p.t===o.t);
  if(o.s){for(const k of ks){const [r,c]=P(k),p=G[r][c];if(!p.s)p.s=o.s==='b'?'b':(rnd(2)?'h':'v')}}ks.forEach(k=>set.add(k))}
 else{a.dead=b.dead=true;const r=rb,c=cb;
  if(a.s==='b'&&b.s==='b')area(r,c,2).forEach(k=>set.add(k));
  else if(a.s==='b'||b.s==='b'){for(let d=-1;d<=1;d++){if(inB(r+d,0))rowK(r+d).forEach(k=>set.add(k));if(inB(0,c+d))colK(c+d).forEach(k=>set.add(k))}}
  else{rowK(r).forEach(k=>set.add(k));colK(c).forEach(k=>set.add(k))}}
 step(set,null,2,fx);
}
function play(r1,c1,r2,c2){ // devuelve false si no es válida
 const a=G[r1][c1],b=G[r2][c2];G[r1][c1]=b;G[r2][c2]=a;
 if(isCombo(a,b)){doCombo(a,r2,c2,b,r1,c1);cascade();return true}
 if(!findMatches().length){G[r1][c1]=a;G[r2][c2]=b;return false}
 cascade([K(r1,c1),K(r2,c2)]);return true;
}
function shuffleIfStuck(){if(findMove())return;const ks=cells(),ps=ks.map(k=>{const [r,c]=P(k);return G[r][c]});
 for(let n=0;n<200;n++){for(let i=ps.length-1;i>0;i--){const j=rnd(i+1);[ps[i],ps[j]]=[ps[j],ps[i]]}ks.forEach((k,i)=>{const [r,c]=P(k);G[r][c]=ps[i]});if(!findMatches().length&&findMove())break}cascade()}
const goalsDone=()=>Object.values(goals.collect).every(n=>n<=0)&&iceLeft()===0;
function bonus(moves){
 while(moves>0){const ks=cells(p=>p.t<6&&!p.s);if(!ks.length)break;const [r,c]=P(ks[rnd(ks.length)]);G[r][c].s=rnd(2)?'h':'v';moves--}
 for(let i=0;i<12;i++){const ks=cells(p=>p.s||p.t===6);if(!ks.length)break;step(new Set(ks),null,2);cascade()}
}
function snapshot(){return{G:G.map(r=>r.map(p=>({...p}))),ice:ice.map(r=>r.slice()),gc:{...goals.collect},score,nid}}
function restore(s){G=s.G;ice=s.ice;goals.collect=s.gc;score=s.score;nid=s.nid}
function value(before){
 let v=0;
 for(const t in goals.collect){const d=before.gc[t]-goals.collect[t];v+=Math.min(Math.max(before.gc[t],0),d)*100}
 const ib=before.ice.flat().reduce((a,b)=>a+b,0),ia=ice.flat().reduce((a,b)=>a+b,0);v+=(ib-ia)*90;
 let sp=0;for(const r of G)for(const p of r)if(p&&(p.s||p.t===6))sp++;v+=sp*30;
 v+=(score-before.score)*(L.target?1:0.02);
 return v;
}
function botMove(){
 const base=snapshot(),realR=R;let best=null,bv=-1e9;
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0]]){
  const r2=r+dr,c2=c+dc;if(!inB(r2,c2))continue;
  restore(snapshot.call(null)&&{G:base.G.map(x=>x.map(p=>({...p}))),ice:base.ice.map(x=>x.slice()),gc:{...base.gc},score:base.score,nid:base.nid});
  R=mb(12345+r*8+c);
  if(!play(r,c,r2,c2))continue;
  const v=value(base)+realR()*5;if(v>bv){bv=v;best=[r,c,r2,c2]}
 }
 R=realR;restore({G:base.G,ice:base.ice,gc:base.gc,score:base.score,nid:base.nid});
 return best;
}
function newGame(def,seed){
 L=def;R=mb(seed);nid=1;score=0;goals={collect:{...(def.collect||{})}};
 ice=Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>def.ice?(+def.ice[r][c]||0):0));
 do{G=Array.from({length:N},()=>Array(N).fill(null));
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){let t;do t=pick();while((c>=2&&G[r][c-1].t===t&&G[r][c-2].t===t)||(r>=2&&G[r-1][c].t===t&&G[r-2][c].t===t));G[r][c]=np(t)}
 }while(!findMove());
}
// Partida sin límite: movimientos necesarios para cumplir objetivos y puntos tras cada movimiento
function runUnlimited(def,seed,cap=70){
 newGame(def,seed);const sc=[0];let need=Infinity;
 for(let m=1;m<=cap;m++){const mv=botMove();if(!mv){shuffleIfStuck();m--;continue}play(...mv);shuffleIfStuck();sc.push(score);
  if(need===Infinity&&!def.target&&goalsDone()){need=m;break}}
 return{need,sc};
}
// Partida real con m movimientos: ¿gana? puntuación final (con bonus)
function runReal(def,seed,m){
 newGame(def,seed);
 for(let k=1;k<=m;k++){const mv=botMove();if(!mv){shuffleIfStuck();k--;continue}play(...mv);shuffleIfStuck();
  if(!def.target&&goalsDone()){bonus(m-k);return{win:true,score}}}
 if(def.target)return{win:score>=def.target,score};
 return{win:false,score};
}
function trace(def,seed,cap){
 newGame(def,seed);const col=[{}],iceL=[iceLeft()],sc=[0];const keys=Object.keys(def.collect||{});
 for(let m=1;m<=cap;m++){const mv=botMove();if(!mv){shuffleIfStuck();m--;continue}play(...mv);shuffleIfStuck();
  col.push(Object.fromEntries(keys.map(t=>[t,999-goals.collect[t]])));iceL.push(iceLeft());sc.push(score)}
 return{col,ice:iceL,sc};
}
module.exports={LEVELS,runUnlimited,runReal,trace};
