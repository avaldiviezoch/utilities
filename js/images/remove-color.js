import {MAX_FILE,readImage,canvasBlob,download,stem,pretty,tick} from '../shared/files.js';

const MAX_PIXELS=16_000_000, MAX_SIDE=8192;
export function removeMatchingColor(imageData,rgb,tolerance){
 const data=imageData.data,limit=3*255*255*(Math.max(0,Math.min(100,tolerance))/100)**2;
 let removed=0,visible=0;
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  visible++;
  const r=data[i]-rgb[0],g=data[i+1]-rgb[1],b=data[i+2]-rgb[2];
  if(r*r+g*g+b*b<=limit){data[i]=data[i+1]=data[i+2]=data[i+3]=0;removed++;}
 }
 return {removed,visible};
}
function normalize(value){const m=value.trim().match(/^#?([0-9a-f]{6})$/i);return m?'#'+m[1].toUpperCase():null;}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function toHex(data){return '#'+Array.from(data.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();}

export function mount(root){
 root.innerHTML=`
 <div class="panel-head"><span class="tool-icon" aria-hidden="true">◈</span><div><h2>Quitar color de la imagen</h2><p>Elimina un color y los tonos similares de toda la imagen, conservando la transparencia.</p></div></div>
 <div class="image-editor">
  <div class="editor-controls">
   <div id="image-drop" class="drop editor-drop"><span class="drop-icon" aria-hidden="true">＋</span><strong>Selecciona una imagen</strong><small>Arrastra o selecciona un archivo</small><button class="btn primary" id="image-choose" type="button">Elegir imagen</button><input id="image-picker" type="file" accept="image/png,image/jpeg,image/webp,image/bmp,image/gif,.bmp,.gif" hidden><small>JPG, PNG, WebP, BMP, GIF · hasta 100 MB</small></div>
   <div id="image-info" class="file editor-file" hidden><div class="file-meta"><strong id="image-name"></strong><small id="image-size"></small></div><button id="image-clear" class="mini danger" type="button" title="Quitar imagen" aria-label="Quitar imagen">×</button></div>
   <div class="settings editor-settings">
    <h3>Color a eliminar</h3>
    <div class="color-fields"><div class="field"><label for="color-swatch">Color</label><input id="color-swatch" type="color" value="#ffffff"></div><div class="field"><label for="color-hex">Código HEX</label><input id="color-hex" type="text" value="#FFFFFF" spellcheck="false" maxlength="7" autocomplete="off"></div></div>
    <p class="hint">Haz clic o toca el color en la vista previa, o escribe su código HEX.</p>
    <div class="field tolerance-field"><label for="color-distance">Distancia de color <output id="distance-value" for="color-distance">0%</output></label><input id="color-distance" type="range" min="0" max="100" value="0"><div class="range-label"><span>Exacto</span><span>Más tonos similares</span></div></div>
    <button id="color-remove" class="btn primary" type="button" disabled>Quitar color</button>
    <div class="editor-actions"><button id="color-reset" type="button" class="btn plain" disabled>Restablecer</button><button id="color-download" type="button" class="btn secondary" disabled>Descargar PNG</button></div>
    <div id="color-status" class="status" role="status" hidden></div>
   </div>
  </div>
  <div class="editor-preview">
   <div class="preview-head"><h3>Vista previa</h3><div class="preview-toggle" role="group" aria-label="Vista de la imagen"><button id="view-original" type="button" aria-pressed="true" disabled>Original</button><button id="view-result" type="button" aria-pressed="false" disabled>Resultado</button></div></div>
   <div id="preview-area" class="preview-area"><div id="preview-empty" class="preview-empty"><span aria-hidden="true">▧</span><strong>Tu imagen aparecerá aquí</strong><small>Selecciona una imagen para empezar.</small></div><canvas id="source-canvas" aria-label="Imagen original. Pulsa un color para seleccionarlo." hidden></canvas><canvas id="result-canvas" aria-label="Resultado. Pulsa un color visible para seleccionarlo." hidden></canvas></div>
   <div class="preview-footer"><span id="preview-detail">El patrón de cuadros representa la transparencia.</span><span id="preview-dimensions"></span></div>
  </div>
 </div>`;
 const $=id=>root.querySelector('#'+id),source=$('source-canvas'),result=$('result-canvas'),picker=$('image-picker'),hex=$('color-hex'),swatch=$('color-swatch'),distance=$('color-distance'),status=$('color-status');
 const originalCtx=source.getContext('2d',{willReadFrequently:true}),resultCtx=result.getContext('2d',{willReadFrequently:true});
 let file=null,ready=false,hasResult=false,busy=false,selected='#FFFFFF',outputURL=null,outputName='',destroyed=false;
 function message(text,type=''){status.className='status'+(type?' '+type:'');status.hidden=!text;status.textContent=text;}
 function clearURL(){if(outputURL)URL.revokeObjectURL(outputURL);outputURL=null;}
 function state(){
  root.dataset.busy=String(busy);$('image-choose').disabled=busy;$('image-clear').disabled=busy;
  hex.disabled=swatch.disabled=distance.disabled=busy;
  $('color-remove').disabled=!ready||busy||!normalize(hex.value);
  $('color-reset').disabled=!ready||busy;
  $('color-download').disabled=!hasResult||busy;
  $('view-original').disabled=!ready||busy;
  $('view-result').disabled=!hasResult||busy;
 }
 function show(resultMode=false){
  const viewingResult=hasResult&&resultMode;source.hidden=!ready||viewingResult;result.hidden=!ready||!viewingResult;$('preview-empty').hidden=ready;
  $('view-original').setAttribute('aria-pressed',String(!viewingResult));$('view-result').setAttribute('aria-pressed',String(viewingResult));
 }
 function setColor(value){selected=value;hex.value=value;swatch.value=value.toLowerCase();hex.removeAttribute('aria-invalid');state();}
 function resetResult(){hasResult=false;clearURL();result.width=result.height=1;show();state();}
 function clear(){file=null;ready=false;resetResult();source.width=source.height=1;$('image-info').hidden=true;$('preview-dimensions').textContent='';picker.value='';message('');show();state();}
 async function load(f){
  if(!f||busy)return;
  if(!/\.(png|jpe?g|webp|bmp|gif)$/i.test(f.name)&&!/^image\/(png|jpeg|webp|bmp|gif|x-ms-bmp)$/i.test(f.type)){message('Selecciona una imagen JPG, PNG, WebP, BMP o GIF.','error');return;}
  if(f.size>MAX_FILE){message('La imagen supera los 100 MB.','error');return;}
  busy=true;state();message('Abriendo imagen…');let url;
  try{
   url=URL.createObjectURL(f);const image=await readImage(url);if(destroyed)return;
   const w=image.naturalWidth,h=image.naturalHeight;if(!w||!h||w*h>MAX_PIXELS||Math.max(w,h)>MAX_SIDE)throw new Error('Usa una imagen de hasta 16 megapíxeles y 8192 píxeles por lado.');
   source.width=w;source.height=h;originalCtx.drawImage(image,0,0);file=f;ready=true;resetResult();
   for(const c of [source,result])c.style.width='min(100%, '+Math.min(10000,Math.max(1,500*w/h))+'px)';
   $('image-name').textContent=f.name;$('image-size').textContent=w+' × '+h+' px · '+pretty(f.size);$('image-info').hidden=false;$('preview-dimensions').textContent=w+' × '+h+' px';
   message(f.type==='image/gif'||/\.gif$/i.test(f.name)?'Se editará el primer fotograma del GIF.':'');show();
  }catch(e){message(e.message,'error');}
  finally{if(url)URL.revokeObjectURL(url);busy=false;if(!destroyed)state();}
 }
 function sample(event){
  if(!ready||busy)return;
  const canvas=event.currentTarget,r=canvas.getBoundingClientRect(),x=Math.max(0,Math.min(canvas.width-1,Math.floor((event.clientX-r.left)*canvas.width/r.width))),y=Math.max(0,Math.min(canvas.height-1,Math.floor((event.clientY-r.top)*canvas.height/r.height)));
  const pixel=(canvas===source?originalCtx:resultCtx).getImageData(x,y,1,1).data;
  if(!pixel[3]){message('Ese píxel es transparente. Selecciona un color visible o vuelve a la imagen original.');return;}
  setColor(toHex(pixel));message('Color seleccionado: '+selected+'.');
 }
 async function apply(){
  const value=normalize(hex.value);if(!ready||busy||!value)return;
  const tolerance=Number(distance.value);busy=true;state();message('Quitando el color de toda la imagen…');
  try{
   await tick();const data=originalCtx.getImageData(0,0,source.width,source.height),stats=removeMatchingColor(data,rgb(value),tolerance);
   result.width=source.width;result.height=source.height;resultCtx.putImageData(data,0,0);
   const blob=await canvasBlob(result);if(destroyed)return;clearURL();outputURL=URL.createObjectURL(blob);outputName=stem(file.name)+'-sin-'+value.slice(1)+'.png';hasResult=true;show(true);
   const percent=stats.visible?(100*stats.removed/stats.visible).toFixed(1):'0.0';
   message(stats.removed.toLocaleString('es-PE')+' píxeles eliminados ('+percent+'% de la imagen visible).',stats.removed?'success':'');
  }catch(e){resetResult();message(e.message,'error');}
  finally{busy=false;if(!destroyed)state();}
 }
 $('image-choose').onclick=()=>picker.click();picker.onchange=()=>{const chosen=picker.files[0];picker.value='';load(chosen);};
 const drop=$('image-drop');drop.ondragover=e=>{e.preventDefault();if(!busy)drop.classList.add('over');};drop.ondragleave=()=>drop.classList.remove('over');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');load(e.dataTransfer.files[0]);};
 $('image-clear').onclick=clear;
 hex.oninput=()=>{const value=normalize(hex.value);if(value){selected=value;swatch.value=value.toLowerCase();hex.removeAttribute('aria-invalid');}else hex.setAttribute('aria-invalid','true');state();};
 hex.onchange=()=>{const value=normalize(hex.value);if(value)setColor(value);};
 swatch.oninput=()=>setColor(swatch.value.toUpperCase());
 distance.oninput=()=>$('distance-value').textContent=distance.value+'%';
 source.onclick=result.onclick=sample;
 $('view-original').onclick=()=>show();$('view-result').onclick=()=>show(true);
 $('color-remove').onclick=apply;$('color-reset').onclick=()=>{resetResult();setColor('#FFFFFF');distance.value=0;$('distance-value').textContent='0%';message('Imagen original restaurada.');};
 $('color-download').onclick=()=>{if(outputURL)download(outputURL,outputName);};
 state();show();
 return ()=>{destroyed=true;clearURL();source.width=source.height=result.width=result.height=1;root.dataset.busy='false';};
}
