const categories={
 documents:{label:'Documentos',icon:'▤',title:'Herramientas PDF',description:'Convierte, edita y organiza tus documentos desde tu navegador.'},
 images:{label:'Imágenes',icon:'▧',title:'Herramientas de imagen',description:'Edita y transforma imágenes sin subirlas a un servidor.'},
 text:{label:'Texto',icon:'T',title:'Herramientas de texto',description:'Extrae y transforma texto directamente en tu navegador.'}
};
const tools=[
{id:'imagen-pdf',group:'Convertir a PDF',label:'Imagen a PDF',icon:'▧',module:'image-to-pdf.js'},
{id:'word-pdf',group:'Convertir a PDF',label:'Word a PDF',icon:'W',module:'word-to-pdf.js'},
{id:'pdf-imagen',group:'Convertir desde PDF',label:'PDF a imagen',icon:'▧',module:'pdf-to-image.js'},
{id:'pdf-word',group:'Convertir desde PDF',label:'PDF a Word',icon:'W',module:'pdf-to-word.js'},
{id:'unir-pdf',group:'Organizar PDF',label:'Unir PDF',icon:'⊕',module:'merge-pdf.js'},
{id:'dividir-pdf',group:'Organizar PDF',label:'Dividir / extraer PDF',icon:'✂',module:'split-pdf.js'},
{id:'rotar-pdf',group:'Organizar PDF',label:'Rotar PDF',icon:'↻',module:'rotate-pdf.js'},
{id:'organizar-pdf',group:'Organizar PDF',label:'Organizar páginas',icon:'▤',module:'organize-pdf.js'},
{id:'comprimir-pdf',group:'Optimizar y firmar',label:'Comprimir PDF',icon:'↘',module:'compress-pdf.js'},
{id:'firmar-pdf',group:'Optimizar y firmar',label:'Firmar PDF',icon:'✎',module:'sign-pdf.js'},
{id:'pdf-texto',category:'text',group:'Extraer texto',label:'PDF a texto',icon:'T',module:'pdf-to-text.js'},
{id:'quitar-color',category:'images',group:'Manipulación',label:'Quitar color de la imagen',icon:'◈',module:'remove-color.js',folder:'images'}
].map(t=>({category:'documents',folder:'pdf',...t}));
const nav=document.getElementById('tool-nav'),select=document.getElementById('tool-select'),panel=document.getElementById('tool-panel'),workspace=document.getElementById('workspace');
const groups=[],buttons=new Map(),categoryButtons=new Map(),lastTool=new Map();
let active=null,destroy=null,activation=0;
for(const [id,c] of Object.entries(categories)){
 const b=document.createElement('button');b.type='button';b.className='category-button';b.dataset.category=id;b.textContent=c.label;
 const icon=document.createElement('span');icon.textContent=c.icon;icon.setAttribute('aria-hidden','true');b.prepend(icon);
 b.addEventListener('click',()=>choose(lastTool.get(id)||tools.find(t=>t.category===id).id));categoryButtons.set(id,b);document.getElementById('category-nav').append(b);
 for(const group of [...new Set(tools.filter(t=>t.category===id).map(t=>t.group))]){
  const section=document.createElement('section');section.className='nav-group';const title=document.createElement('h2');title.textContent=group;section.append(title);
  for(const t of tools.filter(t=>t.category===id&&t.group===group)){
   const b=document.createElement('button');b.type='button';b.className='tool-link';b.dataset.tool=t.id;const icon=document.createElement('span');icon.className='tool-icon';icon.textContent=t.icon;icon.setAttribute('aria-hidden','true');b.append(icon,document.createTextNode(t.label));b.addEventListener('click',()=>choose(t.id));buttons.set(t.id,b);section.append(b);
  }
  nav.append(section);groups.push({category:id,section,group});
 }
}
function updateNavigation(tool){
 const category=categories[tool.category];lastTool.set(tool.category,tool.id);
 document.getElementById('category-title').textContent=category.title;document.getElementById('category-description').textContent=category.description;
 for(const [key,b] of categoryButtons)b.setAttribute('aria-pressed',String(key===tool.category));
 for(const g of groups)g.section.hidden=g.category!==tool.category;
 for(const [key,b] of buttons)b.setAttribute('aria-current',key===tool.id?'page':'false');
 const matches=tools.filter(t=>t.category===tool.category),single=matches.length===1;
 nav.hidden=single;workspace.classList.toggle('single-tool',single);document.getElementById('mobile-nav').hidden=single;
 select.replaceChildren();for(const group of [...new Set(matches.map(t=>t.group))]){
  const optgroup=document.createElement('optgroup');optgroup.label=group;
  for(const t of matches.filter(t=>t.group===group)){const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.label;optgroup.append(opt);}
  select.append(optgroup);
 }select.value=tool.id;
}
function choose(id){if(panel.dataset.busy==='true'){select.value=active;return;}if(location.hash==='#'+id)activate(id);else location.hash=id;}
async function activate(id){
 const tool=tools.find(t=>t.id===id)||tools[0];
 if(panel.dataset.busy==='true'){if(active&&location.hash!=='#'+active)history.replaceState(null,'','#'+active);select.value=active;return;}
 if(active===tool.id&&destroy)return;
 const version=++activation;destroy?.();destroy=null;active=tool.id;updateNavigation(tool);
 panel.innerHTML='<p class="loading">Cargando herramienta…</p>';document.title='Utilities · '+tool.label;
 try{const module=await import('./'+tool.folder+'/'+tool.module+'?v=2.2');if(version!==activation)return;destroy=module.mount(panel,tool)||null;}
 catch(e){if(version!==activation)return;panel.replaceChildren();const p=document.createElement('p');p.className='status error';p.style.margin='24px';p.textContent='No se pudo cargar la herramienta. Recarga la página para volver a intentarlo. '+e.message;panel.append(p);}
}
function hashId(){try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}}
select.addEventListener('change',()=>choose(select.value));window.addEventListener('hashchange',()=>activate(hashId()));
window.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault();});
window.addEventListener('drop',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault();});
activate(hashId());
