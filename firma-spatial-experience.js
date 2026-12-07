/* FIRMA Spatial Experience — uses the authenticated FIRMA session and existing Supabase records */
(()=>{'use strict';
 const $=(id)=>document.getElementById(id);
 const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fallback=(name)=>'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="100%" height="100%" fill="#152944"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="58" fill="#66c9ff">'+esc(String(name||'F').trim().slice(0,1).toUpperCase())+'</text></svg>');

 const botProfiles=[
 {id:'bot:rueda',display_name:'Rueda Libre',tag:'SKATE / CULTURA URBANA',bio:'Calles, tablas, spots y cultura que se mueve. Curaduría digital de la escena.',avatar_url:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=480&q=82',world_status:'Buscando un spot nuevo',world_listening:'Punk y garage',world_liking:'Skate, streetwear, fotografía',posts:[
 {id:'br1',title:'La ciudad también es una pista',body:'Cada esquina puede convertirse en un lugar para crear. Mirá distinto, encontrá tu línea.',image_url:'https://images.unsplash.com/photo-1520045892732-304bc3ac5d8e?auto=format&fit=crop&w=1200&q=82'},
 {id:'br2',title:'Encontrá tu propio estilo',body:'No se trata de copiar un truco. Se trata de encontrar tu manera de moverte.',image_url:'https://images.unsplash.com/photo-1547448415-e9f5b28e570d?auto=format&fit=crop&w=1200&q=82'},
 {id:'br3',title:'Un spot, mil historias',body:'La cultura urbana vive en los lugares que compartimos.',image_url:'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=82'}]},
 {id:'bot:marea',display_name:'Marea Club',tag:'SURF / COSTA',bio:'Mar, longboard, viento y vida al aire libre. Ideas para salir y volver con otra energía.',avatar_url:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=480&q=82',world_status:'Siguiendo el viento',world_listening:'Indie y reggae',world_liking:'Surf, playa, naturaleza',posts:[
 {id:'bm1',title:'Seguí el ritmo del agua',body:'A veces el mejor plan es dejar el teléfono un rato y mirar el horizonte.',image_url:'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=82'},
 {id:'bm2',title:'La costa no se repite',body:'La luz cambia, el viento cambia. Cada día tiene su propia postal.',image_url:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=82'},
 {id:'bm3',title:'Un rato afuera',body:'Ideas simples para compartir la costa y conocer gente.',image_url:'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1200&q=82'},{id:'bm4',title:'Movimiento de costa',body:'Un clip recomendado para entrar en clima. El video se abre en YouTube.',media_type:'video',link_url:'https://www.youtube.com/results?search_query=surf+longboard+coast+film'}]},
 {id:'bot:pixel',display_name:'Pixel Callejero',tag:'FOTO / ARTE VISUAL',bio:'La ciudad como archivo vivo: texturas, luces, arquitectura y escenas mínimas.',avatar_url:'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=480&q=82',world_status:'Coleccionando detalles',world_listening:'Electrónica downtempo',world_liking:'Fotografía, diseño, arte',posts:[
 {id:'bp1',title:'Lo cotidiano merece foco',body:'Una sombra, una pared, un reflejo. La ciudad está llena de imágenes por descubrir.',image_url:'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=82'},
 {id:'bp2',title:'Texturas que cuentan cosas',body:'Guardá lo que te llama la atención. Tu archivo habla de vos.',image_url:'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=82'},
 {id:'bp3',title:'La noche tiene otra paleta',body:'Luces, movimiento y una ciudad distinta después del atardecer.',image_url:'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=82'}]},
 {id:'bot:ritmo',display_name:'Ritmo Libre',tag:'MÚSICA / ESCENA',bio:'Descubrimientos musicales, salas pequeñas, arte independiente y cultura en movimiento.',avatar_url:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=480&q=82',world_status:'Armando una playlist',world_listening:'Indie, funk y electrónica',world_liking:'Música en vivo, vinilos, diseño',posts:[
 {id:'bt1',title:'La música también reúne',body:'Una fecha chica puede terminar siendo una gran historia. Apoyá la escena local.',image_url:'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=82'},
 {id:'bt2',title:'Descubrí algo nuevo',body:'No hace falta que todo sea tendencia. A veces lo mejor está a la vuelta.',image_url:'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=82'},
 {id:'bt3',title:'Coleccioná momentos',body:'Una canción, una foto, una noche. Todo eso también forma parte de tu identidad.',image_url:'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=82'},{id:'bt4',title:'Selección para esta noche',body:'Una búsqueda musical para descubrir artistas y sonidos nuevos. FIRMA no reproduce música sin autorización.',media_type:'music',link_url:'https://open.spotify.com/search/indie%20funk%20electronic'}]}
 ];
 const identityArtwork=(name)=>{const label=esc(String(name||'FIRMA').slice(0,22));const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#123f58"/><stop offset=".52" stop-color="#5c3c83"/><stop offset="1" stop-color="#d17a55"/></linearGradient><radialGradient id="r"><stop stop-color="#a9fff0" stop-opacity=".75"/><stop offset="1" stop-color="#a9fff0" stop-opacity="0"/></radialGradient><filter id="b"><feGaussianBlur stdDeviation="32"/></filter></defs><rect width="1200" height="900" fill="#071321"/><rect width="1200" height="900" fill="url(#g)" opacity=".82"/><circle cx="850" cy="260" r="310" fill="url(#r)" filter="url(#b)"/><path d="M-80 690Q250 340 540 690T1260 510V980H-80Z" fill="#081321" opacity=".52"/><path d="M80 120L1080 790M-60 370L980 40M240 920L1150 240" stroke="#d8fff6" stroke-opacity=".17" stroke-width="2"/><circle cx="870" cy="490" r="180" fill="none" stroke="#c6fff3" stroke-opacity=".4" stroke-width="2"/><circle cx="870" cy="490" r="225" fill="none" stroke="#c6fff3" stroke-opacity=".18" stroke-width="1"/><text x="76" y="765" fill="#fff" font-family="Arial,sans-serif" font-size="56" letter-spacing="9" opacity=".9">'+label+'</text><text x="80" y="820" fill="#c9e7ec" font-family="Arial,sans-serif" font-size="18" letter-spacing="7">FIRMA / IDENTIDAD EN MOVIMIENTO</text></svg>';return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg)};
 const timeAgo=(value)=>{const d=Date.now()-new Date(value).getTime(),m=Math.max(1,Math.floor(d/60000));return m<60?m+' MIN':m<1440?Math.floor(m/60)+' H':Math.floor(m/1440)+' D'};
 let root,active=false,loading=false,currentView='feed',currentProfileId=null,profileRevealItems=[],feedData=[],profileCache={},myProfile=null,feedOffset=0,feedGroupIds=null,feedFriendIds=null,feedHasMore=true,feedLoadingMore=false,feedLegacyNoGroup=false;
 function runtime(){return window.FIRMA_RUNTIME||null}
 function db(){return runtime()?.db||null}
 function user(){return runtime()?.user||null}
 function toast(message){const node=$('sxToast');if(!node)return;node.textContent=message;node.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove('visible'),2400)}
 function setActive(value){active=!!value;document.body.classList.toggle('firma-spatial-active',active);root?.classList.toggle('is-active',active);if(active){loadInitial();}else{document.body.classList.remove('firma-spatial-active')}}
 function build(){
  if(root)return;
  root=document.createElement('div');root.id='firmaSpatialExperience';root.innerHTML=`
   <div class="sx-atmosphere"><div class="sx-orb one"></div><div class="sx-orb two"></div><div class="sx-grid"></div></div>
   <div class="sx-shell">
    <header class="sx-topbar"><div class="sx-brand">FIRMA<span>!</span></div><div class="sx-live">SPATIAL SOCIAL / ONLINE</div><div class="sx-top-spacer"></div></header>
    <main class="sx-main">
     <section class="sx-view active" data-sx-view="feed"><div class="sx-intro"><div><div class="sx-eyebrow">FIRMA 5.0 / ESPACIO EN MOVIMIENTO</div><h1 class="sx-heading">Explorá lo que te mueve.</h1><p class="sx-subtitle">Tocá una pieza para entrar en ella.</p></div><button class="sx-top-action" data-sx-refresh>↻ Actualizar</button></div><div class="sx-feed" id="sxFeed"><div class="sx-loading"><div><div class="sx-empty-mark">◈</div><h2>Conectando tu mundo</h2><p>Cargando perfiles, publicaciones y comunidades…</p></div></div></div></section>
     <section class="sx-view" data-sx-view="explore"><div class="sx-intro"><div><div class="sx-eyebrow">OTRAS FRECUENCIAS</div><h1 class="sx-heading">Explorá personas.</h1><p class="sx-subtitle">Encontrá gente por lo que comparte.</p></div></div><div class="sx-people-grid" id="sxPeople"><div class="sx-loading">Cargando perfiles…</div></div></section>
     <section class="sx-view" data-sx-view="profile"><div id="sxProfile"><div class="sx-loading">Abriendo tu perfil…</div></div></section>
      <section class="sx-view" data-sx-view="create"><div class="sx-intro"><div><div class="sx-eyebrow">DEJÁ TU HUELLA</div><h1 class="sx-heading">Publicá algo.</h1><p class="sx-subtitle">Una idea, una imagen, algo que quieras compartir.</p></div></div><div class="sx-create-panel"><h2>¿Qué está pasando?</h2><p>Tu publicación se guarda en el mismo muro de FIRMA y suma fotos a tu archivo personal.</p><textarea id="sxComposer" maxlength="5000" placeholder="Escribí algo que valga la pena compartir…"></textarea><label class="sx-photo-upload" for="sxPhotoInput">＋ Agregar foto o video <input id="sxPhotoInput" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" hidden></label><input id="sxLinkUrl" class="sx-media-link" type="url" inputmode="url" placeholder="Enlace a música, video o inspiración (opcional)"><div id="sxPhotoPreview" class="sx-photo-preview" hidden></div><button class="sx-action primary" id="sxPublish">Publicar en FIRMA ↗</button><p id="sxPublishStatus" aria-live="polite"></p></div></section>
    </main>
    <nav class="sx-bottom" aria-label="Navegación espacial"><button class="sx-tab active" data-sx-tab="feed"><span class="sx-tab-icon">◉</span><span>Muro</span></button><button class="sx-tab" data-sx-tab="explore"><span class="sx-tab-icon">⌕</span><span>Explorar</span></button><button class="sx-tab" data-sx-tab="create"><span class="sx-tab-icon">＋</span><span>Publicar</span></button><button class="sx-tab" data-sx-tab="profile"><span class="sx-tab-icon">◈</span><span>Mi perfil</span></button></nav>
   </div><div class="sx-toast" id="sxToast" role="status" aria-live="polite"></div><section class="sx-zoom" id="sxZoom" aria-hidden="true"><button class="sx-zoom-close" data-sx-zoom-close aria-label="Cerrar">×</button><div class="sx-zoom-hint">ARRASTRÁ · PINCH PARA ACERCAR</div><div class="sx-zoom-stage" id="sxZoomStage"><div class="sx-zoom-content" id="sxZoomContent"></div></div><div class="sx-zoom-tools"><button data-sx-zoom-out aria-label="Alejar">−</button><button data-sx-zoom-reset>ENCUADRE</button><button data-sx-zoom-in aria-label="Acercar">＋</button></div></section>`;
  document.body.appendChild(root);
  root.querySelectorAll('[data-sx-tab]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.sxTab)));
  
  root.querySelector('#sxPublish').addEventListener('click',publish);
  root.addEventListener('click',event=>{
   if(event.target.closest('[data-sx-zoom-close]')){closeZoom();return}
   if(event.target.closest('[data-sx-zoom-in]')){setZoom(zoomScale*1.35);return}
   if(event.target.closest('[data-sx-zoom-out]')){setZoom(zoomScale/1.35);return}
   if(event.target.closest('[data-sx-zoom-reset]')){resetZoom();return}
   const zoomPost=event.target.closest('[data-sx-post]');if(zoomPost&&!event.target.closest('button,a,input,video,textarea')){openZoom(zoomPost.dataset.sxPost);return}
   const profilePiece=event.target.closest('[data-sx-profile-piece]');if(profilePiece){openProfileReveal(Number(profilePiece.dataset.sxProfilePiece));return}
   if(event.target.closest('[data-sx-profile-random]')){rerollProfileReveal();return}
   if(event.target.closest('[data-sx-refresh]')){loadFeed(true);return}
   const profileButton=event.target.closest('[data-sx-profile]');if(profileButton){openProfile(profileButton.dataset.sxProfile);return}
    const avatarButton=event.target.closest('[data-sx-avatar-upload]');if(avatarButton){root.querySelector('[data-sx-avatar-input]')?.click();return}
   const sign=event.target.closest('[data-sx-sign]');if(sign){toggleSignature(sign.dataset.sxSign,sign);return}
   const comment=event.target.closest('[data-sx-comment]');if(comment){const id=comment.dataset.sxComment,input=root.querySelector('[data-sx-comment-input="'+id+'"]');if(input)sendComment(id,input,comment)}
  });
   root.addEventListener('change',event=>{const input=event.target.closest('[data-sx-avatar-input]');if(input){uploadSpatialAvatar(input);return}const photoInput=event.target.closest('#sxPhotoInput');if(photoInput){const file=photoInput.files?.[0],preview=$('sxPhotoPreview');if(preview){preview.innerHTML='';if(file){const url=URL.createObjectURL(file),media=file.type.startsWith('video/')?document.createElement('video'):document.createElement('img');media.src=url;if(media.tagName==='VIDEO'){media.controls=true;media.playsInline=true}else media.alt='Vista previa de tu foto';preview.append(media);preview.hidden=false}else preview.hidden=true}}});
  const topClassic=document.querySelectorAll('.firma-mode-toggle');topClassic.forEach(button=>{button.addEventListener('click',()=>setActive(true))});
 }
 function navigate(view){
  currentView=view;root.querySelectorAll('[data-sx-view]').forEach(el=>el.classList.toggle('active',el.dataset.sxView===view));root.querySelectorAll('[data-sx-tab]').forEach(el=>el.classList.toggle('active',el.dataset.sxTab===view));
  if(view==='profile')openProfile(user()?.id);
  if(view==='explore')loadPeople();
  if(view==='feed')loadFeed();
  if(view==='create')setTimeout(()=>$('sxComposer')?.focus({preventScroll:true}),80);
 }
 async function loadInitial(){if(loading||!user()||!db())return;loading=true;try{await Promise.allSettled([loadFeed(),loadPeople(),loadMyProfile()]);}finally{loading=false}}
 async function loadFeed(force=false){
  const host=$('sxFeed'),client=db(),sessionUser=user();if(!host||!client||!sessionUser)return;
  if(!force&&feedData.length){renderFeed();return}
  if(force){feedData=[];feedOffset=0;feedGroupIds=null;feedFriendIds=null;feedHasMore=true;feedLegacyNoGroup=false}
  host.innerHTML='<div class="sx-loading"><div><div class="sx-empty-mark">◈</div><h2>Cargando tu universo</h2><p>Buscando publicaciones y perfiles reales…</p></div></div>';
  try{await fetchFeedPage();renderFeed()}
  catch(error){console.error('FIRMA spatial feed:',error);host.innerHTML='<div class="sx-empty"><div><div class="sx-empty-mark">!</div><h2>No pudimos cargar el muro</h2><p>'+esc(error.message||'Error de conexión')+'</p><button class="sx-action" data-sx-refresh>Reintentar</button></div></div>'}
 }
 async function fetchFeedPage(){
  const client=db(),sessionUser=user(),host=$('sxFeed');if(!client||!sessionUser||!host||!feedHasMore)return;
  if(feedGroupIds===null){const membership=await client.from('group_members').select('group_id').eq('user_id',sessionUser.id);feedGroupIds=membership.error?[]:[...new Set((membership.data||[]).map(x=>x.group_id).filter(Boolean))];if(membership.error)console.warn('FIRMA spatial memberships:',membership.error)}
  if(feedFriendIds===null){const contacts=await client.from('contacts').select('requester_id,recipient_id').eq('status','accepted').or('requester_id.eq.'+sessionUser.id+',recipient_id.eq.'+sessionUser.id);feedFriendIds=contacts.error?[]:[...new Set((contacts.data||[]).map(x=>x.requester_id===sessionUser.id?x.recipient_id:x.requester_id).filter(Boolean))];if(contacts.error)console.warn('FIRMA spatial contacts:',contacts.error)}
  const personalUserIds=[sessionUser.id,...feedFriendIds];
  const from=feedOffset,to=from+49,fields='id,user_id,body,title,post_type,link_url,image_url,media_type,group_id,created_at';
  let personal=feedLegacyNoGroup?await client.from('posts').select('id,user_id,body,image_url,created_at').in('user_id',personalUserIds).order('created_at',{ascending:false}).range(from,to):await client.from('posts').select(fields).in('user_id',personalUserIds).is('group_id',null).order('created_at',{ascending:false}).range(from,to);
  if(personal.error&&!feedLegacyNoGroup){personal=await client.from('posts').select('id,user_id,body,image_url,group_id,created_at').in('user_id',personalUserIds).is('group_id',null).order('created_at',{ascending:false}).range(from,to)}
  if(personal.error&&!feedLegacyNoGroup){feedLegacyNoGroup=true;personal=await client.from('posts').select('id,user_id,body,image_url,created_at').order('created_at',{ascending:false}).range(from,to)}
  if(personal.error)throw personal.error;
  let groups=[];
  if(feedGroupIds.length&&!feedLegacyNoGroup){let groupResult=await client.from('posts').select(fields).in('group_id',feedGroupIds).order('created_at',{ascending:false}).range(from,to);if(groupResult.error)groupResult=await client.from('posts').select('id,user_id,body,image_url,group_id,created_at').in('group_id',feedGroupIds).order('created_at',{ascending:false}).range(from,to);if(!groupResult.error)groups=groupResult.data||[];else console.warn('FIRMA spatial group posts:',groupResult.error)}
  const page=[...(personal.data||[]),...groups],known=new Set(feedData.map(x=>x.id)),fresh=page.filter(x=>x?.id&&!known.has(x.id));
  feedData=[...feedData,...fresh].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
  feedHasMore=(personal.data||[]).length===50||groups.length===50;feedOffset+=50;
  const ids=[...new Set(fresh.map(x=>x.user_id).filter(Boolean))];
  if(ids.length){let profiles=await client.from('profiles').select('id,display_name,bio,avatar_url,world_status,world_listening,world_watching,world_doing,world_liking,is_bot').in('id',ids);if(profiles.error)profiles=await client.from('profiles').select('id,display_name,avatar_url,is_bot').in('id',ids);if(!profiles.error)(profiles.data||[]).forEach(p=>profileCache[p.id]=p)}
  const postIds=fresh.map(x=>x.id);
  if(postIds.length){
   const [sig,comments]=await Promise.all([client.from('post_signatures').select('post_id,user_id').in('post_id',postIds),client.from('comments').select('id,post_id,user_id,body,created_at').in('post_id',postIds).order('created_at',{ascending:true}).limit(300)]);
   const signatures=sig.error?[]:(sig.data||[]),threads=comments.error?[]:(comments.data||[]);
   fresh.forEach(p=>{p._signatures=signatures.filter(x=>x.post_id===p.id);p._comments=threads.filter(x=>x.post_id===p.id)});
   if(sig.error||comments.error)console.warn('FIRMA spatial secondary feed data:',sig.error||comments.error);
   const commenterIds=[...new Set(threads.map(x=>x.user_id).filter(Boolean))].filter(id=>!profileCache[id]);
   if(commenterIds.length){const c=await client.from('profiles').select('id,display_name,avatar_url,is_bot').in('id',commenterIds);if(!c.error)(c.data||[]).forEach(p=>profileCache[p.id]=p)}
  }
 }
 async function loadMoreFeed(){
  if(feedLoadingMore||!feedHasMore)return;feedLoadingMore=true;
  const button=$('sxLoadMore');if(button){button.disabled=true;button.textContent='Cargando…'}
  try{await fetchFeedPage();renderFeed()}catch(error){toast('No se pudieron cargar más publicaciones');console.error(error)}finally{feedLoadingMore=false}
 }
 function renderFeed(){
  const host=$('sxFeed');if(!host)return;
  const visiblePosts=feedData.filter(post=>profileCache[post.user_id]&&profileCache[post.user_id].is_bot!==true);
  if(!visiblePosts.length){host.innerHTML='<div class="sx-empty"><div><div class="sx-empty-mark">◈</div><h2>Tu universo empieza acá.</h2><p>Cuando vos y tu comunidad publiquen, las ideas van a aparecer en este espacio.</p><button class="sx-action primary" data-sx-tab="create">Crear primera publicación</button></div></div>';host.querySelector('[data-sx-tab="create"]')?.addEventListener('click',()=>navigate('create'));return}
  host.innerHTML=visiblePosts.map((post,i)=>{
   const p=profileCache[post.user_id]||{},name=p.display_name||'Usuario FIRMA',avatar=p.avatar_url||fallback(name),video=post.media_type==='video'||/\.(mp4|webm|mov|m4v|3gp|3g2|ogv)(?:[?#]|$)/i.test(post.image_url||''),media=post.media_type==='video'&&!post.image_url?'<a class="sx-video-link-card" href="'+esc(post.link_url||'#')+'" target="_blank" rel="noopener noreferrer"><strong>VIDEO / CURADURÍA FIRMA</strong><small>Ver recomendación ↗</small></a>':post.image_url?(video?'<video class="sx-post-media" src="'+esc(post.image_url)+'" playsinline controls preload="metadata"></video>':'<img class="sx-post-media" src="'+esc(post.image_url)+'" alt="" loading="lazy" decoding="async">'):'<div class="sx-post-no-media"></div>';
   const count=post._signatures?.length||0,signed=post._signatures?.some(x=>x.user_id===user()?.id),comments=post._comments||[],title=post.title||((post.post_type==='blog')?'Entrada de blog':''),isBot=!!post.bot_post;
    const floating=isBot?'<div class="sx-float-comments"><div class="sx-float-empty">✳ CONTENIDO CURADO · BOT FIRMA</div></div>':renderFloatingComments(comments);
   return '<article class="sx-post '+(isBot?'sx-post-curated':'')+'" data-sx-post="'+esc(post.id)+'" style="animation-delay:'+Math.min(i*35,280)+'ms">'+media+(post.media_type==='music'?'<a class="sx-music-post" href="'+esc(post.link_url||'#')+'" target="_blank" rel="noopener noreferrer"><span>♫</span><strong>SELECCIÓN MUSICAL</strong><small>Escuchar / descubrir ↗</small></a>':'')+floating+'<div class="sx-post-content"><div class="sx-post-meta"><img class="sx-avatar" src="'+esc(avatar)+'" alt="" loading="lazy"><button class="sx-post-name" data-sx-profile="'+esc(post.user_id)+'" style="border:0;background:none;padding:0;color:#fff">'+esc(name)+'</button><span class="sx-post-time">'+(isBot?'BOT FIRMA · CURADURÍA':timeAgo(post.created_at))+'</span></div>'+(title?'<h2 class="sx-post-title">'+esc(title)+'</h2>':'')+(post.body?'<p class="sx-post-body">'+esc(post.body.slice(0,900))+'</p>':'')+(post.link_url?'<a class="sx-action" href="'+esc(post.link_url)+'" target="_blank" rel="noopener noreferrer">'+(post.media_type==='music'?'Abrir selección musical ↗':post.media_type==='video'?'Ver video recomendado ↗':'Abrir enlace ↗')+'</a>':'')+'<div class="sx-post-actions">'+(isBot?'<span class="sx-bot-chip">PERSONAJE DIGITAL</span>':'<button class="sx-action '+(signed?'primary':'')+'" data-sx-sign="'+esc(post.id)+'">'+(signed?'✓ Firmaste':'✳ Firmar')+' · '+count+'</button>')+(isBot?'<button class="sx-action" data-sx-profile="'+esc(post.user_id)+'">Entrar a su universo ↗</button>':'<button class="sx-action" data-sx-comment="'+esc(post.id)+'">Comentar · '+comments.length+'</button><button class="sx-action" data-sx-profile="'+esc(post.user_id)+'">Ver perfil ↗</button>')+'</div>'+(isBot?'':'<div class="sx-comment-row"><input data-sx-comment-input="'+esc(post.id)+'" placeholder="Sumate a la conversación…" maxlength="500"><button class="sx-action" data-sx-comment="'+esc(post.id)+'">Enviar</button></div>')+'</div></article>';
  }).join('')+(feedHasMore?'<div class="sx-more-wrap"><button class="sx-action primary" id="sxLoadMore">Cargar más publicaciones ↓</button></div>':'<div class="sx-feed-end">ESTÁS AL DÍA · FIRMA SPATIAL</div>');
  $('sxLoadMore')?.addEventListener('click',loadMoreFeed);
 }

 let zoomScale=1,zoomX=0,zoomY=0,zoomPointers=new Map(),zoomStart=null,zoomPinch=0;
 function setZoom(scale){zoomScale=Math.max(1,Math.min(6,scale));applyZoom()}
 function applyZoom(){const el=$('sxZoomContent');if(el)el.style.transform='translate3d('+zoomX+'px,'+zoomY+'px,0) scale('+zoomScale+')'}
 function resetZoom(){zoomScale=1;zoomX=0;zoomY=0;applyZoom()}
 function closeZoom(){const z=$('sxZoom');if(!z)return;z.classList.remove('is-open');z.setAttribute('aria-hidden','true');document.body.classList.remove('sx-zoom-open');zoomPointers.clear();resetZoom();const v=z.querySelector('video');if(v)v.pause()}
 function openZoom(id){
  const post=feedData.find(p=>String(p.id)===String(id))||botProfiles.flatMap(bot=>(bot.posts||[]).map(p=>({...p,user_id:bot.id}))).find(p=>'botpost:'+p.id===String(id));if(!post)return;
  const p=profileCache[post.user_id]||{},name=p.display_name||'Usuario FIRMA',host=$('sxZoomContent'),z=$('sxZoom');if(!host||!z)return;
  const video=post.media_type==='video'||/\.(mp4|webm|mov|m4v|3gp|3g2|ogv)(?:[?#]|$)/i.test(post.image_url||'');
  const media=post.image_url?(video?'<video src="'+esc(post.image_url)+'" controls playsinline preload="metadata"></video>':'<img src="'+esc(post.image_url)+'" alt="">'):'';
  host.innerHTML=(media?'<div class="sx-zoom-media">'+media+'</div>':'')+'<div class="sx-zoom-caption"><span>'+esc(name)+' · '+timeAgo(post.created_at)+'</span>'+(post.title?'<h2>'+esc(post.title)+'</h2>':'')+(post.body?'<p>'+esc(post.body)+'</p>':'')+'</div>';
  z.classList.add('is-open');z.setAttribute('aria-hidden','false');document.body.classList.add('sx-zoom-open');resetZoom();
 }
 function openProfileReveal(index){
  const item=profileRevealItems[index];if(!item)return;
  const host=$('sxZoomContent'),z=$('sxZoom');if(!host||!z)return;
  const media=item.post?.image_url?(item.video?'<video src="'+esc(item.post.image_url)+'" controls playsinline preload="metadata"></video>':'<img src="'+esc(item.post.image_url)+'" alt="">'):'';
  const link=item.post?.link_url?'<a class="sx-action" href="'+esc(item.post.link_url)+'" target="_blank" rel="noopener noreferrer">'+(item.post.media_type==='music'?'Escuchar selección ↗':'Ver recomendación ↗')+'</a>':'';
  host.innerHTML=(media?'<div class="sx-zoom-media">'+media+'</div>':'')+'<div class="sx-zoom-caption"><span>'+esc(item.kicker||'FIRMA / IDENTIDAD')+'</span><h2>'+esc(item.title||'Una parte de esta identidad')+'</h2><p>'+esc(item.body||'')+'</p>'+link+'</div>';
  z.classList.add('is-open');z.setAttribute('aria-hidden','false');document.body.classList.add('sx-zoom-open');resetZoom();
 }
 function rerollProfileReveal(){
  const host=$('sxProfile');if(!host||!profileRevealItems.length)return;
  const cards=[...host.querySelectorAll('[data-sx-profile-piece]')];
  const order=profileRevealItems.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  const chosen=order.slice(0,Math.min(6,order.length));
  const feature=host.querySelector('[data-sx-profile-feature]');
  if(feature){const index=chosen[0]??0;const item=profileRevealItems[index];feature.dataset.sxProfilePiece=String(index);feature.innerHTML=(item.post?.image_url?'<img src="'+esc(item.post.image_url)+'" alt="" loading="lazy">':'<div class="sx-reveal-abstract"></div>')+'<span>'+esc(item.kicker||'DESCUBRIMIENTO')+'</span><strong>'+esc(item.title||'Una parte de esta identidad')+'</strong><small>Tocá para descubrir ↗</small>'}
  const grid=host.querySelector('[data-sx-profile-grid]');
  if(grid){grid.innerHTML=chosen.slice(1).map((index,i)=>{const item=profileRevealItems[index];return '<button class="sx-reveal-card sx-reveal-card-'+(i%4)+'" data-sx-profile-piece="'+index+'">'+(item.post?.image_url?'<img src="'+esc(item.post.image_url)+'" alt="" loading="lazy">':'<span class="sx-reveal-orbit">✳</span>')+'<small>'+esc(item.kicker||'FIRMA')+'</small><strong>'+esc(item.title||'Descubrí')+'</strong></button>'}).join('')}
 }
 function initZoomGestures(){
  const stage=$('sxZoomStage');if(!stage)return;
  stage.addEventListener('pointerdown',e=>{if(e.target.closest('video,button'))return;stage.setPointerCapture?.(e.pointerId);zoomPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(zoomPointers.size===1)zoomStart={x:e.clientX-zoomX,y:e.clientY-zoomY};if(zoomPointers.size===2){const pts=[...zoomPointers.values()];zoomPinch=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);zoomStart={scale:zoomScale}}});
  stage.addEventListener('pointermove',e=>{if(!zoomPointers.has(e.pointerId))return;zoomPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(zoomPointers.size===1&&zoomStart&&zoomScale>1){zoomX=e.clientX-zoomStart.x;zoomY=e.clientY-zoomStart.y;applyZoom()}else if(zoomPointers.size===2&&zoomStart?.scale){const pts=[...zoomPointers.values()],d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);setZoom(zoomStart.scale*d/Math.max(1,zoomPinch))}});
  const end=e=>{zoomPointers.delete(e.pointerId);if(!zoomPointers.size)zoomStart=null;else if(zoomPointers.size===1){const p=[...zoomPointers.values()][0];zoomStart={x:p.x-zoomX,y:p.y-zoomY}}};
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoomScale*(e.deltaY<0?1.12:.89))},{passive:false});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeZoom();if(e.key==='+'||e.key==='=')setZoom(zoomScale*1.25);if(e.key==='-')setZoom(zoomScale/1.25)});
 }
 async function toggleSignature(postId,button){
  const client=db(),me=user();if(!client||!me)return;button.disabled=true;
  try{const found=await client.from('post_signatures').select('post_id').eq('post_id',postId).eq('user_id',me.id).maybeSingle();if(found.error)throw found.error;const result=found.data?await client.from('post_signatures').delete().eq('post_id',postId).eq('user_id',me.id):await client.from('post_signatures').insert({post_id:postId,user_id:me.id});if(result.error)throw result.error;const post=feedData.find(x=>x.id===postId);if(post){post._signatures=post._signatures||[];post._signatures=post._signatures.filter(x=>x.user_id!==me.id);if(!found.data)post._signatures.push({post_id:postId,user_id:me.id})}renderFeed();toast(found.data?'Firma retirada':'Dejaste tu firma');}catch(error){toast(error.message||'No se pudo firmar')}finally{button.disabled=false}
 }

 function renderFloatingComments(comments){
  if(!comments?.length)return '<div class="sx-float-comments"><div class="sx-float-empty">✳ Sé el primero en comentar</div></div>';
  return '<div class="sx-float-comments">'+comments.slice(-2).map((comment,i)=>{const p=profileCache[comment.user_id]||{},name=p.display_name||'Alguien';return '<div class="sx-float-comment sx-float-comment-'+i+'"><img src="'+esc(p.avatar_url||fallback(name))+'" alt=""><span><strong>'+esc(name)+'</strong><small>'+esc(comment.body.slice(0,92))+(comment.body.length>92?'…':'')+'</small></span></div>'}).join('')+'</div>';
 }
 function openBotProfile(id){
  const bot=botProfiles.find(x=>x.id===id);if(!bot)return;currentProfileId=id;navigateViewOnly('profile');
  const host=$('sxProfile'),posts=bot.posts||[];
  profileRevealItems=posts.map(post=>({post,video:post.media_type==='video',kicker:bot.tag,title:post.title,body:post.body}));
  profileRevealItems.push(...[['AHORA',bot.world_status],['ESCUCHANDO',bot.world_listening],['ME GUSTA',bot.world_liking]].filter(x=>x[1]).map(f=>({kicker:'IDENTIDAD / '+f[0],title:f[0],body:f[1]})));
  host.innerHTML='<div class="sx-profile-identity-head"><span class="sx-eyebrow">PERSONAJE DIGITAL · BOT FIRMA</span><button class="sx-action" data-sx-tab="explore">← Volver</button></div><section class="sx-profile-immersive"><div class="sx-profile-portrait"><img class="sx-profile-cover-image" src="'+esc(posts[0]?.image_url||bot.avatar_url)+'" alt="" loading="lazy"><div class="sx-portrait-shade"></div><div class="sx-profile-avatar-orbit"><img src="'+esc(bot.avatar_url)+'" alt="'+esc(bot.display_name)+'" loading="lazy"></div><div class="sx-portrait-signature"><span>BOT FIRMA / '+esc(bot.tag)+'</span><h1>'+esc(bot.display_name)+'</h1><p>'+esc(bot.bio)+'</p></div></div><div class="sx-profile-identity-meta"><span>PERSONAJE CURATORIAL</span><span>'+posts.filter(p=>p.image_url).length+' FOTOS</span><span class="sx-bot-disclosure">BOT · NO ES UNA PERSONA REAL</span></div><div class="sx-profile-photo-heading"><span class="sx-eyebrow">SU ARCHIVO VISUAL</span><span class="sx-photo-count">'+posts.length+' PIEZAS</span></div><div class="sx-profile-photo-strip">'+posts.filter(p=>p.image_url).map((p,i)=>'<button class="sx-profile-photo" data-sx-profile-piece="'+i+'"><img src="'+esc(p.image_url)+'" alt="" loading="lazy"><span>'+esc(p.title)+'</span></button>').join('')+'</div><div class="sx-reveal-heading"><div><span class="sx-eyebrow">DESCUBRIMIENTO</span><h2>Entrá en su universo.</h2></div><button class="sx-reroll" data-sx-profile-random>↻</button></div><button class="sx-reveal-feature" data-sx-profile-feature data-sx-profile-piece="0"><div class="sx-reveal-abstract"></div><span>DESCUBRIMIENTO</span><strong>Una parte de esta identidad</strong><small>Tocá para descubrir ↗</small></button><div class="sx-reveal-grid" data-sx-profile-grid></div></section>';
  rerollProfileReveal();host.querySelector('[data-sx-tab="explore"]')?.addEventListener('click',()=>navigate('explore'));
 }
 function openSpatialEditor(person){
  const host=$('sxProfile');if(!host||!person||person.id!==user()?.id)return;
  const existing=host.querySelector('[data-sx-editor]');
  if(existing){existing.remove();return}
  const panel=document.createElement('section');panel.className='sx-edit-panel';panel.dataset.sxEditor='1';
  const fields=[['display_name','Nombre visible',person.display_name,60],['bio','Descripción',person.bio,240],['world_status','¿Qué está pasando?',person.world_status,100],['world_listening','Escuchando',person.world_listening,100],['world_watching','Mirando',person.world_watching,100],['world_doing','Haciendo',person.world_doing,100],['world_liking','Me gusta',person.world_liking,140]];
  panel.innerHTML='<div class="sx-edit-head"><div><span class="sx-eyebrow">FIRMA 5.0 / TU IDENTIDAD</span><h2>Editar mi perfil</h2><p>Los cambios se reflejan en tu espacio personal.</p></div><button type="button" class="sx-action" data-sx-editor-close>× Cerrar</button></div>'+fields.map(([key,label,value,max])=>'<label class="sx-edit-field"><span>'+esc(label)+'</span>'+(key==='bio'?'<textarea data-sx-field="'+key+'" maxlength="'+max+'" rows="3">'+esc(value||'')+'</textarea>':'<input data-sx-field="'+key+'" maxlength="'+max+'" value="'+esc(value||'')+'">')+'</label>').join('')+'<div class="sx-edit-actions"><span class="sx-edit-status" data-sx-editor-status></span><button type="button" class="sx-action primary" data-sx-editor-save>Guardar cambios ↗</button></div>';
  host.querySelector('.sx-profile-identity-meta')?.insertAdjacentElement('afterend',panel);
  panel.querySelector('[data-sx-editor-close]').onclick=()=>panel.remove();
  panel.querySelector('[data-sx-editor-save]').onclick=async()=>{
   const button=panel.querySelector('[data-sx-editor-save]'),status=panel.querySelector('[data-sx-editor-status]'),client=db(),me=user();
   const patch={};fields.forEach(([key])=>patch[key]=panel.querySelector('[data-sx-field="'+key+'"]').value.trim());
   if(!patch.display_name){status.textContent='Elegí un nombre visible.';return}
   button.disabled=true;status.textContent='Guardando…';
   try{
    const saved=await client.from('profiles').update(patch).eq('id',me.id).select('*').maybeSingle();
    if(saved.error)throw saved.error;
    if(!saved.data)throw new Error('No encontramos tu perfil para guardar los cambios.');
    myProfile=saved.data;profileCache[me.id]=saved.data;
    status.textContent='Cambios guardados.';
    toast('Tu identidad está actualizada.');
    await openProfile(me.id);
   }catch(error){status.textContent='No se pudo guardar: '+(error.message||'Error');button.disabled=false}
  };
 }
 async function uploadSpatialAvatar(input){
  const file=input.files?.[0],me=user(),client=db();if(!file||!me||!client)return;
  if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)||file.size>15*1024*1024){toast('Elegí una foto JPG, PNG, WEBP o GIF de menos de 15 MB');input.value='';return}
  const button=root.querySelector('[data-sx-avatar-upload]');if(button){button.disabled=true;button.textContent='Subiendo foto…'}
  try{
   let uploadFile=file;
   if(file.size>4*1024*1024&&file.type!=='image/gif'){const bitmap=await createImageBitmap(file),scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.84));if(blob)uploadFile=new File([blob],'firma-avatar.jpg',{type:'image/jpeg',lastModified:Date.now()})}
   if(uploadFile.size>5*1024*1024)throw new Error('La foto sigue pesando más de 5 MB');
   const ext=uploadFile.type==='image/jpeg'?'jpg':(uploadFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
   const path=me.id+'/'+Date.now()+'-spatial.'+ext,up=await client.storage.from('avatars').upload(path,uploadFile,{upsert:false,contentType:uploadFile.type,cacheControl:'3600'});if(up.error)throw up.error;
   const url=client.storage.from('avatars').getPublicUrl(path).data.publicUrl,saved=await client.from('profiles').update({avatar_url:url}).eq('id',me.id).select('id,avatar_url').maybeSingle();if(saved.error)throw saved.error;if(!saved.data)throw new Error('No encontramos tu perfil para guardar la foto');
   await loadMyProfile();await openProfile(me.id);toast('Tu foto ya forma parte de tu identidad');
  }catch(error){toast(error.message||'No se pudo subir la foto');console.error('FIRMA spatial avatar:',error)}
  finally{if(button){button.disabled=false;button.textContent='＋ Cambiar foto'}input.value=''}
 }

 async function sendComment(postId,input,button){
  const body=input?.value?.trim(),client=db(),me=user();if(!body||!client||!me)return;button.disabled=true;
  try{const result=await client.from('comments').insert({post_id:postId,user_id:me.id,body});if(result.error)throw result.error;input.value='';const post=feedData.find(x=>x.id===postId);if(post){post._comments=post._comments||[];post._comments.push({user_id:me.id,body,created_at:new Date().toISOString()})}renderFeed();toast('Comentario publicado');}catch(error){toast(error.message||'No se pudo comentar')}finally{button.disabled=false}
 }
 async function openProfile(profileId,openEditor=false){
  if(!profileId)return;currentProfileId=profileId;navigateViewOnly('profile');const host=$('sxProfile');host.innerHTML='<div class="sx-profile-loading">Construyendo este perfil…</div>';
  try{
   const client=db(),me=user();let pr=await client.from('profiles').select('*').eq('id',profileId).maybeSingle();
   if(pr.error)pr=await client.from('profiles').select('id,display_name,created_at').eq('id',profileId).maybeSingle();
   if(pr.error)throw pr.error;
   if(!pr.data&&profileId===me.id){const display=me.user_metadata?.display_name||me.user_metadata?.username||me.email?.split('@')[0]||'Usuario FIRMA';pr=await client.from('profiles').upsert({id:me.id,display_name:display}).select('*').single()}
   if(!pr.data)throw new Error('Este perfil no está disponible.');
   const person=pr.data;let postsResult=await client.from('posts').select('id,user_id,body,title,post_type,link_url,image_url,media_type,created_at').eq('user_id',profileId).order('created_at',{ascending:false}).limit(50);if(postsResult.error)postsResult=await client.from('posts').select('id,user_id,body,image_url,created_at').eq('user_id',profileId).order('created_at',{ascending:false}).limit(50);if(postsResult.error)throw postsResult.error;const posts=postsResult.data||[];
   if(currentProfileId!==profileId)return;
   const [sig,contacts]=await Promise.allSettled([client.from('post_signatures').select('id',{count:'exact',head:true}).eq('user_id',profileId),client.from('contacts').select('id',{count:'exact',head:true}).or('requester_id.eq.'+profileId+',recipient_id.eq.'+profileId).eq('status','accepted')]);
   const signatureCount=sig.status==='fulfilled'&&!sig.value.error?(sig.value.count||0):0,contactCount=contacts.status==='fulfilled'&&!contacts.value.error?(contacts.value.count||0):0;
   const photo=person.avatar_url||fallback(person.display_name),own=profileId===me.id;
    const cover=posts.find(p=>p.image_url&&p.media_type!=='video')?.image_url||person.avatar_url||identityArtwork(person.display_name),photos=posts.filter(p=>p.image_url&&p.media_type!=='video');
   const facts=[['AHORA',person.world_status],['ESCUCHANDO',person.world_listening],['MIRANDO',person.world_watching],['HACIENDO',person.world_doing],['ME GUSTA',person.world_liking]].filter(x=>x[1]);
   const shuffled=[...posts];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
   profileRevealItems=[...shuffled.map(post=>({post,video:post.media_type==='video'||/\\.(mp4|webm|mov|m4v|3gp|3g2|ogv)(?:[?#]|$)/i.test(post.image_url||''),kicker:'ARCHIVO PERSONAL',title:post.title||post.body?.slice(0,70)||'Una publicación',body:post.body||'Una pieza de su identidad.'})),...facts.map(f=>({kicker:'IDENTIDAD / '+f[0],title:f[0],body:f[1]}))];
   if(!profileRevealItems.length)profileRevealItems=[{kicker:'TU FRECUENCIA',title:'¿Qué te mueve hoy?',body:'Elegí una canción, un sonido o un artista que te represente. No hace falta publicarlo todo para tener identidad.'},{kicker:'TU LUGAR',title:'Un lugar al que volverías',body:'Una playa, una esquina, una cancha, un café o ese lugar que sentís tuyo.'},{kicker:'TU PRÓXIMO CAPÍTULO',title:'Algo que estás descubriendo',body:'Un interés, una idea, un proyecto o algo que estás aprendiendo. Tu mundo empieza con pequeños fragmentos.'}];
    host.innerHTML='<div class="sx-profile-identity-head"><span class="sx-eyebrow">'+(own?'TU IDENTIDAD':'IDENTIDAD FIRMA')+'</span><button class="sx-action" data-sx-tab="feed">← Volver</button></div><section class="sx-profile-immersive"><div class="sx-profile-portrait"><img class="sx-profile-cover-image" src="'+esc(cover)+'" alt="" loading="lazy"><div class="sx-portrait-shade"></div><div class="sx-profile-avatar-orbit"><img src="'+esc(photo)+'" alt="Foto de '+esc(person.display_name||'perfil')+'" loading="lazy"></div><div class="sx-portrait-signature"><span>FIRMA / ID</span><h1>'+esc(person.display_name||'Usuario FIRMA')+'</h1><p>'+esc(person.bio||'Una identidad en constante construcción.')+'</p></div></div><div class="sx-profile-identity-meta"><span>'+posts.length+' PIEZAS</span><span>'+signatureCount+' FIRMAS</span><span>'+contactCount+' CONEXIONES</span>'+(own?'<button class="sx-action" data-sx-avatar-upload>＋ Cambiar foto</button><input data-sx-avatar-input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><button class="sx-action" data-sx-edit>Editar identidad</button>':'<button class="sx-action" data-sx-add-contact>＋ Conectar</button>')+'</div><div class="sx-profile-photo-heading"><span class="sx-eyebrow">FOTOS DE SU MUNDO</span><span class="sx-photo-count">'+photos.length+' FOTOS</span></div>'+(photos.length?'<div class="sx-profile-photo-strip">'+photos.slice(0,8).map(p=>{const idx=profileRevealItems.findIndex(x=>x.post?.id===p.id);return '<button class="sx-profile-photo" data-sx-profile-piece="'+Math.max(0,idx)+'"><img src="'+esc(p.image_url)+'" alt="" loading="lazy"><span>'+esc(p.title||p.body?.slice(0,48)||'Foto')+'</span></button>'}).join('')+'</div>':(own?'<div class="sx-profile-photo-empty">Todavía no hay fotos en tu archivo. Tu perfil igual tiene identidad: podés sumar estados, gustos, música, lugares e ideas sin subir ninguna imagen.</div>':'<div class="sx-profile-photo-empty">Este archivo todavía está creciendo.</div>'))+'<div class="sx-reveal-heading"><div><span class="sx-eyebrow">DESCUBRIMIENTO ALEATORIO</span><h2>Conocé otra parte.</h2></div><button class="sx-reroll" data-sx-profile-random aria-label="Descubrir otra parte">↻</button></div><button class="sx-reveal-feature" data-sx-profile-feature data-sx-profile-piece="0"><div class="sx-reveal-abstract"></div><span>DESCUBRIMIENTO</span><strong>Una parte de esta identidad</strong><small>Tocá para descubrir ↗</small></button><div class="sx-reveal-grid" data-sx-profile-grid></div></section>';
   rerollProfileReveal();
   host.querySelector('[data-sx-tab="feed"]')?.addEventListener('click',()=>navigate('feed'));
   host.querySelector('[data-sx-edit]')?.addEventListener('click',()=>openSpatialEditor(person));
    if(openEditor)openSpatialEditor(person);
   host.querySelector('[data-sx-add-contact]')?.addEventListener('click',async()=>{try{const r=await client.from('contacts').insert({requester_id:me.id,recipient_id:profileId,status:'pending'});if(r.error)throw r.error;toast('Solicitud enviada')}catch(e){toast(e.message||'No se pudo enviar la solicitud')}});
   host.querySelector('[data-sx-private]')?.addEventListener('click',()=>toast('Abrí FIRMA clásico para usar las firmas privadas'));
  }catch(error){if(currentProfileId!==profileId)return;host.innerHTML='<div class="sx-empty"><div><h2>No pudimos abrir este perfil</h2><p>'+esc(error.message||'Error inesperado')+'</p><button class="sx-action" data-sx-tab="feed">Volver al muro</button></div></div>';host.querySelector('[data-sx-tab="feed"]')?.addEventListener('click',()=>navigate('feed'))}
 }
 function navigateViewOnly(view){currentView=view;root.querySelectorAll('[data-sx-view]').forEach(el=>el.classList.toggle('active',el.dataset.sxView===view));root.querySelectorAll('[data-sx-tab]').forEach(el=>el.classList.toggle('active',el.dataset.sxTab===view))}
 async function loadMyProfile(){
  const me=user(),client=db();if(!me||!client)return;
  let r=await client.from('profiles').select('*').eq('id',me.id).maybeSingle();
  if(!r.error&&!r.data){
   const display=me.user_metadata?.display_name||me.user_metadata?.username||me.email?.split('@')[0]||'Usuario FIRMA';
   r=await client.from('profiles').upsert({id:me.id,display_name:display}).select('*').single();
  }
  if(r.error){console.warn('FIRMA spatial own profile:',r.error);return}
  if(r.data){myProfile=r.data;profileCache[me.id]=r.data}
 }
 async function loadPeople(){
  const host=$('sxPeople'),client=db();if(!host||!client)return;host.innerHTML='<div class="sx-loading">Cargando perfiles…</div>';
  try{let r=await client.from('profiles').select('id,display_name,bio,avatar_url,world_status,is_bot').order('created_at',{ascending:false}).limit(60);if(r.error)r=await client.from('profiles').select('id,display_name,bio,avatar_url,is_bot').limit(60);if(r.error)throw r.error;const people=(r.data||[]).filter(p=>p.id!==user()?.id&&p.is_bot!==true);people.forEach(p=>profileCache[p.id]=profileCache[p.id]||p);const personHtml=people.map(p=>'<button class="sx-person" data-sx-profile="'+esc(p.id)+'"><img src="'+esc(p.avatar_url||fallback(p.display_name))+'" alt="" loading="lazy"><strong>'+esc(p.display_name||'Usuario FIRMA')+'</strong><small>'+esc(p.world_status||p.bio||'Descubrí su espacio personal')+'</small></button>').join('');host.innerHTML='<div class="sx-bots-heading"><span class="sx-eyebrow">PERSONAS REALES</span><h2>La comunidad</h2><p>Perfiles de personas que forman parte de FIRMA.</p></div><div class="sx-community-grid">'+(personHtml||'<p class="sx-profile-photo-empty">La comunidad está creciendo. Invitá a tus amigos para empezar a descubrir sus mundos.</p>')+'</div>';}
  catch(error){host.innerHTML='<div class="sx-empty"><div><h2>No pudimos cargar personas</h2><p>'+esc(error.message||'Error')+'</p></div></div>'}
 }
 async function publish(){
   const client=db(),me=user(),input=$('sxComposer'),status=$('sxPublishStatus'),button=$('sxPublish'),file=$('sxPhotoInput')?.files?.[0],body=input.value.trim(),rawLink=$('sxLinkUrl')?.value?.trim()||'';if(!body&&!file&&!rawLink||!client||!me){status.textContent='Escribí algo, agregá un archivo o pegá un enlace.';return}
   button.disabled=true;status.textContent='Publicando…';
   try{let image_url=null,media_type=null,post_type='note';if(file){const isVideo=file.type.startsWith('video/'),allowed=isVideo?['video/mp4','video/webm','video/quicktime']:['image/jpeg','image/png','image/webp'];if(!allowed.includes(file.type)||file.size>(isVideo?30:15)*1024*1024)throw new Error(isVideo?'Elegí MP4, WEBM o MOV de menos de 30 MB':'Elegí JPG, PNG o WEBP de menos de 15 MB');const ext=isVideo?(file.type==='video/webm'?'webm':file.type==='video/quicktime'?'mov':'mp4'):(file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg'),path=me.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext,up=await client.storage.from('post-media').upload(path,file,{contentType:file.type,cacheControl:'3600',upsert:false});if(up.error)throw up.error;image_url=client.storage.from('post-media').getPublicUrl(path).data.publicUrl;media_type=isVideo?'video':'image';post_type=isVideo?'video':'photo'}let link_url=null;if(rawLink){const parsed=new URL(rawLink);if(parsed.protocol!=='https:')throw new Error('El enlace debe comenzar con https://');link_url=parsed.href}const postPayload={user_id:me.id,body:body||(media_type==='video'?'Un video de mi mundo.':media_type==='image'?'Una foto de mi mundo.':'Una selección para compartir.'),title:null,post_type,link_url,image_url,media_type};let result=await client.from('posts').insert(postPayload).select('id').single();if(result.error){const schemaError=/schema cache|column .* does not exist|could not find the .* column/i.test(String(result.error.message||''));if(!schemaError)throw result.error;console.warn('FIRMA publish: faltan columnas opcionales; reintentando con campos base.',result.error);result=await client.from('posts').insert({user_id:me.id,body:postPayload.body,image_url}).select('id').single();if(result.error)throw result.error;}input.value='';if($('sxLinkUrl'))$('sxLinkUrl').value='';if($('sxPhotoInput'))$('sxPhotoInput').value='';if($('sxPhotoPreview')){$('sxPhotoPreview').innerHTML='';$('sxPhotoPreview').hidden=true}status.textContent='Tu publicación ya está en FIRMA.';feedData=[];feedOffset=0;feedGroupIds=null;feedHasMore=true;navigate('feed');toast('Publicación creada')}
   catch(error){status.textContent='No se pudo publicar: '+(error.message||'Error')}
   finally{button.disabled=false}
 }
 function boot(){
  build();initZoomGestures();
  document.querySelectorAll('.firma-mode-toggle').forEach(button=>{button.addEventListener('click',()=>setActive(true))});
  const app=$('app');if(!app)return;
  const check=()=>{if(!app.classList.contains('hidden')&&user()){setActive(true)}else if(!user()){setActive(false)}};
  new MutationObserver(check).observe(app,{attributes:true,attributeFilter:['class']});
  check();
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&active){loadFeed(true)}});
  window.addEventListener('pagehide',()=>{setActive(false)},{once:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 window.FIRMA_SPATIAL={openProfile,navigate,editProfile:async()=>{const me=user();if(!me)return;setActive(true);navigateViewOnly('profile');await openProfile(me.id,true)},refresh:()=>loadFeed(true),classic:()=>setActive(false),spatial:()=>setActive(true)};
})();