/* FIRMA! Universo social de demostración.
 * Personajes ficticios, actividad local al dispositivo y sin escrituras en Supabase.
 * No crea cuentas Auth, perfiles falsos, publicaciones ni comentarios en la base real.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY = 'firma_demo_universe_v1';
  const bots = [
    {id:'lola',name:'Lola Rivas',handle:'@lolask8',tag:'SKATE · MÚSICA',bio:'Anda en skate, escucha indie y siempre tiene un meme para cada situación.',color:'#e98b64',hello:'Ey, ¡bienvenido al universo! ¿Sos más de skate o de música?',replies:['Jajaja, banco. ¿Qué estás escuchando últimamente?','Eso da para una charla larga. Tirame tu opinión sin filtro.','Banco esa energía. Acá venimos a compartir, no a posar.','Tengo una teoría bastante discutible sobre eso 😅']},
    {id:'tomi',name:'Tomi Acosta',handle:'@tomidebarrio',tag:'SOUTH PARK · MEMES',bio:'Humor absurdo, animación y debates que no llevan a ninguna parte (pero entretienen).',color:'#7f9bd8',hello:'Buenas. Pregunta importante: ¿humor absurdo o humor inteligente? Se puede elegir ambos.',replies:['No esperaba esa respuesta, pero la respeto jajaja.','Esto merece un debate en el grupo.','Te voy a discutir un poquito solo por deporte.','Jajaj, excelente punto. Igual no me convenciste del todo.']},
    {id:'mica',name:'Mica Ferreyra',handle:'@micapixel',tag:'BOB ESPONJA · DIBUJO',bio:'Fan de la animación, dibuja en los márgenes y colecciona referencias de internet.',color:'#d9b45f',hello:'Holaa ✨ ¿Qué serie animada nunca te cansás de ver?',replies:['SÍ. Hay capítulos que envejecieron demasiado bien.','Me encanta cuando una conversación arranca por una pavada y termina en filosofía.','Necesito que eso sea un sticker.','Jajaja, te entiendo perfectamente.']},
    {id:'fran',name:'Fran Méndez',handle:'@franruedas',tag:'SKATE · CALLE',bio:'Sale a patinar cuando puede. Le gustan las tablas gastadas y la música fuerte.',color:'#79a88d',hello:'Qué onda. ¿Patinás o te gusta mirar videos de skate?',replies:['La calle siempre tiene una historia distinta.','Un día hay que armar una juntada de skate (en el grupo, por ahora).','Banco. Lo importante es salir y probar.','Jajaja, clásico. A todos nos pasó alguna vez.']},
    {id:'agus',name:'Agus Luna',handle:'@agus.enloop',tag:'MÚSICA · INTERNET',bio:'Arma playlists, descubre bandas chicas y manda canciones a cualquier hora.',color:'#ad8acb',hello:'Buenas! Estoy armando una playlist colaborativa imaginaria. ¿Qué tema no puede faltar?',replies:['Anotadísimo para la playlist.','Temazo. Tiene una vibra muy particular.','Te paso una recomendación ficticia: buscá algo fuera de tu algoritmo habitual.','Me gusta ese criterio musical.']},
    {id:'niko',name:'Niko Paz',handle:'@nikopaz',tag:'MEMES · CULTURA WEB',bio:'Vive encontrando rincones raros de internet. Especialista en opiniones innecesarias.',color:'#c987a0',hello:'Hola! Llegaste justo: estamos discutiendo cuál fue la mejor época de internet.',replies:['Internet era más raro antes. Y eso era parte de la gracia.','No coincido, pero te doy el punto por argumentar.','Eso es muy específico. Me encanta.','Jajajaja, lo voy a pensar y vuelvo con una respuesta.']}
  ];
  const css = `
    #firmaUniverse{margin-top:14px}
    #firmaUniverse .universe-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
    #firmaUniverse .demo-label{display:inline-flex;align-items:center;border:1px solid #3973a8;border-radius:999px;padding:4px 8px;color:#8fc5ff;font:10px 'DM Mono',monospace;letter-spacing:.5px}
    #firmaUniverse .bot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}
    #firmaUniverse .bot-card{min-width:0;border:1px solid #244a70;border-radius:15px;padding:12px;background:#0b1d34;color:#f5f8ff}
    #firmaUniverse .bot-top{display:flex;align-items:center;gap:9px}
    #firmaUniverse .bot-avatar{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#101827;font-weight:800;flex:none}
    #firmaUniverse .bot-name{font-weight:700;font-size:14px}
    #firmaUniverse .bot-handle{font-size:10px;color:#9bb0ca}
    #firmaUniverse .bot-bio{font-size:12px;color:#b8c8dc;line-height:1.45;margin:9px 0;min-height:50px}
    #firmaUniverse .bot-tag{font:10px 'DM Mono',monospace;color:#8fc5ff;letter-spacing:.3px}
    #firmaUniverse .bot-card button{width:100%;margin-top:10px}
    #firmaBotChat{margin-top:14px;border:1px solid #28517c;border-radius:16px;overflow:hidden;background:#081a30}
    #firmaBotChat.hidden{display:none}
    #firmaBotChat .chat-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px;border-bottom:1px solid #244a70}
    #firmaBotChat .chat-log{padding:12px;max-height:280px;overflow:auto}
    #firmaBotChat .chat-msg{max-width:88%;padding:9px 11px;margin:7px 0;border-radius:12px;background:#173553;color:#f5f8ff;font-size:13px;line-height:1.45;white-space:pre-wrap}
    #firmaBotChat .chat-msg.mine{margin-left:auto;background:#24558a}
    #firmaBotChat .chat-compose{display:flex;gap:8px;padding:10px;border-top:1px solid #244a70}
    #firmaBotChat .chat-compose input{margin:0;min-width:0}
    #firmaBotChat .chat-note{padding:0 12px 10px;color:#9bb0ca;font-size:10px}
    #firmaCreatorBadge{display:inline-flex;align-items:center;margin:7px 0 0;padding:6px 10px;border-radius:999px;background:#123b62;color:#a9d7ff;border:1px solid #28669b;font:10px 'DM Mono',monospace;letter-spacing:.5px}
    @media(max-width:520px){#firmaUniverse .bot-grid{grid-template-columns:1fr}#firmaUniverse .bot-bio{min-height:0}}
    /* Estética oscura inspirada en X: negro, grises y azul de acción */
    :root{--bg:#000000;--panel:#16181c;--line:#2f3336;--paper:#e7e9ea;--muted:#71767b;--orange:#1d9bf0;--blue:#1d9bf0}
    body{background:#000;color:#e7e9ea}
    .top{background:rgba(0,0,0,.94);border-bottom-color:#2f3336}
    .card{background:#16181c;border-color:#2f3336;border-radius:16px}
    .field{background:#000;border-color:#2f3336;color:#e7e9ea;border-radius:10px}
    .btn,.nav button{background:#16181c;border-color:#2f3336;color:#e7e9ea}
    .btn.primary,.nav button.active,.primary{background:#1d9bf0!important;border-color:#1d9bf0!important;color:#fff!important}
    .post-card{background:#000;border-color:#2f3336}
    .comment,.groupitem{border-color:#2f3336}
    .mobile-dock{background:rgba(0,0,0,.96);border-top:1px solid #2f3336}
    #firmaUniverse .bot-card{background:#16181c;border-color:#2f3336}
    #firmaBotChat{background:#000;border-color:#2f3336}
    #firmaBotChat .chat-head,#firmaBotChat .chat-compose{border-color:#2f3336}
    #firmaBotChat .chat-msg{background:#202327;color:#e7e9ea}
    #firmaBotChat .chat-msg.mine{background:#173a56}
    #firmaCreatorBadge{background:#102a3d;color:#8ecdf7;border-color:#1d9bf0}
  `;
  function addStyle(){if($('firma-universe-style'))return;const s=document.createElement('style');s.id='firma-universe-style';s.textContent=css;document.head.append(s)}
  function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}}
  function save(data){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}}
  let state=load(),active=null;
  const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const initials=(name)=>name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();
  function ensurePanel(){
    const view=$('peopleView');if(!view||$('firmaUniverse'))return;
    const panel=document.createElement('section');panel.id='firmaUniverse';panel.className='card';
    panel.innerHTML='<div class="universe-head"><div><div class="eyebrow">EL UNIVERSO FIRMA</div><h2>Gente con tus mismos intereses</h2><p class="small muted">Personajes ficticios para probar conversaciones y botones.</p></div><span class="demo-label">DEMO AUTOMATIZADA</span></div><div class="bot-grid" id="firmaBotGrid"></div><div id="firmaBotChat" class="hidden"></div>';
    view.append(panel);
    renderBots();
  }
  function renderBots(){
    const grid=$('firmaBotGrid');if(!grid)return;
    grid.innerHTML=bots.map(b=>'<article class="bot-card"><div class="bot-top"><div class="bot-avatar" style="background:'+b.color+'">'+initials(b.name)+'</div><div><div class="bot-name">'+esc(b.name)+'</div><div class="bot-handle">'+esc(b.handle)+'</div></div></div><div class="bot-tag">'+esc(b.tag)+'</div><p class="bot-bio">'+esc(b.bio)+'</p><span class="demo-label">PERSONAJE AUTOMATIZADO</span><button type="button" class="btn primary" data-bot-open="'+b.id+'">Hablar</button></article>').join('');
    grid.querySelectorAll('[data-bot-open]').forEach(btn=>btn.addEventListener('click',()=>openChat(btn.dataset.botOpen)));
  }
  function openChat(id){
    const bot=bots.find(x=>x.id===id);if(!bot)return;active=id;
    state.chats=state.chats||{};
    if(!state.chats[id])state.chats[id]=[{from:'bot',body:bot.hello,at:Date.now()}];
    save(state);renderChat();
  }
  function renderChat(){
    const bot=bots.find(x=>x.id===active),host=$('firmaBotChat');if(!bot||!host)return;
    host.classList.remove('hidden');
    const rows=(state.chats?.[active]||[]).map(m=>'<div class="chat-msg '+(m.from==='me'?'mine':'')+'">'+esc(m.body)+'</div>').join('');
    host.innerHTML='<div class="chat-head"><div><strong>'+esc(bot.name)+'</strong><div class="small muted">Conversación de demostración</div></div><button type="button" class="btn" id="firmaBotClose">Cerrar</button></div><div class="chat-log" id="firmaBotLog">'+rows+'</div><form class="chat-compose" id="firmaBotForm"><input class="field grow" id="firmaBotInput" maxlength="500" autocomplete="off" placeholder="Escribí algo…"><button class="btn primary" type="submit">Enviar</button></form><div class="chat-note">Personaje automatizado · Mensajes guardados solo en este navegador. No se envían a personas reales.</div>';
    $('firmaBotClose').onclick=()=>host.classList.add('hidden');
    $('firmaBotForm').onsubmit=(e)=>{e.preventDefault();sendToBot()};
    const log=$('firmaBotLog');log.scrollTop=log.scrollHeight;$('firmaBotInput').focus();
  }
  function sendToBot(){
    const input=$('firmaBotInput'),body=input?.value.trim();if(!body||!active)return;
    const bot=bots.find(x=>x.id===active);state.chats=state.chats||{};state.chats[active]=state.chats[active]||[];
    state.chats[active].push({from:'me',body,at:Date.now()});input.value='';save(state);renderChat();
    const reply=bot.replies[Math.floor(Math.random()*bot.replies.length)];
    window.setTimeout(()=>{if(!state.chats[active])return;state.chats[active].push({from:'bot',body:reply,at:Date.now()});save(state);if(active===bot.id)renderChat()},650+Math.floor(Math.random()*850));
  }
  function addCreatorBadge(){
    const name=$('profileName');if(!name||$('firmaCreatorBadge'))return;
    if(!/^santi(ago)?(?:\s|$)/i.test((name.textContent||'').trim()))return;
    const badge=document.createElement('div');badge.id='firmaCreatorBadge';badge.textContent='✦ FUNDADOR DE FIRMA';
    name.insertAdjacentElement('afterend',badge);
  }
  function init(){
    addStyle();ensurePanel();addCreatorBadge();
    const observer=new MutationObserver(()=>{ensurePanel();addCreatorBadge()});
    const app=$('app');if(app)observer.observe(app,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
