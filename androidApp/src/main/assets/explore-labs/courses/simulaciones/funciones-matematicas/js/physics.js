/* Elementary real functions. Logarithms use base 10, matching the authored interface. */
(function(root){'use strict';
const EPS=1e-9,TAU=2*Math.PI;
const values=p=>({a:Number(p.a)||0,b:Number(p.b)||0,c:Number(p.c)||0,d:Number(p.d)||0});
function evaluate(type,p,x){const {a,b,c,d}=values(p);switch(type){
case 'linear':return a*x+b;
case 'quadratic':return a*x*x+b*x+c;
case 'exponential':return b>0?a*Math.pow(b,x)+c:NaN;
case 'logarithmic':return x>d?a*Math.log10(x-d)+c:NaN;
case 'sine':return a*Math.sin(b*(x-d))+c;
case 'cosine':return a*Math.cos(b*(x-d))+c;
default:return NaN;}}
function constant(type,p){const {a,b,c}=values(p);switch(type){
case 'linear':return Math.abs(a)<EPS?b:null;
case 'quadratic':return Math.abs(a)<EPS&&Math.abs(b)<EPS?c:null;
case 'exponential':return b>0&&(Math.abs(a)<EPS||b===1)?(b===1?a+c:c):null;
case 'logarithmic':return Math.abs(a)<EPS?c:null;
case 'sine':return Math.abs(a)<EPS||Math.abs(b)<EPS?c:null;
case 'cosine':return Math.abs(a)<EPS||Math.abs(b)<EPS?a+c:null;
default:return null;}}
function findRoots(type,p){const {a,b,c,d}=values(p);if(constant(type,p)!==null)return [];
switch(type){
case 'linear':return [-b/a];
case 'quadratic':{if(Math.abs(a)<EPS)return [-c/b];const delta=b*b-4*a*c;if(delta<-EPS)return [];if(Math.abs(delta)<EPS)return [-b/(2*a)];const q=-.5*(b+(b>=0?1:-1)*Math.sqrt(delta));return [q/a,c/q].sort((x,y)=>x-y);}
case 'exponential':{const ratio=-c/a;return b>0&&b!==1&&ratio>0?[Math.log(ratio)/Math.log(b)]:[];}
case 'logarithmic':{const x=d+Math.pow(10,-c/a);return Number.isFinite(x)&&x>d?[x]:[];}
case 'sine':case 'cosine':{
 const ratio=-c/a;if(Math.abs(ratio)>1+EPS)return [];const q=Math.max(-1,Math.min(1,ratio));
 const angles=type==='sine'?[Math.asin(q),Math.PI-Math.asin(q)]:[Math.acos(q),-Math.acos(q)];
 const roots=[];for(const angle of angles){
  const low=Math.min(b*(-10-d),b*(10-d)),high=Math.max(b*(-10-d),b*(10-d));
  for(let k=Math.ceil((low-angle)/TAU-EPS);k<=Math.floor((high-angle)/TAU+EPS);k++){
   const x=d+(angle+TAU*k)/b;if(x>=-10-EPS&&x<=10+EPS)roots.push(x);
  }
 }
 return roots.sort((x,y)=>x-y).filter((x,i,list)=>!i||Math.abs(x-list[i-1])>1e-7);
}
default:return [];}}
function findVertex(type,p){const {a,b,c,d}=values(p),fixed=constant(type,p);
if(fixed!==null)return {x:type==='logarithmic'?d+1:0,y:fixed,label:'Constante'};
switch(type){
case 'quadratic':if(Math.abs(a)<EPS)return {x:0,y:c,label:'Intersección y'};const x=-b/(2*a);return {x,y:evaluate(type,p,x),label:a>0?'Mínimo':'Máximo'};
case 'logarithmic':return {x:d+1,y:c,label:'Punto de referencia'};
case 'sine':return {x:d+Math.PI/(2*b),y:a+c,label:a>0?'Máximo':'Mínimo'};
case 'cosine':return {x:d,y:a+c,label:a>0?'Máximo':'Mínimo'};
default:return {x:0,y:evaluate(type,p,0),label:'Intersección y'};}}
function getDomain(type,p){const {b,d}=values(p);if(type==='logarithmic')return `x > ${d}`;if(type==='exponential'&&b<=0)return 'Base no válida: b debe ser positiva';return 'ℝ (todos los reales)';}
function getRange(type,p){const {a,b,c}=values(p),fixed=constant(type,p);if(fixed!==null)return `[${fixed}, ${fixed}]`;
switch(type){case 'quadratic':if(Math.abs(a)<EPS)return 'ℝ (todos los reales)';const y=c-b*b/(4*a);return a>0?`[${y.toFixed(2)}, ∞)`:`(-∞, ${y.toFixed(2)}]`;
case 'exponential':if(b<=0)return 'No definida sobre ℝ';return a>0?`(${c}, ∞)`:`(-∞, ${c})`;
case 'sine':case 'cosine':return `[${c-Math.abs(a)}, ${c+Math.abs(a)}]`;
default:return 'ℝ (todos los reales)';}}
function getAsymptote(type,p){const {b,c,d}=values(p);if(constant(type,p)!==null)return '—';if(type==='exponential')return b>0?`y = ${c}`:'—';if(type==='logarithmic')return `x = ${d}`;return '—';}
function getPeriod(type,p){const {b}=values(p);return (type==='sine'||type==='cosine')&&constant(type,p)===null?(TAU/Math.abs(b)).toFixed(2):'—';}
function rootStatus(type,p){const fixed=constant(type,p);return fixed===0?'Todo el dominio':null;}
const api={evaluate,findRoots,findVertex,getDomain,getRange,getAsymptote,getPeriod,rootStatus,PI:Math.PI};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MathFunctions=api;
})(typeof window!=='undefined'?window:globalThis);
