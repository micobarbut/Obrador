const N=8,K=(r,c)=>r+','+c,P=k=>k.split(',').map(Number);
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const np=(t,s='')=>({id:nid++,t,s});
const pick=()=>L.types[rnd(L.types.length)];
const inB=(r,c)=>r>=0&&r<N&&c>=0&&c<N;
const cells=f=>{const o=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=G[r][c];if(p&&(!f||f(p)))o.push(K(r,c))}return o};
const rowK=r=>Array.from({length:N},(_,c)=>K(r,c));
const colK=c=>Array.from({length:N},(_,r)=>K(r,c));
const area=(r,c,d)=>{const o=[];for(let i=r-d;i<=r+d;i++)for(let j=c-d;j<=c+d;j++)if(inB(i,j))o.push(K(i,j));return o};
const isCombo=(a,b)=>a.t===6||b.t===6||(!!a.s&&!!b.s);
const iceLeft=()=>ice.flat().filter(v=>v>0).length;
const I=(name,v)=>Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>{const f={
 center4:r>=2&&r<=5&&c>=2&&c<=5, frame:r===0||r===7||c===0||c===7, cross:r===3||r===4||c===3||c===4,
 diamond:Math.abs(r-3.5)+Math.abs(c-3.5)<=3.5, checker:r>=2&&r<=5&&(r+c)%2===0, checker8:(r+c)%2===0,
 corners:(r<3||r>4)&&(c<3||c>4)&&!(r>1&&r<6)&&!(c>1&&c<6)||(r<2&&c<2)||(r<2&&c>5)||(r>5&&c<2)||(r>5&&c>5),
 xs:r===c||r+c===7, bottom3:r>=5, top3:r<=2, cols:c===1||c===3||c===4||c===6, rings:r===1||r===6||c===1||c===6,
 half:c<=3, full:true}[name];return f?String(v):'.'}).join(''));
const ALL=[0,1,2,3,4,5],E='........';
const CHAPTERS=['El obrador','La masa madre','El horno de leña','La pastelería','La gran hornada'];
const LEVELS=[
// Niveles calibrados con simulación (bot ajustado al rendimiento real del equipo).
// Curva en diente de sierra: sube dentro de cada capítulo, respiro en los niveles 5 y 8, jefe en el 10.
 // Capítulo 1 · El obrador
 {moves:20,types:[0,1,2,3,5],collect:{0:20},stars:[9600,12100,15700]},
 {moves:22,types:[0,1,2,4,5],collect:{1:23,5:23},stars:[11700,15700,18700]},
 {moves:22,types:ALL,target:4600,stars:[4600,7200,9900]},
 {moves:24,types:ALL,ice:['........','........','..1111..','..1111..','..1111..','..1111..','........','........'],stars:[6800,10100,11100]},
 {moves:22,types:ALL,collect:{3:14,4:9},stars:[6800,8200,10200]},
 {moves:24,types:ALL,ice:['........','........','..1111..','..1221..','..1221..','..1111..','........','........'],stars:[7900,10200,11500]},
 {moves:26,types:ALL,collect:{2:16},ice:['........','........','...11...','..1111..','..1111..','...11...','........','........'],stars:[7400,9200,14200]},
 {moves:22,types:ALL,ice:['........','........','..1111..','..1..1..','..1..1..','..1111..','........','........'],stars:[6300,8300,10600]},
 {moves:26,types:ALL,target:8300,stars:[8300,10600,12900]},
 {moves:30,types:ALL,collect:{5:21},ice:['........','...11...','..1111..','.111111.','.111111.','..1111..','...11...','........'],stars:[7900,12300,14300]},
 // Capítulo 2 · La masa madre
 {moves:20,types:[0,1,2,3,4],collect:{4:28},stars:[9200,15000,17900]},
 {moves:22,types:ALL,ice:['........','........','..1111..','..1..1..','..1..1..','..1111..','........','........'],stars:[6600,8900,10500]},
 {moves:22,types:ALL,collect:{0:13,3:13},stars:[7800,9400,11200]},
 {moves:24,types:ALL,target:6300,stars:[6300,7900,9500]},
 {moves:22,types:ALL,collect:{5:12},ice:['........','........','........','...11...','...11...','........','........','........'],stars:[5500,8100,9300]},
 {moves:24,types:ALL,ice:['........','........','..2222..','..2..2..','..2..2..','..2222..','........','........'],stars:[7600,9400,13500]},
 {moves:26,types:ALL,collect:{1:17,2:17,5:17},stars:[9700,11300,13600]},
 {moves:22,types:ALL,ice:['........','........','..1111..','..1111..','..1111..','..1111..','........','........'],stars:[8100,9600,10600]},
 {moves:26,types:ALL,target:8100,stars:[8100,10200,12200]},
 {moves:30,types:ALL,collect:{0:21},ice:['........','.1.1.1..','..1.1.1.','.1.1.1..','..1.1.1.','.1.1.1..','..1.1.1.','........'],stars:[9700,12200,14700]},
 // Capítulo 3 · El horno de leña
 {moves:22,types:ALL,collect:{3:14},stars:[6900,8400,9900]},
 {moves:24,types:ALL,ice:['........','........','...22...','..2222..','..2222..','...22...','........','........'],stars:[7500,9800,11800]},
 {moves:24,types:ALL,collect:{4:16,5:16},stars:[7500,9500,10400]},
 {moves:26,types:ALL,ice:['........','........','........','11111111','11111111','........','........','........'],stars:[6800,10300,13000]},
 {moves:24,types:ALL,target:7700,stars:[7700,9100,10500]},
 {moves:26,types:ALL,ice:['........','...11...','..1111..','.111111.','.111111.','..1111..','...11...','........'],stars:[7600,10900,12800]},
 {moves:28,types:ALL,collect:{0:22,2:22},stars:[9900,12600,14000]},
 {moves:24,types:ALL,collect:{1:14},ice:['........','........','..1111..','..1111..','..1111..','..1111..','........','........'],stars:[5300,9700,12300]},
 {moves:28,types:ALL,ice:['........','.111111.','.111111.','.111111.','.111111.','.111111.','.111111.','........'],stars:[9800,12100,15100]},
 {moves:32,types:ALL,collect:{5:19},ice:['........','........','11111111','11111111','11111111','11111111','........','........'],stars:[11200,13900,16900]},
 // Capítulo 4 · La pastelería
 {moves:22,types:[0,1,2,4,5],collect:{5:32},stars:[16300,18900,22400]},
 {moves:24,types:ALL,ice:['........','........','..2222..','..2..2..','..2..2..','..2222..','........','........'],stars:[7400,10600,12200]},
 {moves:24,types:ALL,collect:{0:17,1:17,3:17},stars:[8900,10500,12200]},
 {moves:26,types:ALL,target:11100,stars:[11100,12500,13900]},
 {moves:24,types:ALL,ice:['........','........','...22...','..2222..','..2222..','...22...','........','........'],stars:[8000,10200,11600]},
 {moves:26,types:ALL,collect:{2:16,4:16},ice:['........','...11...','..1111..','.111111.','.111111.','..1111..','...11...','........'],stars:[6900,10500,13400]},
 {moves:28,types:ALL,ice:['........','.111111.','.111111.','.111111.','.111111.','.111111.','.111111.','........'],stars:[10200,11400,14600]},
 {moves:24,types:ALL,target:8300,stars:[8300,9400,10400]},
 {moves:28,types:ALL,collect:{3:18},ice:['........','........','........','11111111','11111111','........','........','........'],stars:[9400,12200,14000]},
 {moves:32,types:ALL,ice:['........','........','........','22222222','22222222','........','........','........'],stars:[8500,10600,15200]},
 // Capítulo 5 · La gran hornada
 {moves:24,types:ALL,collect:{0:18},stars:[4800,9100,11000]},
 {moves:26,types:ALL,collect:{5:17},ice:['........','........','..2222..','..2222..','..2222..','..2222..','........','........'],stars:[9200,11200,15800]},
 {moves:26,types:ALL,collect:{1:20,2:20},stars:[10100,12200,15000]},
 {moves:28,types:ALL,ice:['...11...','...11...','...11...','...11...','...11...','...11...','...11...','...11...'],stars:[8000,11300,13000]},
 {moves:26,types:ALL,target:10900,stars:[10900,12200,13600]},
 {moves:28,types:ALL,collect:{4:23},ice:['........','...11...','..1111..','.111111.','.111111.','..1111..','...11...','........'],stars:[9100,11900,15100]},
 {moves:30,types:ALL,collect:{0:22,1:22,2:22,3:22},stars:[10100,13600,15300]},
 {moves:26,types:ALL,collect:{5:18},ice:['........','........','........','11111111','11111111','........','........','........'],stars:[7900,12800,14600]},
 {moves:30,types:ALL,target:13000,stars:[13000,14500,16200]},
 {moves:32,types:ALL,collect:{0:27},ice:['........','.111111.','.122221.','.122221.','.122221.','.122221.','.111111.','........'],stars:[12200,16500,18200]}
];
function findMatches(pref){
 const runs=[];
 for(let r=0;r<N;r++){let c=0;while(c<N){const p=G[r][c];if(!p||p.t===6){c++;continue}let e=c+1;while(e<N&&G[r][e]&&G[r][e].t===p.t)e++;if(e-c>=3)runs.push({d:'h',t:p.t,k:Array.from({length:e-c},(_,i)=>K(r,c+i))});c=e}}
 for(let c=0;c<N;c++){let r=0;while(r<N){const p=G[r][c];if(!p||p.t===6){r++;continue}let e=r+1;while(e<N&&G[e][c]&&G[e][c].t===p.t)e++;if(e-r>=3)runs.push({d:'v',t:p.t,k:Array.from({length:e-r},(_,i)=>K(r+i,c))});r=e}}
 if(!runs.length)return [];
 const par={},f=x=>par[x]===x?x:(par[x]=f(par[x]));
 runs.forEach(R=>R.k.forEach(k=>{if(!(k in par))par[k]=k}));
 runs.forEach(R=>R.k.forEach(k=>{par[f(k)]=f(R.k[0])}));
 const gm=new Map();
 runs.forEach(R=>{const g=f(R.k[0]);if(!gm.has(g))gm.set(g,[]);gm.get(g).push(R)});
 const out=[];
 for(const rs of gm.values()){
  const set=new Set();rs.forEach(R=>R.k.forEach(k=>set.add(k)));
  const t=rs[0].t,max=Math.max(...rs.map(R=>R.k.length));
  const hs=rs.filter(R=>R.d==='h'),vs=rs.filter(R=>R.d==='v');
  let s=null,at=null;
  if(max>=5){s='c';at=rs.find(R=>R.k.length>=5).k[2]}
  else if(hs.length&&vs.length){s='b';const hk=new Set(hs.flatMap(R=>R.k));at=vs.flatMap(R=>R.k).find(k=>hk.has(k))||[...set][0]}
  else if(max===4){const R=rs.find(R=>R.k.length===4);s=R.d;at=R.k[1]}
  if(s&&pref){const q=pref.find(k=>set.has(k));if(q)at=q}
  out.push({set,spawn:s?{k:at,p:s==='c'?{t:6,s:''}:{t,s}}:null})
 }
 return out;
}
function common(ex){const n={};for(const k of cells(p=>p.t<6)){if(ex.has(k))continue;const [r,c]=P(k);const t=G[r][c].t;n[t]=(n[t]||0)+1}let b=-1,bt=pick();for(const t in n)if(n[t]>b){b=n[t];bt=+t}return bt}
function collect(set,mult,spawns,fx){
 const all=new Set(set),q=[...set],done=new Set();
 while(q.length){
  const k=q.pop(),[r,c]=P(k),p=G[r][c];
  if(!p||p.dead||done.has(p.id))continue;done.add(p.id);
  let add=null;
  if(p.t===6){const col=common(all);add=cells(x=>x.t===col);fx.push({k:'c',r,c,ks:add})}
  else if(p.s==='h'){add=rowK(r);fx.push({k:'row',r})}
  else if(p.s==='v'){add=colK(c);fx.push({k:'col',c})}
  else if(p.s==='b'){add=area(r,c,1);fx.push({k:'b',r,c,d:1})}
  if(add)for(const a of add)if(!all.has(a)){all.add(a);q.push(a)}
 }
 const removed=[];
 for(const k of all){const [r,c]=P(k),p=G[r][c];if(ice[r][c]>0)ice[r][c]--;if(!p)continue;removed.push({p,r,c});
  if(p.t<6&&goals.collect[p.t]>0)goals.collect[p.t]--;score+=(p.s||p.t===6?100:40)*mult;G[r][c]=null}
 if(spawns)for(const [k,sp] of spawns){const [r,c]=P(k);G[r][c]=np(sp.t,sp.s)}
 return removed;
}
function gravity(){
 const start=new Map();
 for(let c=0;c<N;c++){let w=N-1;
  for(let r=N-1;r>=0;r--){const p=G[r][c];if(p){if(r!==w){G[w][c]=p;G[r][c]=null}w--}}
  const miss=w+1;for(let r=w;r>=0;r--){const p=np(pick());G[r][c]=p;start.set(p.id,r-miss)}}
 return start;
}
function findMove(){
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0]]){
  const r2=r+dr,c2=c+dc;if(!inB(r2,c2))continue;const a=G[r][c],b=G[r2][c2];if(!a||!b)continue;
  if(isCombo(a,b))return [r,c,r2,c2];
  G[r][c]=b;G[r2][c2]=a;const ok=findMatches().length>0;G[r][c]=a;G[r2][c2]=b;if(ok)return [r,c,r2,c2]}
 return null;
}