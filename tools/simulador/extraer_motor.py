# Extrae la lógica pura del juego (sin interfaz) de index.html a engine_src.js para el simulador.
import re, pathlib
here=pathlib.Path(__file__).parent
s=(here/'../../index.html').read_text()
js=re.findall(r'<script>(.*?)</script>',s,re.S)[-1]
def fn(name):
    i=js.find('function '+name+'(');j=js.find('{',i);d=0
    for k in range(j,len(js)):
        d+= js[k]=='{'; d-= js[k]=='}'
        if d==0: return js[i:k+1]
def line(p):
    i=js.find(p);return js[i:js.find('\n',i)]
parts=[line(p) for p in ["const N=8,K=","const mb=","const hash=","const np=","const pick=","const inB=","const cells=","const rowK=","const colK=","const area=","const isCombo=","const iceLeft="]]
i=js.find('const I=(name,v)=>');parts.append(js[i:js.find('\n];',i)+3])
parts+= [fn(n) for n in ['findMatches','common','collect','gravity','findMove']]
(here/'engine_src.js').write_text('\n'.join(parts))
print('engine_src.js generado')
