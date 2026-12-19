/* Discrete teaching states, not a hemodynamic pressure/volume simulation. */
(function(root){
const phases=[
 {title:'Llenado ventricular',text:'Los ventrículos están relajados. La sangre pasa de las aurículas a los ventrículos por la tricúspide y la mitral abiertas.',av:true,sl:false,flow:['rightFill','leftFill','venousReturn','pulmonaryReturn'],duration:4500},
 {title:'Contracción auricular',text:'Ambas aurículas se contraen y completan el llenado de los ventrículos. La tricúspide y la mitral siguen abiertas.',av:true,sl:false,flow:['rightFill','leftFill'],duration:3000},
 {title:'Contracción isovolumétrica',text:'Los ventrículos empiezan a contraerse. Se cierran la tricúspide y la mitral; las válvulas de salida aún están cerradas. Sube la presión sin expulsar sangre.',av:false,sl:false,flow:['venousReturn','pulmonaryReturn'],duration:3500},
 {title:'Eyección ventricular',text:'La presión ventricular abre las válvulas pulmonar y aórtica. El ventrículo derecho envía sangre a los pulmones y el izquierdo al cuerpo, al mismo tiempo.',av:false,sl:true,flow:['pulmonary','aorta','venousReturn','pulmonaryReturn'],duration:4500},
 {title:'Relajación isovolumétrica',text:'Los ventrículos se relajan. Se cierran las válvulas pulmonar y aórtica; todas quedan cerradas por un momento. Cuando cae lo suficiente la presión ventricular, comienza otro llenado.',av:false,sl:false,flow:['venousReturn','pulmonaryReturn'],duration:3500}
];
const parts={
 ra:['Aurícula derecha','Recibe la sangre que regresa del cuerpo por las venas cavas. La envía al ventrículo derecho a través de la tricúspide.'],
 rv:['Ventrículo derecho','Impulsa sangre hacia los pulmones por la válvula pulmonar y las arterias pulmonares.'],
 la:['Aurícula izquierda','Recibe sangre oxigenada de los pulmones por las venas pulmonares. La pasa al ventrículo izquierdo a través de la mitral.'],
 lv:['Ventrículo izquierdo','Impulsa sangre hacia el cuerpo por la válvula aórtica y la aorta. Su pared muscular es más gruesa que la del ventrículo derecho.'],
 tricuspid:['Válvula tricúspide','Entre aurícula y ventrículo derechos. Se abre durante el llenado y se cierra al comenzar la contracción ventricular, evitando el retroceso hacia la aurícula.'],
 mitral:['Válvula mitral','Entre aurícula y ventrículo izquierdos. Permite el llenado y evita que la sangre retroceda hacia la aurícula durante la contracción ventricular.'],
 pulmonic:['Válvula pulmonar','En la salida del ventrículo derecho. Se abre para la eyección hacia el tronco pulmonar y se cierra para impedir el retorno al ventrículo.'],
 aortic:['Válvula aórtica','En la salida del ventrículo izquierdo. Se abre durante la eyección y evita que la sangre de la aorta vuelva al ventrículo.'],
 lungs:['Pulmones','En los capilares pulmonares, la sangre libera dióxido de carbono y capta oxígeno. Regresa por las venas pulmonares. Una arteria sale del corazón; una vena vuelve a él.'],
 body:['Tejidos del cuerpo','La sangre entrega oxígeno a los tejidos y recoge dióxido de carbono. Regresa al corazón por las venas. La sangre con menos oxígeno también es roja, no azul.']
};
const data={phases,parts};if(typeof module!=='undefined')module.exports=data;else root.HeartCycle=data;
})(globalThis);
