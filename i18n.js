/* Obrador · idiomas: castellano (original), català (ca.js) e English (en.js).
   El juego se escribe en castellano. Si el idioma elegido es otro, su diccionario traduce frase a frase
   el texto que aparece en pantalla, también el que se crea después. Los trozos más largos se traducen primero. */
(function(){
var LANG='es';
try{LANG=localStorage.getItem('obrador-lang')||(/^ca\b/i.test(navigator.language||'')?'ca':'es')}catch(e){}
if(['es','ca','en'].indexOf(LANG)<0)LANG='es';
window.LANG=LANG;
window.LOCALE={es:'es-ES',ca:'ca-ES',en:'en-GB'}[LANG];
document.documentElement.lang=LANG;
window.obrLang=function(code,CA){
if(code!==LANG)return;
var keys=Object.keys(CA).sort(function(a,b){return b.length-a.length});
var W='A-Za-z0-9_À-ÿ';
var esc=function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')};
var RE=new RegExp(keys.map(function(k){var p=esc(k);if(new RegExp('^['+W+']').test(k))p='(?<!['+W+'])'+p;if(new RegExp('['+W+']$').test(k))p+='(?!['+W+'])';return p}).join('|'),'g');
var tr=window.trCA=window.tr=function(t){return t.replace(RE,function(m){return CA[m]})};
var ATTR=['aria-label','placeholder','title','alt','data-n'];
var skip=function(el){return !el||el.closest('script,style,[translate="no"],textarea')};
function node(n){
 if(n.nodeType===3){if(skip(n.parentElement))return;var v=n.nodeValue,w=tr(v);if(w!==v)n.nodeValue=w;return}
 if(n.nodeType!==1||skip(n))return;
 for(var i=0;i<ATTR.length;i++){var v=n.getAttribute(ATTR[i]);if(v){var w=tr(v);if(w!==v)n.setAttribute(ATTR[i],w)}}
 for(var c=n.firstChild;c;c=c.nextSibling)node(c);
}
function start(){
 document.title=tr(document.title);node(document.body);
 new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
  if(m.type==='characterData')node(m.target);
  else if(m.type==='attributes')node(m.target);
  else for(var j=0;j<m.addedNodes.length;j++)node(m.addedNodes[j]);
 }}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
};
})();
