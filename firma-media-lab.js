/* FIRMA LAB: lightweight, client-side prototypes. No media is uploaded or published by this module. */
(()=>{
 const boot=()=>{
  const composer=document.querySelector('.composer-card');
  const feedHeading=document.querySelector('#homeView .feed-heading');
  if(!composer||!feedHeading||document.getElementById('firmaCreativeLab'))return;
  const lab=document.createElement('section');
  lab.id='firmaCreativeLab';lab.className='firma-lab';
  lab.innerHTML=`
   <div class="firma-lab-head">
    <div class="firma-lab-mark">F!</div>
    <div class="firma-lab-title"><strong>FIRMA LAB · Taller creativo</strong><small>Prototipos livianos · música · tablas · objetos</small></div>
    <button class="firma-lab-toggle" type="button" aria-expanded="false">Abrir taller ＋</button>
   </div>
   <div class="firma-lab-body" hidden>
    <div class="firma-lab-tabs" role="tablist" aria-label="Prototipos creativos">
     <button class="firma-lab-tab" type="button" role="tab" aria-selected="true" data-lab-tab="music">♫ Música</button>
     <button class="firma-lab-tab" type="button" role="tab" aria-selected="false" data-lab-tab="board">▱ Tablas</button>
     <button class="firma-lab-tab" type="button" role="tab" aria-selected="false" data-lab-tab="idea">✎ Idea</button>
    </div>
    <div class="firma-lab-panel" data-lab-panel="music">
     <p class="firma-lab-note">Probá cómo se vería una publicación musical. Podés escuchar un archivo de tu dispositivo o pegar un enlace directo a un audio que tengas permiso para compartir. La vista previa es privada en este dispositivo.</p>
     <label class="small" for="firmaLabTrackName">Nombre de la pista</label>
     <input class="firma-lab-field" id="firmaLabTrackName" maxlength="90" placeholder="Ej. Atardecer en la costa">
     <div class="firma-lab-row"><input class="firma-lab-field" id="firmaLabArtist" maxlength="70" placeholder="Artista / creador"><label class="firma-lab-btn secondary" style="text-align:center;cursor:pointer">Elegir audio<input id="firmaLabAudioFile" type="file" accept="audio/*" hidden></label></div>
     <input class="firma-lab-field" id="firmaLabAudioUrl" type="url" placeholder="O pegá la URL directa del audio">
     <audio id="firmaLabAudio" class="firma-lab-audio" controls preload="none"></audio>
     <p class="firma-lab-status" id="firmaLabMusicStatus" aria-live="polite">Sin audio cargado todavía.</p>
     <button class="firma-lab-btn secondary" type="button" id="firmaLabMusicCaption">Copiar ficha al texto de la publicación</button>
    </div>
    <div class="firma-lab-panel" data-lab-panel="board" hidden>
     <p class="firma-lab-note">Primer objeto 3D de FIRMA: una tabla que podés girar y personalizar. Es una maqueta CSS 3D para probar la interacción sin exigirle demasiado al teléfono.</p>
     <div class="firma-board-stage"><div class="firma-board-shadow"></div><div class="firma-board" id="firmaLabBoard"><div class="firma-board-truck top"></div><div class="firma-board-truck bottom"></div><div class="firma-board-wheel left"></div><div class="firma-board-wheel right"></div><div class="firma-board-art" id="firmaLabBoardArt">FIRMA</div></div></div>
     <div class="firma-board-controls">
      <div><label for="firmaLabBoardAngle">Giro de la tabla</label><input id="firmaLabBoardAngle" type="range" min="-70" max="70" value="-24"></div>
      <div><label for="firmaLabBoardTilt">Inclinación 3D</label><input id="firmaLabBoardTilt" type="range" min="15" max="80" value="58"></div>
      <div><label for="firmaLabBoardColor">Color de la tabla</label><input id="firmaLabBoardColor" type="color" value="#e87942"></div>
      <div><label for="firmaLabBoardText">Gráfica / firma</label><input id="firmaLabBoardText" class="firma-lab-field" maxlength="12" value="FIRMA"></div>
     </div>
     <p class="firma-lab-status" id="firmaLabBoardStatus" aria-live="polite">Arrastrá los controles para explorar el diseño.</p>
     <button class="firma-lab-btn secondary" type="button" id="firmaLabBoardCaption">Copiar ficha al texto de la publicación</button>
    </div>
    <div class="firma-lab-panel" data-lab-panel="idea" hidden>
     <p class="firma-lab-note">El muro tiene que sentirse tan simple como un escritorio clásico: una acción clara, herramientas a mano y espacio para crear.</p>
     <div class="firma-lab-row"><button type="button" class="firma-lab-btn secondary" data-lab-idea="Una sesión de música: compartir una canción propia con portada, artista y reproductor compacto.">♫ Sesión musical</button><button type="button" class="firma-lab-btn secondary" data-lab-idea="Diseño colaborativo: personalizar una tabla, publicarla y permitir que otros creen una versión.">▱ Diseño colaborativo</button></div>
     <div class="firma-lab-row"><button type="button" class="firma-lab-btn secondary" data-lab-idea="Modo escritorio: ventanas pequeñas, botones claros, archivos ordenados y herramientas avanzadas detrás de una interfaz simple.">▦ Modo escritorio</button><button type="button" class="firma-lab-btn secondary" data-lab-idea="Ficha de creador: una tarjeta simple con música, fotos, diseños y enlaces del artista.">✎ Ficha de creador</button></div>
     <p class="firma-lab-status">Elegí una idea para pasarla al cuadro de publicación.</p>
    </div>
    <div class="firma-lab-preview-tag">● Prototipo local · todavía no publica ni sube archivos</div>
   </div>`;
  composer.insertAdjacentElement('afterend',lab);
  const body=lab.querySelector('.firma-lab-body'),toggle=lab.querySelector('.firma-lab-toggle');
  toggle.addEventListener('click',()=>{const open=body.hidden;body.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Cerrar taller −':'Abrir taller ＋'});
  const tabs=[...lab.querySelectorAll('[data-lab-tab]')],panels=[...lab.querySelectorAll('[data-lab-panel]')];
  tabs.forEach(tab=>tab.addEventListener('click',()=>{tabs.forEach(t=>t.setAttribute('aria-selected',String(t===tab)));panels.forEach(p=>p.hidden=p.dataset.labPanel!==tab.dataset.labTab)}));
  const setCaption=(text)=>{const field=document.getElementById('postText');if(!field)return;const prefix=field.value.trim();field.value=(prefix?prefix+'\n\n':'')+text;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();};
  const audio=document.getElementById('firmaLabAudio'),file=document.getElementById('firmaLabAudioFile'),url=document.getElementById('firmaLabAudioUrl'),musicStatus=document.getElementById('firmaLabMusicStatus');let objectUrl=null;
  file.addEventListener('change',()=>{const f=file.files&&file.files[0];if(!f)return;if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(f);audio.src=objectUrl;musicStatus.textContent='Vista previa local: '+f.name+' · no se subió a FIRMA.'});
  url.addEventListener('change',()=>{const value=url.value.trim();if(!value)return;if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null}audio.src=value;musicStatus.textContent='Enlace cargado. Si es una URL directa compatible, podés reproducirlo.'});
  document.getElementById('firmaLabMusicCaption').addEventListener('click',()=>{const title=document.getElementById('firmaLabTrackName').value.trim()||'Nueva pista';const artist=document.getElementById('firmaLabArtist').value.trim()||'Artista independiente';setCaption('♫ '+title+' — '+artist+'\nEscuchá esta creación en FIRMA.');musicStatus.textContent='Ficha copiada al texto. La publicación todavía no incluye el archivo de audio.'});
  const board=document.getElementById('firmaLabBoard'),angle=document.getElementById('firmaLabBoardAngle'),tilt=document.getElementById('firmaLabBoardTilt'),color=document.getElementById('firmaLabBoardColor'),art=document.getElementById('firmaLabBoardArt'),boardText=document.getElementById('firmaLabBoardText');
  const updateBoard=()=>{board.style.transform='rotateX('+tilt.value+'deg) rotateZ('+angle.value+'deg)';const c=color.value;board.style.background='linear-gradient(90deg, color-mix(in srgb, '+c+' 65%, #311b12), '+c+' 50%, color-mix(in srgb, '+c+' 75%, #ffffff))';art.textContent=boardText.value.trim().slice(0,12)||'FIRMA';document.getElementById('firmaLabBoardStatus').textContent='Diseño en vista previa · '+c.toUpperCase()+' · '+angle.value+'°';};
  [angle,tilt,color,boardText].forEach(el=>el.addEventListener('input',updateBoard));updateBoard();
  document.getElementById('firmaLabBoardCaption').addEventListener('click',()=>{setCaption('▱ Diseño de tabla: '+(boardText.value.trim()||'FIRMA')+' · color '+color.value.toUpperCase()+'.\nDiseño conceptual creado en FIRMA LAB.');document.getElementById('firmaLabBoardStatus').textContent='Ficha copiada al texto. El modelo 3D todavía no se publica como objeto.'});
  lab.querySelectorAll('[data-lab-idea]').forEach(b=>b.addEventListener('click',()=>setCaption(b.dataset.labIdea)));
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
