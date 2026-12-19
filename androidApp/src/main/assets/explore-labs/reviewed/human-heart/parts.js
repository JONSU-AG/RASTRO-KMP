/* Groups follow the FJID -> FMA mapping retained in vendor/heart-parts-source.json.
 * Ventricular meshes represent cavity volumes, not myocardium. */
window.HEART_PARTS=[
 {id:'ra',name:'Aurícula derecha',meshes:['FJ2424','FJ2439'],color:0x3199d3,text:'Recibe la sangre que vuelve del cuerpo. Aquí se resaltan su pared y el espacio de su cavidad. La tricúspide comunica esta aurícula con el ventrículo derecho.'},
 {id:'la',name:'Aurícula izquierda',meshes:['FJ2438'],color:0xed7a8b,text:'Su pared rodea la cavidad que recibe la sangre de las venas pulmonares. La mitral permite el paso hacia el ventrículo izquierdo.'},
 {id:'rv',name:'Cavidad del ventrículo derecho',meshes:['FJ2423'],color:0x258fbc,text:'El volumen resaltado representa el espacio que ocupa la sangre, no la pared muscular. Desde aquí se impulsa sangre hacia los pulmones a través de la válvula pulmonar.'},
 {id:'lv',name:'Cavidad del ventrículo izquierdo',meshes:['FJ2422'],color:0xd84c62,text:'El volumen resaltado es la cavidad, no el músculo. La sangre sale de este espacio hacia la aorta cuando se abre la válvula aórtica.'},
 {id:'tricuspid',name:'Válvula tricúspide',meshes:['FJ2421','FJ2433','FJ2436'],color:0xc08b22,text:'Sus tres valvas separan la aurícula derecha del ventrículo derecho. Evitan el retorno de sangre a la aurícula durante la contracción ventricular.'},
 {id:'mitral',name:'Válvula mitral',meshes:['FJ2420','FJ2432'],color:0x8e5dce,text:'Tiene dos valvas y está entre la aurícula izquierda y el ventrículo izquierdo. Se cierra al comenzar la contracción ventricular.'},
 {id:'pulmonic',name:'Válvula pulmonar',meshes:['FJ2417','FJ2427','FJ2434'],color:0x2aafa4,text:'Sus tres valvas están en la salida del ventrículo derecho. Se abren durante la eyección e impiden que la sangre del tronco pulmonar vuelva al ventrículo.'},
 {id:'aortic',name:'Válvula aórtica',meshes:['FJ2426','FJ2431','FJ2435'],color:0xe1782c,text:'Sus tres valvas están en la salida del ventrículo izquierdo. Se abren para enviar sangre a la aorta y se cierran durante la relajación ventricular.'},
 {id:'papillary',name:'Músculos papilares',meshes:['FJ2418','FJ2419','FJ2429','FJ2430','FJ2437'],color:0xa76c55,text:'Al contraerse tensan las cuerdas tendinosas y ayudan a impedir que las valvas mitral y tricúspide se inviertan hacia las aurículas. No abren las válvulas.'},
 {id:'coronary',name:'Arterias coronarias',meshes:[],color:0xc74651,text:'Sus ramas llevan sangre al propio músculo cardíaco. Se distribuyen por la superficie y penetran en sus paredes.'},
 {id:'veins',name:'Venas cardíacas y seno coronario',meshes:[],color:0x5a76bb,text:'Recogen sangre del tejido cardíaco. Gran parte de ella llega al seno coronario, que desemboca en la aurícula derecha.'}
];
