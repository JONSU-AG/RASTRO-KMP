(function(root){'use strict';
const properties=[
 ['z','Número atómico','', 'Número de protones del núcleo; ordena la tabla.'],
 ['mass','Masa atómica','u','Masa media del elemento; los valores entre isótopos dependen de su abundancia.'],
 ['density','Densidad','g/cm³','Los gases se han convertido a g/cm³. Las condiciones de medida difieren entre elementos; no es una curva a una única temperatura.'],
 ['melt','Fusión','K','Temperatura de referencia; depende de la presión. Helio, carbono y arsénico requieren especial atención.'],
 ['boil','Ebullición','K','Temperatura de ebullición de referencia; cambia con la presión.'],
 ['molarHeat','Capacidad calorífica molar','J/(mol·K)','Energía por mol y por grado. Las condiciones del dato importan.'],
 ['affinity','Afinidad electrónica','kJ/mol','Convención del conjunto: energía liberada al añadir un electrón; un valor negativo indica un proceso desfavorable en esta convención.'],
 ['en','Electronegatividad de Pauling','','Tendencia general creciente hacia arriba y a la derecha, con excepciones. No todos los elementos tienen un valor definido.'],
 ['ion1','Primera ionización','kJ/mol','Energía para retirar el primer electrón del átomo gaseoso. Aumenta en general hacia arriba y a la derecha, con excepciones.'],
 ['ion2','Segunda ionización','kJ/mol','Se retira un electrón del catión +1 gaseoso; no del átomo neutro.'],
 ['ion3','Tercera ionización','kJ/mol','Se retira un electrón del catión +2 gaseoso. Los saltos grandes ayudan a identificar capas internas.'],
 ['radiusEmp','Radio empírico','pm','El radio depende de cómo se mida y del entorno químico. Generalmente aumenta hacia abajo y hacia la izquierda.'],
 ['radiusCalc','Radio calculado','pm','Radio procedente de cálculo; no equivale a una frontera rígida del átomo.'],
 ['radiusCov','Radio covalente','pm','Radio para enlace sencillo del conjunto consultado. No se mezcla con radio metálico.'],
 ['radiusVdw','Radio de van der Waals','pm','Describe contactos entre átomos no enlazados; no es el radio covalente.'],
 ['molarVolume','Volumen molar atómico','cm³/mol de átomos','Calculado como masa molar atómica/densidad de referencia. No es un volumen a una temperatura común.'],
 ['specificHeat','Capacidad calorífica específica','J/(g·K)','Calculada como capacidad calorífica molar/masa molar de la sustancia: se usa masa diatómica para H₂, N₂, O₂, F₂, Cl₂, Br₂ e I₂.']
].map(([id,name,unit,explanation])=>({id,name,unit,explanation}));
const categories={'alcalino':['Alcalinos','#f7b28e'],'alcalinoterreo':['Alcalinotérreos','#f3d578'],'transicion':['Metales de transición','#95c7ed'],'post-transicion':['Metales del bloque p','#a7d4bb'],'metaloide':['Metaloides','#c4b2e6'],'no-metal':['Otros no metales','#b9ddb3'],'halogeno':['Halógenos','#f6ba99'],'gas-noble':['Gases nobles','#b8a5ea'],'lantanido':['Lantánidos','#f4b4c8'],'actinido':['Actínidos','#e2b8e5']};
const orbitalOrder=[];for(let n=1;n<=8;n++)for(let l=0;l<Math.min(n,4);l++)orbitalOrder.push({n,l,label:n+'spdf'[l],capacity:2*(2*l+1)});orbitalOrder.sort((a,b)=>a.n+a.l-b.n-b.l||a.n-b.n);
function configuration(element,charge=0){const arr=orbitalOrder.map(o=>({...o,e:0}));for(const m of element.config.matchAll(/(\d)([spdf])(\d+)/g)){const o=arr.find(o=>o.label===m[1]+m[2]);if(o)o.e=Number(m[3]);}let k=Math.abs(charge);if(charge>0){for(const o of [...arr].sort((a,b)=>b.n-a.n||b.l-a.l)){const remove=Math.min(k,o.e);o.e-=remove;k-=remove;if(!k)break;}}else if(charge<0){for(const o of arr){const add=Math.min(k,o.capacity-o.e);o.e+=add;k-=add;if(!k)break;}}return arr.filter(o=>o.e);}
function hund(e,count){return Array.from({length:count},(_,i)=>(i<Math.min(e,count)?1:0)+(i<Math.max(0,e-count)?1:0));}
function quantum(o){const count=2*o.l+1,index=(o.e-1)%count;return{n:o.n,l:o.l,m:index-o.l,spin:o.e<=count?.5:-.5};}
function slater(z,config,label){const t=config.find(o=>o.label===label);if(!t)return null;let sigma=0;const terms=[];for(const o of config){let electrons=o.e-(o===t?1:0),factor=0;if(t.l<=1){if(o.n===t.n&&o.l<=1)factor=t.n===1?.30:.35;else if(o.n===t.n-1)factor=.85;else if(o.n<t.n-1)factor=1;}else{if(o===t)factor=.35;else if(o.n<t.n || (o.n===t.n&&o.l<t.l))factor=1;}if(electrons>0&&factor){sigma+=electrons*factor;terms.push({label:o.label,electrons,factor});}}return{sigma,zeff:z-sigma,terms};}
function stateAt(e,k){if(!Number.isFinite(k)||k<0)return'Sin dato';if(e.z===2&&k>=e.values.boil)return'Gas';if([6,33].includes(e.z)&&k<=298.15)return'Sólido';if([2,6,33].includes(e.z))return'Transición dependiente de presión';const m=e.values.melt,b=e.values.boil;if(m==null||b==null||b<m)return'Sin dato';return k<m?'Sólido':k<b?'Líquido':'Gas';}
function kelvin(value,unit){return unit==='C'?value+273.15:unit==='F'?(value-32)*5/9+273.15:value;}
function temperature(k,unit){return unit==='C'?k-273.15:unit==='F'?(k-273.15)*9/5+32:k;}
function stats(elements,key){const a=elements.map(e=>({e,v:e.values[key]})).filter(x=>Number.isFinite(x.v));return a.length?{count:a.length,min:a.reduce((a,b)=>a.v<b.v?a:b),max:a.reduce((a,b)=>a.v>b.v?a:b),mean:a.reduce((s,x)=>s+x.v,0)/a.length}:null;}
function hydrogenLines(lower,min=90,max=2500){const out=[];for(let n=lower+1;n<=35;n++){const nm=1e9/(10967758.34*(1/(lower*lower)-1/(n*n)));if(nm>=min&&nm<=max)out.push({nm,n,lower});}return out;}
function vanDerWaals(t,v){if(t<=0||v<=.0427)return null;return{ideal:.082057*t/v,real:.082057*t/(v-.0427)-3.59/(v*v)};}
function molecularOrbitals(z){const valence=z<=2?z*2:(z-2)*2,levels=z<=2?[['σ1s',1,1],['σ*1s',1,-1]]:[['σ2s',1,1],['σ*2s',1,-1],...(z<=7?[['π2p',2,1],['σ2p',1,1]]:[['σ2p',1,1],['π2p',2,1]]),['π*2p',2,-1],['σ*2p',1,-1]];let left=valence,bond=0,unpaired=0;return{levels:levels.map(([name,deg,sign])=>{const e=Math.min(left,deg*2);left-=e;const boxes=hund(e,deg);bond+=e*sign/2;unpaired+=boxes.filter(x=>x===1).length;return{name,deg,e,boxes};}),get bondOrder(){return bond;},get unpaired(){return unpaired;}};}
const api={properties,categories,orbitalOrder,configuration,hund,quantum,slater,stateAt,kelvin,temperature,stats,hydrogenLines,vanDerWaals,molecularOrbitals};root.PeriodicChem=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
