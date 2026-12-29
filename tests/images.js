import {removeMatchingColor} from '../js/images/remove-color.js?v=2.2';
const frame=document.getElementById('app'),summary=document.getElementById('summary'),log=document.getElementById('log');
let pass=0,fail=0;const total=8;
function assert(ok,msg){if(!ok)throw new Error(msg);}
async function test(name,fn){const li=document.createElement('li');try{await fn();li.className='pass';li.textContent='✓ '+name;pass++;}catch(e){li.className='fail';li.textContent='✗ '+name+': '+e.message;fail++;}log.append(li);summary.textContent=pass+fail+' de '+total+' ejecutadas';}
async function wait(check){for(let i=0;i<200;i++){if(check())return;await new Promise(r=>setTimeout(r,50));}throw new Error('Tiempo de espera agotado');}
async function run(){
 await wait(()=>frame.contentDocument?.getElementById('image-picker'));
 const w=frame.contentWindow,d=w.document,$=id=>d.getElementById(id),downloads=[];
 w.HTMLAnchorElement.prototype.click=function(){downloads.push({href:this.href,name:this.download});};
 const fixture=d.createElement('canvas');fixture.width=6;fixture.height=1;const ctx=fixture.getContext('2d'),data=ctx.createImageData(6,1);
 data.data.set([255,0,0,255, 0,255,0,255, 250,5,0,255, 0,0,255,255, 255,0,0,255, 0,0,0,0]);ctx.putImageData(data,0,0);
 const blob=await new Promise(r=>fixture.toBlob(r,'image/png')),file=new w.File([blob],'colores.png',{type:'image/png'});
 function pixel(id,x){return Array.from($(id).getContext('2d').getImageData(x,0,1,1).data);}
 async function apply(){ $('color-remove').click();await wait(()=>$('tool-panel').dataset.busy==='false'&&!$('color-download').disabled); }
 await test('Categoría Imágenes y editor de dos columnas',()=>{assert(d.querySelector('[data-category=images]').getAttribute('aria-pressed')==='true','Categoría no activa');assert($('tool-nav').hidden,'Navegación redundante');});
 await test('Carga de PNG sin cambiar dimensiones',async()=>{const transfer=new w.DataTransfer();transfer.items.add(file);$('image-picker').files=transfer.files;$('image-picker').dispatchEvent(new w.Event('change',{bubbles:true}));await wait(()=>$('source-canvas').width===6&&!$('color-remove').disabled);assert(pixel('source-canvas',0).join(',')==='255,0,0,255','Píxel incorrecto');});
 await test('Selección por clic del color rojo',()=>{const c=$('source-canvas'),r=c.getBoundingClientRect();c.dispatchEvent(new w.MouseEvent('click',{clientX:r.left+r.width/12,clientY:r.top+r.height/2,bubbles:true}));assert($('color-hex').value==='#FF0000','HEX no seleccionado');});
 await test('Elimina rojo en todas las áreas, conserva colores distintos',async()=>{await apply();assert(pixel('result-canvas',0).every(v=>v===0)&&pixel('result-canvas',4).every(v=>v===0),'Rojo no eliminado globalmente');assert(pixel('result-canvas',1).join(',')==='0,255,0,255'&&pixel('result-canvas',2).join(',')==='250,5,0,255','Se modificaron otros colores');assert(pixel('source-canvas',0)[3]===255,'Original alterado');});
 await test('Distancia de 3% incluye rojo similar y deja verde y azul',async()=>{const range=$('color-distance');range.value='3';range.dispatchEvent(new w.Event('input',{bubbles:true}));await apply();assert(pixel('result-canvas',2)[3]===0&&pixel('result-canvas',1)[3]===255&&pixel('result-canvas',3)[3]===255,'Tolerancia incorrecta');});
 await test('Descarga PNG válida con tamaño y transparencia',async()=>{$('color-download').click();assert(downloads.length===1,'No descargó');const out=await w.fetch(downloads[0].href).then(r=>r.blob());assert(out.type==='image/png'&&downloads[0].name.endsWith('.png'),'Tipo de salida incorrecto');const bitmap=await w.createImageBitmap(out);assert(bitmap.width===6&&bitmap.height===1,'Tamaño modificado');const canvas=d.createElement('canvas');canvas.width=6;canvas.height=1;const c=canvas.getContext('2d');c.drawImage(bitmap,0,0);assert(c.getImageData(0,0,1,1).data[3]===0,'Transparencia perdida');bitmap.close();});
 await test('HEX manual, nuevo resultado a partir del original y restauración',async()=>{const input=$('color-hex');input.value='#00FF00';input.dispatchEvent(new w.Event('input',{bubbles:true}));await apply();assert(pixel('result-canvas',1)[3]===0&&pixel('result-canvas',4)[3]===255,'No recalculó desde original');$('color-reset').click();assert(!$('source-canvas').hidden&&$('color-download').disabled,'No restauró');});
 await test('Algoritmo: conserva alfa de píxeles no coincidentes y tolerancia máxima',()=>{const data={data:new Uint8ClampedArray([255,255,255,140,0,0,0,100,90,45,10,0])};const r=removeMatchingColor(data,[255,255,255],100);assert(r.removed===2&&r.visible===2&&data.data[3]===0&&data.data[7]===0,'Distancia máxima incorrecta');const partial={data:new Uint8ClampedArray([0,0,0,123,255,255,255,40])};removeMatchingColor(partial,[255,255,255],0);assert(partial.data[3]===123&&partial.data[7]===0,'Alfa incorrecto');});
 summary.textContent=pass+' de '+total+' pruebas superadas'+(fail?' · '+fail+' fallidas':'.');summary.style.color=fail?'#be3144':'#087f5b';
}
run().catch(e=>{summary.textContent='Pruebas detenidas: '+e.message;summary.style.color='#be3144';});
