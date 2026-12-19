(function(root){'use strict';
// Coordinates are a 2D Lewis layout. The optional spatial model is built separately from VSEPR.
const atom=(symbol,x,y,lp=0,charge=0)=>({symbol,x,y,lp,charge});
const A=atom;const data=[];function add(id,name,atoms,bonds,shape,angle,charge=0,note=''){data.push({id,name,atoms,bonds,shape,angle,charge,note});}
function central(id,name,center,outer,count,lp,shape,angle,charge=0,note='',orders){const pts=Array.from({length:count},(_,i)=>{let t=(i/count)*Math.PI*2-Math.PI/2;return A(outer,Math.cos(t)*115,Math.sin(t)*100,['F','Cl'].includes(outer)?3:outer==='O'?2:0);});add(id,name,[A(center,0,0,lp),...pts],pts.map((_,i)=>[0,i+1,orders?.[i]||1]),shape,angle,charge,note);}
central('H2O','Agua','O','H',2,2,'angular','104.5°');
add('CO2','Dióxido de carbono',[A('C',0,0),A('O',-120,0,2),A('O',120,0,2)],[[0,1,2],[0,2,2]],'lineal','180°');
central('NH3','Amoníaco','N','H',3,1,'piramidal','≈107°');central('CH4','Metano','C','H',4,0,'tetraedrica','109.5°');
for(const [id,name,sym,order,lp]of [['O2','Oxígeno','O',2,2],['N2','Nitrógeno','N',3,1],['H2','Hidrógeno','H',1,0],['F2','Flúor','F',1,3],['Cl2','Cloro','Cl',1,3]])add(id,name,[A(sym,-70,0,lp),A(sym,70,0,lp)],[[0,1,order]],'diatomica','Lineal');
for(const [id,name,sym]of [['HCl','Cloruro de hidrógeno','Cl'],['HF','Fluoruro de hidrógeno','F']])add(id,name,[A('H',-70,0),A(sym,70,0,3)],[[0,1,1]],'diatomica','Lineal');
central('H2S','Sulfuro de hidrógeno','S','H',2,2,'angular','≈92°');central('PH3','Fosfina','P','H',3,1,'piramidal','≈93.5°');
central('BF3','Trifluoruro de boro','B','F',3,0,'trigonal','120°',0,'Boro con sexteto: excepción al octeto.');
central('BeCl2','Cloruro de berilio (molécula gaseosa)','Be','Cl',2,0,'lineal','180°',0,'Modelo molecular gaseoso: el sólido tiene otra estructura. Berilio con octeto incompleto.');
central('PCl5','Pentacloruro de fósforo (molécula gaseosa)','P','Cl',5,0,'bipiramidal','90°, 120° y 180°',0,'Estructura molecular gaseosa; fósforo con octeto expandido.');
central('SF6','Hexafluoruro de azufre','S','F',6,0,'octaedrica','90° y 180°',0,'Azufre con octeto expandido.');
central('SO2','Dióxido de azufre','S','O',2,1,'angular','≈119°',0,'Representación con octeto expandido. También se describe mediante estructuras resonantes; no son moléculas alternando entre dibujos.',[2,2]);
central('SO3','Trióxido de azufre','S','O',3,0,'trigonal','120°',0,'Representación de Lewis con octeto expandido; los tres enlaces S–O son equivalentes por deslocalización.',[2,2,2]);
central('NH4+','Ion amonio','N','H',4,0,'tetraedrica','109.5°',1);data.at(-1).atoms[0].charge=1;
central('H3O+','Ion hidronio','O','H',3,1,'piramidal','≈113°',1);data.at(-1).atoms[0].charge=1;
for(const [id,name,sym,q]of [['NO3-','Ion nitrato','N',-1],['CO3--','Ion carbonato','C',-2]]){central(id,name,sym,'O',3,0,'trigonal','120°',q,'Una de tres estructuras resonantes equivalentes. La carga está deslocalizada.',[2,1,1]);const m=data.at(-1);m.atoms[0].charge=sym==='N'?1:0;m.atoms[2].lp=m.atoms[3].lp=3;m.atoms[2].charge=m.atoms[3].charge=-1;}
add('HCN','Cianuro de hidrógeno',[A('H',-120,0),A('C',0,0),A('N',120,0,1)],[[0,1,1],[1,2,3]],'lineal','180°');
add('C2H4','Eteno',[A('C',-60,0),A('C',60,0),A('H',-130,-90),A('H',-130,90),A('H',130,-90),A('H',130,90)],[[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]],'plana','≈120° alrededor de cada carbono');
const valence={H:1,Be:2,B:3,C:4,N:5,O:6,F:7,P:5,S:6,Cl:7};
function electrons(m){return{expected:m.atoms.reduce((s,a)=>s+valence[a.symbol],0)-m.charge,drawn:m.atoms.reduce((s,a)=>s+a.lp*2,0)+m.bonds.reduce((s,b)=>s+b[2]*2,0)};}
function positions(m){if(m.shape==='diatomica'||m.shape==='plana'||m.id==='HCN')return m.atoms.map(a=>[a.x/90,a.y/90,0]);let outer;
 switch(m.shape){case'lineal':outer=[[-1,0,0],[1,0,0]];break;case'angular':{const half=(m.id==='H2S'?92:m.id==='SO2'?119:104.5)/2*Math.PI/180;outer=[[-Math.sin(half),Math.cos(half),0],[Math.sin(half),Math.cos(half),0]];break;}
 case'trigonal':outer=Array.from({length:3},(_,i)=>[Math.cos(i*2*Math.PI/3),Math.sin(i*2*Math.PI/3),0]);break;
 case'tetraedrica':outer=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>p.map(v=>v/Math.sqrt(3)));break;
 case'piramidal':{const angle=(m.id==='PH3'?93.5:m.id==='H3O+'?113:107)*Math.PI/180,c=Math.sqrt((Math.cos(angle)+.5)/1.5),r=Math.sqrt(1-c*c);outer=Array.from({length:3},(_,i)=>[r*Math.cos(i*2*Math.PI/3),-c,r*Math.sin(i*2*Math.PI/3)]);break;}
 case'bipiramidal':outer=[[0,1,0],[0,-1,0],...[0,1,2].map(i=>[Math.cos(i*2*Math.PI/3),0,Math.sin(i*2*Math.PI/3)])];break;
 case'octaedrica':outer=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];break;
 default:outer=m.atoms.slice(1).map(a=>[a.x/100,a.y/100,0]);}
 return [[0,0,0],...outer.map(p=>p.map(v=>v*1.5))];}
root.PeriodicMolecules={data,electrons,positions};if(typeof module!=='undefined')module.exports=root.PeriodicMolecules;
})(typeof window!=='undefined'?window:globalThis);
