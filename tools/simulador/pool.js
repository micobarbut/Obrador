const fs=require('fs');
let src=fs.readFileSync(__dirname+'/sim.js','utf8');
src=src.replace("module.exports={","let tally=[0,0,0,0,0,0];{const _c=collect;collect=function(...a){const rem=_c(...a);for(const x of rem){const p=x.p||x;if(p.t<6)tally[p.t]++}return rem}}\nfunction tracePool(def,seed,cap){newGame(def,seed);tally=[0,0,0,0,0,0];const col=[tally.slice()],iceL=[iceLeft()],sc=[0];\n for(let m=1;m<=cap;m++){const t0=tally.slice();const mv=botMove();tally=t0;if(!mv){shuffleIfStuck();m--;continue}play(...mv);shuffleIfStuck();col.push(tally.slice());iceL.push(iceLeft());sc.push(score);if(iceLeft()===0&&m>=36)break}\n return{col,ice:iceL,sc}}\nmodule.exports={tracePool,");
fs.writeFileSync(__dirname+'/sim_pool.js',src);
const S=require('./sim_pool.js');
const N8=[...Array(8).keys()];
const mk=(f)=>N8.map(r=>N8.map(c=>{const v=f(r,c);return v?String(v):'.'}).join(''));
const P={
 c2_1:mk((r,c)=>r>=3&&r<=4&&c>=3&&c<=4?1:0),
 c4_1:mk((r,c)=>r>=2&&r<=5&&c>=2&&c<=5?1:0),
 c4_2:mk((r,c)=>r>=2&&r<=5&&c>=2&&c<=5?2:0),
 c4in2_1:mk((r,c)=>r>=2&&r<=5&&c>=2&&c<=5?(r>=3&&r<=4&&c>=3&&c<=4?2:1):0),
 c6_1:mk((r,c)=>r>=1&&r<=6&&c>=1&&c<=6?1:0),
 plus_1:mk((r,c)=>((r===3||r===4)&&c>=1&&c<=6)||((c===3||c===4)&&r>=1&&r<=6)?1:0),
 plus_2:mk((r,c)=>((r===3||r===4)&&c>=1&&c<=6)||((c===3||c===4)&&r>=1&&r<=6)?2:0),
 dia_s_1:mk((r,c)=>Math.abs(r-3.5)+Math.abs(c-3.5)<=2.5?1:0),
 dia_s_2:mk((r,c)=>Math.abs(r-3.5)+Math.abs(c-3.5)<=2.5?2:0),
 dia_1:mk((r,c)=>Math.abs(r-3.5)+Math.abs(c-3.5)<=3.5?1:0),
 chk_1:mk((r,c)=>r>=1&&r<=6&&c>=1&&c<=6&&(r+c)%2===0?1:0),
 chk_2:mk((r,c)=>r>=1&&r<=6&&c>=1&&c<=6&&(r+c)%2===0?2:0),
 rows_1:mk((r,c)=>r>=3&&r<=4?1:0),
 rows_2:mk((r,c)=>r>=3&&r<=4?2:0),
 rows4_1:mk((r,c)=>r>=2&&r<=5?1:0),
 cols_1:mk((r,c)=>c>=3&&c<=4?1:0),
 cols4_1:mk((r,c)=>c>=2&&c<=5?1:0),
 ring_1:mk((r,c)=>r>=2&&r<=5&&c>=2&&c<=5&&(r===2||r===5||c===2||c===5)?1:0),
 ring_2:mk((r,c)=>r>=2&&r<=5&&c>=2&&c<=5&&(r===2||r===5||c===2||c===5)?2:0),
 ring6_1:mk((r,c)=>r>=1&&r<=6&&c>=1&&c<=6&&(r===1||r===6||c===1||c===6)?1:0),
 x_1:mk((r,c)=>r===c||r+c===7?1:0),
 x_2:mk((r,c)=>r===c||r+c===7?2:0),
 xin_2:mk((r,c)=>(r===c||r+c===7)&&r>=1&&r<=6?2:0),
 top3_1:mk((r,c)=>r<=2?1:0),
 bot3_1:mk((r,c)=>r>=5?1:0),
 half_1:mk((r,c)=>c<=3?1:0),
 full_1:mk(()=>1),
 c6in4_2:mk((r,c)=>r>=1&&r<=6&&c>=1&&c<=6?(r>=2&&r<=5&&c>=2&&c<=5?2:1):0),
 fullc4_2:mk((r,c)=>r>=2&&r<=5&&c>=2&&c<=5?2:1),
 full6_2:mk((r,c)=>r>=1&&r<=6&&c>=1&&c<=6?2:1),
};
const [,,a,b,N]=process.argv;const names=Object.keys(P).slice(+a,+b);const out={};
for(const n of names){out[n]={ice:P[n],runs:[]};for(let s=0;s<+N;s++)out[n].runs.push(S.tracePool({types:[0,1,2,3,4,5],ice:P[n]},5000+s*7919+n.length*31,50))}
process.stdout.write(JSON.stringify(out));
