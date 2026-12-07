import json, math
E=0.70  # una persona rinde como el bot con el 70 % de los movimientos (comparado con las marcas reales del reto)
lv=json.load(open('levels.json'))
L_runs={}
for f in ['m_a.json','m_b.json']: L_runs.update({int(k):v for k,v in json.load(open(f)).items()})
pool={}
for f in ['p_a.json','p_b.json']: pool.update(json.load(open(f)))
# Curva de diseño (% de partidas que gana un jugador medio), diente de sierra por capítulo
P=[0,.03,.06,.10,.04,.12,.15,.08,.18,.25]
O=[0,.06,.12,.18,.24]
def W(i):
    w=0.95-O[i//10]-P[i%10]
    return max(w,0.96) if i<3 else w
MB=[20,22,22,24,22,24,26,22,26,30]; MC=[0,0,2,2,4]
def M(i): return min(32,MB[i%10]+MC[i//10])
def q(v,p): v=sorted(v); return v[min(len(v)-1,max(0,int(p*len(v))))]
def clear(run): return next((m for m,v in enumerate(run['ice']) if v==0),999)
def need_collect_lvl(run,col,f):
    for m in range(1,len(run['sc'])):
        if all(run['col'][m].get(t,0)>=math.ceil(c*f) for t,c in col.items()): return m
    return 999
def need_joint(run,col):
    cm=next((m for m in range(1,len(run['sc'])) if all(run['col'][m][int(t)]>=c for t,c in col.items())),999)
    return max(cm,clear(run))
def wr(vals,mb): return sum(1 for v in vals if v<=mb)/len(vals)
out=[];rep=[];recent=[]
for i,L in enumerate(lv):
    w=W(i);m=M(i);mb=math.floor(E*m);cfg={'moves':m,'types':L['types']}
    kind='score' if L['target'] else ('mix' if L['collect'] and L['ice'] else ('collect' if L['collect'] else 'ice'))
    if kind=='score':
        cfg['target']=max(1000,int(q([r['sc'][mb] for r in L_runs[i]],1-w)//100*100)); got=sum(1 for r in L_runs[i] if r['sc'][mb]>=cfg['target'])/len(L_runs[i])
    elif kind=='collect':
        col=L['collect'];best=0.3
        for k in range(400,29,-5):
            if wr([need_collect_lvl(r,col,k/100) for r in L_runs[i]],mb)>=w: best=k/100;break
        cfg['collect']={t:max(6,math.ceil(c*best)) for t,c in col.items()}
        got=wr([need_collect_lvl(r,cfg['collect'],1) for r in L_runs[i]],mb)
    else:
        target_ice=w if kind=='ice' else min(0.99,w+0.12)
        cands=[]
        for n,p in pool.items():
            r_=wr([clear(r) for r in p['runs']],mb)
            if r_>=target_ice: cands.append((r_+(0.08 if n in recent[-4:] else 0),n))
        cands.sort()
        pn=cands[0][1] if cands else 'c2_1'
        recent.append(pn);cfg['ice']=pool[pn]['ice']
        if kind=='mix':
            col=L['collect'];best=None
            for k in range(60,2,-1):
                c2={t:k for t in col}
                if wr([need_joint(r,c2) for r in pool[pn]['runs']],mb)>=w: best=k;break
            cfg['collect']={t:max(6,best or 6) for t in col}
            got=wr([need_joint(r,cfg['collect']) for r in pool[pn]['runs']],mb)
        else:
            got=wr([clear(r) for r in pool[pn]['runs']],mb)
        cfg['pattern']=pn
    out.append(cfg)
    rep.append(f"N{i+1:2d} {kind:7s} W={w:.2f} bot={got:.2f} movs {L['moves']}->{m}  "+(f"meta {L['target']}->{cfg['target']}" if kind=='score' else '')+(f"pedido {L['collect']}->{cfg.get('collect')}" if cfg.get('collect') else '')+(f" hielo={cfg.get('pattern')}" if cfg.get('pattern') else ''))
json.dump(out,open('levels_cal.json','w'))
print('\n'.join(rep))
