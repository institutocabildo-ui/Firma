/* FIRMA! — progressive improvements; preserves the existing product and visual identity. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const style = document.createElement('style');
  style.textContent = [
    '.wrap{width:min(100% - 32px,1280px)}',
    '.layout{grid-template-columns:minmax(175px,220px) minmax(0,1fr) minmax(180px,230px);gap:20px}',
    '.card,.field{min-width:0}',
    'input[type=file].field{width:100%;padding:10px;background:#1b1b1b;border-style:dashed;cursor:pointer}',
    'input[type=file]::file-selector-button{margin-right:12px;padding:9px 12px;border:1px solid var(--line);border-radius:4px;background:#fff0e7;color:#b95e31;border:1px solid #f0dfd3;font:inherit;cursor:pointer}',
    'input[type=file]:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--orange);outline-offset:3px}',
    '.file-preview{display:flex;align-items:center;gap:12px;margin:8px 0 12px;padding:10px;border:1px solid var(--line);border-radius:12px;background:#fff8f3;min-width:0}',
    '.file-preview img,.file-preview video{width:76px;height:76px;object-fit:cover;border-radius:5px;background:#30302e;flex:none}',
    '.file-preview .file-meta{min-width:0;overflow-wrap:anywhere}',
    '.file-preview button{margin-left:auto;flex:none}',
    '.field-help{font-size:12px;color:var(--muted);margin:-3px 0 10px}',
    '.avatar{object-fit:cover}',
    '.post video{max-width:100%;max-height:520px}',
    '.post img{max-width:100%;height:auto}',
    '.personCard{gap:14px}',
    '.personCard .btn{flex:none}',
    'button:disabled{opacity:.6;cursor:wait}',
    '@media(min-width:1100px){.layout{padding-top:28px}.card{padding:18px}.post{font-size:15px}}',
    '@media(max-width:900px){.layout{grid-template-columns:1fr}.left,.right{display:none}}',
    '@media(max-width:600px){.wrap{width:100%;padding-left:12px;padding-right:12px}.topin{padding-top:10px;padding-bottom:10px}.logo{font-size:29px}.nav{gap:5px}.nav button{padding:9px 10px;font-size:13px}.card{padding:13px}.file-preview img,.file-preview video{width:60px;height:60px}.personCard{flex-wrap:wrap}.personCard .btn{margin-left:77px}}'
  ].join('\n');
  document.head.appendChild(style);

  const formatSize = (bytes) => bytes < 1024 * 1024
    ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
    : (bytes / (1024 * 1024)).toFixed(1) + ' MB';

  function announce(id, message) {
    const target = id && $(id);
    if (target) target.textContent = message;
  }

  function previewFor(inputId, options) {
    const input = $(inputId);
    if (!input || input.dataset.previewReady) return;
    input.dataset.previewReady = '1';
    const host = document.createElement('div');
    host.className = 'file-preview hidden';
    host.setAttribute('aria-live', 'polite');
    input.insertAdjacentElement('afterend', host);
    if (options.status && !$(options.status)) {
      const status = document.createElement('p');
      status.id = options.status;
      status.className = 'field-help';
      status.setAttribute('aria-live', 'polite');
      host.insertAdjacentElement('afterend', status);
    }
    let objectUrl = null;

    const clear = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      host.replaceChildren();
      host.classList.add('hidden');
    };

    input.addEventListener('change', () => {
      clear();
      const file = input.files && input.files[0];
      if (!file) return;
      const valid = options.types.some((type) => type.endsWith('/*')
        ? file.type.startsWith(type.slice(0, -1))
        : file.type === type);
      if (!valid) {
        input.value = '';
        announce(options.status, options.invalid);
        return;
      }
      if (file.size > options.maxBytes) {
        input.value = '';
        announce(options.status, options.tooLarge);
        return;
      }
      objectUrl = URL.createObjectURL(file);
      const media = document.createElement(file.type.startsWith('video/') ? 'video' : 'img');
      media.src = objectUrl;
      if (media.tagName === 'VIDEO') {
        media.controls = true;
        media.playsInline = true;
      } else {
        media.alt = 'Vista previa del archivo seleccionado';
      }
      const meta = document.createElement('div');
      meta.className = 'file-meta grow';
      const name = document.createElement('strong');
      name.textContent = file.name;
      const detail = document.createElement('div');
      detail.className = 'small muted';
      detail.textContent = formatSize(file.size);
      meta.append(name, detail);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn';
      remove.textContent = 'Quitar';
      remove.addEventListener('click', () => {
        input.value = '';
        clear();
        announce(options.status, 'Archivo quitado.');
      });
      host.append(media, meta, remove);
      host.classList.remove('hidden');
      announce(options.status, 'Archivo listo para subir.');
    });
  }

  function init() {

    const bio = $('editBio');
    if (bio && !$('bioCounter')) {
      const counter = document.createElement('div');
      counter.id = 'bioCounter';
      counter.className = 'field-help';
      counter.setAttribute('aria-live', 'polite');
      bio.insertAdjacentElement('afterend', counter);
      const update = () => {
        if (bio.value.length > 300) bio.value = bio.value.slice(0, 300);
        counter.textContent = bio.value.length + ' / 300 caracteres';
      };
      bio.maxLength = 300;
      bio.addEventListener('input', update);
      update();
    }

    const avatar = $('myAvatar');
    if (avatar) {
      avatar.addEventListener('error', () => {
        if (avatar.dataset.fallbackApplied) return;
        avatar.dataset.fallbackApplied = '1';
        const name = $('profileName')?.textContent || 'FIRMA';
        const initials = name.trim().split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase() || 'F';
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="100%" height="100%" fill="#fff0e7"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="58" fill="#d56b48">' + initials.replace(/[<>&"]/g, '') + '</text></svg>';
        avatar.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
      });
    }

    document.addEventListener('error', (event) => {
      const image = event.target;
      if (image instanceof HTMLImageElement && image.classList.contains('avatar') && !image.dataset.fallbackApplied) {
        image.dataset.fallbackApplied = '1';
        image.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="#fff0e7"/><text x="50%" y="55%" text-anchor="middle" font-family="Arial" font-size="38" fill="#d56b48">F</text></svg>');
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

/* FIRMA! — perfiles, comunidad y asistentes del muro con identidad cálida */
(()=>{'use strict';if(document.getElementById('firma-profile-components'))return;const style=document.createElement('style');style.id='firma-profile-components';style.textContent=":root{--brand-color:var(--orange,#e87942)}\n.public-profile-hero{position:relative;overflow:hidden;margin:14px 0 22px;border:1px solid #eee3d9;border-radius:20px;background:#fff;box-shadow:0 8px 28px rgba(60,42,24,.06)}\n.public-profile-cover{height:126px;background:linear-gradient(120deg,#e87942,#f3c5a7)}\n.public-profile-main{position:relative;display:flex;align-items:center;gap:18px;padding:0 22px 22px;min-width:0}\n.public-profile-avatar{width:116px!important;height:116px!important;object-fit:cover;border:5px solid #fff!important;margin-top:-48px;box-shadow:0 4px 18px rgba(0,0,0,.12);flex:none}\n.public-profile-heading{min-width:0;flex:1;padding-top:12px}\n.public-profile-heading h1{margin:4px 0;font-size:clamp(24px,4vw,34px);overflow-wrap:anywhere}\n.public-profile-bio{margin:8px 0;color:#625d55;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}\n.public-profile-meta{font:11px 'DM Mono',monospace;color:#858078;letter-spacing:.2px}\n.profile-owner-tag{align-self:flex-start;margin-top:18px;padding:7px 10px;border-radius:999px;background:#fff0e7;color:#b95e31;font:11px 'DM Mono',monospace}\n.profile-private-sign{align-self:center;white-space:nowrap}\n.public-posts-heading{display:flex;justify-content:space-between;align-items:end;gap:12px;margin:0 2px 12px}\n.public-posts-heading h2{font-size:22px;margin:4px 0}\n.public-post-list{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}\n.public-post{overflow:hidden;padding:18px!important;margin:0!important;border-radius:16px}\n.public-post-date{font:11px 'DM Mono',monospace;color:#858078}\n.public-post .post{margin:12px 0;line-height:1.65;overflow-wrap:anywhere}\n.public-post-media{display:block;width:100%;max-height:680px;object-fit:contain;margin:12px auto 0;border-radius:12px;background:#f7f5f1}\n.public-post-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid #eee8e0;padding-top:12px;margin-top:14px}\n.profile-back{margin:0 0 4px}\n.profile-empty,.profile-loading{padding:28px 18px;text-align:center;border:1px dashed #e4ddd3;border-radius:16px;background:#fff}\n.profile-empty h2{margin:8px 0}\n.profile-empty-icon{font-size:34px;color:#d56b48}\n.profile-error-actions{justify-content:center;margin-top:16px}\n@media(max-width:600px){.public-profile-cover{height:104px}.public-profile-main{padding:0 14px 16px;gap:12px;flex-wrap:wrap}.public-profile-avatar{width:88px!important;height:88px!important;margin-top:-38px}.public-profile-heading{padding-top:8px;flex:1 1 calc(100% - 108px)}.public-profile-heading h1{font-size:25px}.profile-owner-tag{position:absolute;right:14px;top:0;margin-top:12px}.profile-private-sign{width:100%;justify-content:center}.public-post{padding:14px!important}.public-post-media{max-height:70vh}}\n.firma-wall-tools{display:grid;gap:12px;margin:0 0 14px}\n.surf-community-card{background:linear-gradient(125deg,#fff8f1,#fff)!important;border-color:#f0dfd2!important}\n.wall-bot-card{background:#fff!important;border-color:#e9e3da!important}\n.wall-bot-header{display:flex;align-items:center;gap:10px;margin-bottom:8px}\n.wall-bot-avatar{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#fff0e7;font-size:22px;flex:none}\n.wall-bot-label{font:10px 'DM Mono',monospace;letter-spacing:1px;color:#b95e31}\n.wall-bot-choices{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}\n.wall-bot-choices button{border:1px solid #eee0d4;background:#fff8f3;color:#98502e;border-radius:999px;padding:7px 11px;font-size:12px}\n.wall-bot-answer{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#f8f6f2;color:#4d4a43;font-size:13px;line-height:1.55;min-height:38px}\n.surf-community-card .btn{white-space:nowrap}\n@media(min-width:700px){.firma-wall-tools{grid-template-columns:1fr 1.15fr;align-items:stretch}}";document.head.appendChild(style);})();


/* FIRMA! — muro compacto y collage punk, sin emotes genéricos. La pantalla inicial y el wordmark quedan intactos. */
(()=>{'use strict';
 const style=document.createElement('style');
 style.textContent=`
 /* Publicador: menos altura, mismas acciones */
 #homeView .composer-card{padding:12px!important;margin-bottom:12px!important;border:1px solid #24211f!important;border-radius:13px!important;box-shadow:4px 4px 0 #ffdf35!important;background:#fff!important}
 #homeView .composer-kicker{font-size:11px!important;letter-spacing:1.35px!important;margin-bottom:7px!important}
 #homeView #postText{min-height:62px!important;height:62px!important;padding:10px 12px!important;font-size:15px!important;line-height:1.35!important}
 #homeView .composer-toolbar{gap:7px!important;margin-top:7px!important}
 #homeView .composer-toolbar button,#homeView .composer-toolbar .btn{min-height:36px!important;padding:7px 11px!important}
 #homeView .composer-card:after{content:"";position:absolute;right:13px;top:12px;width:30px;height:8px;background:repeating-linear-gradient(135deg,#ff4c91 0 4px,#fff 4px 7px);transform:rotate(-8deg);pointer-events:none}
 /* Muro: que las publicaciones aparezcan antes */
 #homeView .feed-heading{margin:12px 3px 7px!important}
 #homeView .feed-heading h1{font-size:clamp(23px,5vw,30px)!important;line-height:1.08!important;letter-spacing:-.8px!important;margin:0 0 5px!important}
 #homeView .feed-heading p{font-size:13px!important;line-height:1.4!important;margin:0!important}
 #homeView #feed{display:grid;gap:9px!important}
 #homeView #feed>.post-card{position:relative;margin:0!important;padding:12px!important;border:1px solid #24211f!important;border-radius:11px!important;box-shadow:2px 3px 0 #24211e12!important;overflow:hidden}
 #homeView #feed>.post-card:nth-child(3n+1){border-left:4px solid #ff4c91!important}
 #homeView #feed>.post-card:nth-child(3n+2){border-left:4px solid #ffdf35!important}
 #homeView #feed>.post-card:nth-child(3n){border-left:4px solid #356bff!important}
 #homeView #feed>.post-card .posthead{gap:9px!important;margin-bottom:6px!important}
 #homeView #feed>.post-card .posthead .avatar{width:42px!important;height:42px!important}
 #homeView #feed>.post-card .post-content{margin:5px 0!important;line-height:1.4!important}
 #homeView #feed>.post-card .post-actions{gap:6px!important;margin-top:8px!important;padding-top:7px!important}
 #homeView #feed>.post-card .post-actions .btn{min-height:32px!important;padding:6px 9px!important;border:1px solid #25211e!important;border-radius:7px!important;box-shadow:1px 2px 0 #25211e12}
 /* Header de la sesión: ajuste leve sin tocar el acceso inicial */
 body:has(#homeView:not(.hidden)) .topin{padding-top:7px!important;padding-bottom:7px!important}
 body:has(#homeView:not(.hidden)) .logo{font-size:27px!important}
 #firmaFriendsLauncher{font-size:13px!important;padding:9px 12px!important}
 #firmaFriendsLauncher .friends-count{min-width:18px!important;height:18px!important}
 @media(max-width:600px){
  #homeView .composer-card{padding:10px!important}
  #homeView #postText{min-height:58px!important;height:58px!important}
  #homeView .feed-heading{margin-top:10px!important}
  #homeView #feed{gap:8px!important}
  #homeView #feed>.post-card{padding:10px!important}
  #homeView #feed>.post-card .posthead .avatar{width:38px!important;height:38px!important}
 }
 `;
 document.head.appendChild(style);
})();


/* FIRMA! — segunda pasada de compactación móvil: más conversación por pantalla. */
(()=>{'use strict';
 const style=document.createElement('style');
 style.id='firma-density-pass-2';
 style.textContent=`
 /* Los emotes experimentales no forman parte del publicador. */
 #firmaEmotePicker,.firma-emote-picker,.emote-picker,[data-firma-emotes]{display:none!important}
 /* Menos altura en cabecera y navegación sin tocar el acceso inicial. */
 @media(max-width:800px){
  body:has(#homeView:not(.hidden)){padding-bottom:calc(82px + env(safe-area-inset-bottom))}
  body:has(#homeView:not(.hidden)) .topin{min-height:48px!important;padding-top:4px!important;padding-bottom:4px!important}
  body:has(#homeView:not(.hidden)) .logo{font-size:25px!important;line-height:1!important}
  body:has(#homeView:not(.hidden)) .topin .btn,
  body:has(#homeView:not(.hidden)) .topin button{min-height:34px!important;padding:6px 9px!important;font-size:12px!important}
  .mobile-dock{left:8px!important;right:8px!important;bottom:calc(5px + env(safe-area-inset-bottom))!important;padding:5px!important;border-radius:22px!important}
  .mobile-dock button{min-height:54px!important;padding:6px 4px!important;font-size:10px!important;gap:3px!important}
  .mobile-dock .dock-icon{font-size:18px!important;line-height:1!important}
  #firmaFriendsLauncher{right:12px!important;bottom:calc(116px + env(safe-area-inset-bottom))!important;padding:8px 11px!important;font-size:12px!important;box-shadow:0 4px 15px #0002!important}
  #firmaChatPanel{bottom:calc(164px + env(safe-area-inset-bottom))!important;height:min(430px,calc(100dvh - 195px))!important}
  #firmaChatPanel.expanded{inset:7px 7px calc(7px + env(safe-area-inset-bottom))!important;height:auto!important}
 }
 /* Publicador y muro más apretados, pero cómodos para tocar. */
 #homeView .composer-card{margin-bottom:9px!important}
 #homeView .composer-kicker{margin-bottom:5px!important;font-size:10px!important}
 #homeView #postText{min-height:54px!important;height:54px!important;margin-bottom:6px!important;font-size:14px!important}
 #homeView .composer-toolbar{min-height:32px!important;gap:6px!important;flex-wrap:wrap!important}
 #homeView .composer-toolbar .composer-hint{display:none!important}
 #homeView .composer-toolbar button,#homeView .composer-toolbar .attach-media{min-height:32px!important;padding:6px 9px!important;font-size:11px!important}
 #homeView .feed-heading{margin:9px 2px 6px!important}
 #homeView .feed-heading p{font-size:12px!important;line-height:1.32!important}
 #homeView #feed>.post-card{padding:9px!important;margin:0!important;border-radius:10px!important}
 #homeView #feed>.post-card .posthead{margin-bottom:3px!important}
 #homeView #feed>.post-card .posthead .avatar{width:34px!important;height:34px!important}
 #homeView #feed>.post-card .post{font-size:14px!important;line-height:1.38!important;margin:4px 0!important}
 #homeView #feed>.post-card .post-actions{margin-top:6px!important;padding-top:6px!important;gap:5px!important}
 #homeView #feed>.post-card .post-actions .btn{min-height:29px!important;padding:5px 8px!important;font-size:11px!important}
 #homeView #feed>.post-card .comment{padding:6px 2px!important;font-size:12px!important}
 #homeView #feed>.post-card .post-media{max-height:360px!important;object-fit:contain!important;background:#f3f0eb!important}
 #homeView #feed>.post-card .post-video{max-height:360px!important}
 @media(min-width:801px){
  #homeView #feed{gap:10px!important}
  #homeView #feed>.post-card{padding:13px!important}
  #firmaFriendsLauncher{bottom:20px!important}
 }
 `;
 document.head.appendChild(style);
})();


/* FIRMA! — descubrir comunidades reales, sin inventar actividad. */
(()=>{'use strict';
 const style=document.createElement('style');style.id='firma-community-discovery';
 style.textContent=`
 #groupsView .group-discovery-tools{margin:8px 0 10px;padding:9px 10px;border:1px solid #e9ddd3;border-radius:10px;background:#fffaf5}
 #groupsView .group-discovery-search{align-items:center;gap:8px;margin:0 0 7px}
 #groupsView .group-discovery-search .field{margin:0;min-width:0;min-height:36px;padding:8px 10px;font-size:13px}
 #groupsView .group-discovery-search #groupDiscoveryCount{white-space:nowrap;font-size:10px}
 #groupsView .group-discovery-filters{display:flex;gap:5px;overflow-x:auto;padding:1px 0 3px;scrollbar-width:none}
 #groupsView .group-discovery-filters::-webkit-scrollbar{display:none}
 #groupsView .group-discovery-filters button{flex:0 0 auto;border:1px solid #e7d8ce;border-radius:20px;background:#fff;color:#74513e;padding:5px 9px;font-size:10px}
 #groupsView .group-discovery-filters button.active{background:#24211f;color:#fff;border-color:#24211f}
 #groupsView #groupsList{padding:10px!important}
 #groupsView #groupsList .groupitem{padding:9px 2px;border-bottom:1px solid #eee4dc}
 #groupsView #groupsList .groupitem:last-of-type{border-bottom:0}
 #groupsView #groupsList .group-discovery-meta{font-size:10px;color:#a18d80;margin-top:3px}
 #groupsView #groupsList .groupitem[hidden]{display:none!important}
 @media(max-width:800px){#groupsView .card{padding:11px!important}#groupsView h1{font-size:22px!important;margin:4px 0}#groupsView .group-discovery-tools{margin:6px 0 8px;padding:8px}}
 `;
 document.head.appendChild(style);
})();


/* FIRMA! — acciones que convierten publicaciones en encuentros y colaboraciones. */
(()=>{
 const init=()=>{
  const templates={
   plan:{text:'Quiero armar un plan.\n\nQué propongo:\nCuándo y dónde:\nQuiénes se suman:',placeholder:'Contá tu plan y dejá que otros se sumen…'},
   team:{text:'Estoy buscando equipo para una idea.\n\nQué quiero hacer:\nQué perfiles necesito:\nCómo participar:',placeholder:'Contá qué estás armando y a quién te gustaría encontrar…'},
   exchange:{text:'Propongo un intercambio de habilidades.\n\nPuedo aportar:\nMe gustaría aprender:',placeholder:'Compartí lo que sabés y lo que te gustaría aprender…'},
   project:{text:'Quiero mostrar algo en lo que estoy trabajando.\n\nMi proyecto:\nEn qué etapa está:\nQué devolución o ayuda busco:',placeholder:'Mostrá tu proyecto y contá qué tipo de aporte te serviría…'}
  };
  const input=document.getElementById('postText');
  if(!input||input.dataset.firmaActionsReady)return;
  input.dataset.firmaActionsReady='1';
  document.querySelectorAll('[data-firma-template]').forEach(button=>button.addEventListener('click',()=>{
   const item=templates[button.dataset.firmaTemplate];if(!item)return;
   const current=input.value.trim();
   if(current&&!window.confirm('¿Reemplazar el texto actual por esta estructura?'))return;
   input.value=item.text;input.placeholder=item.placeholder;
   const type=document.getElementById('postType');if(type)type.value='note';
   input.focus();input.setSelectionRange(input.value.length,input.value.length);
   input.dispatchEvent(new Event('input',{bubbles:true}));
   document.getElementById('postUploadStatus')?.replaceChildren();
   document.querySelectorAll('[data-firma-template]').forEach(x=>x.classList.toggle('selected',x===button));
  }));
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


/* FIRMA! — atajos de participación, sin convertir el muro en un formulario. */
(()=>{'use strict';
 const style=document.createElement('style');style.id='firma-action-starters-style';
 style.textContent=`
 #homeView .firma-action-starters{display:flex;align-items:center;gap:5px;overflow-x:auto;padding:1px 0 7px;margin:0 0 5px;scrollbar-width:none}
 #homeView .firma-action-starters::-webkit-scrollbar{display:none}
 #homeView .firma-action-label{flex:0 0 auto;font-size:9px;font-weight:800;letter-spacing:1px;color:#a17c67;margin-right:2px}
 #homeView .firma-action-starters button{flex:0 0 auto;border:1px solid #e7d8ce;background:#fffaf5;color:#674b3b;border-radius:16px;padding:5px 8px;font-size:10px;line-height:1.2}
 #homeView .firma-action-starters button.selected{background:#272321;color:#fff;border-color:#272321}
 @media(max-width:800px){#homeView .firma-action-starters{margin-bottom:3px;padding-bottom:5px}#homeView .firma-action-starters button{font-size:10px;padding:6px 9px}}
 `;
 document.head.appendChild(style);
})();


/* FIRMA! — papelera urbana: capas de papel, flyers y textura de skate-zine.
   Solo se aplica dentro de la app autenticada; la pantalla de acceso y el logo quedan intactos. */
(()=>{'use strict';
 if(document.getElementById('firma-paper-zine-skin'))return;
 const style=document.createElement('style');style.id='firma-paper-zine-skin';
 style.textContent=`
 body:has(#homeView:not(.hidden)){
   background-color:#d9d2c7!important;
   background-image:
     radial-gradient(ellipse at 12% 16%,rgba(255,255,255,.72) 0 2%,transparent 24%),
     radial-gradient(ellipse at 88% 38%,rgba(255,255,255,.55) 0 1%,transparent 22%),
     repeating-linear-gradient(0deg,rgba(65,48,34,.025) 0 1px,transparent 1px 4px),
     repeating-linear-gradient(90deg,rgba(65,48,34,.018) 0 1px,transparent 1px 5px),
     linear-gradient(135deg,#e9e2d7 0%,#d4cabe 48%,#e7dfd4 100%)!important;
   background-attachment:fixed!important;
 }
 body:has(#homeView:not(.hidden)) .wrap{position:relative;isolation:isolate}
 body:has(#homeView:not(.hidden)) .wrap:before,
 body:has(#homeView:not(.hidden)) .wrap:after{
   content:"";position:fixed;z-index:-1;pointer-events:none;opacity:.9;
   box-shadow:3px 5px 0 rgba(35,29,24,.14),0 12px 28px rgba(35,29,24,.08);
 }
 body:has(#homeView:not(.hidden)) .wrap:before{
   width:190px;height:255px;left:max(12px,calc((100vw - 1320px)/2));
   top:155px;transform:rotate(-7deg);
   background:
     linear-gradient(145deg,transparent 0 72%,rgba(0,0,0,.08) 72.3%,transparent 73%),
     repeating-linear-gradient(0deg,transparent 0 21px,rgba(30,30,30,.07) 21px 22px),
     linear-gradient(135deg,#f7f1e7,#e9dfd0);
   clip-path:polygon(0 0,100% 2%,98% 97%,93% 100%,0 96%);
 }
 body:has(#homeView:not(.hidden)) .wrap:after{
   width:155px;height:205px;right:max(15px,calc((100vw - 1320px)/2));
   top:310px;transform:rotate(6deg);
   background:
     radial-gradient(circle at 25% 25%,#25211e 0 2px,transparent 2.5px),
     repeating-linear-gradient(135deg,transparent 0 9px,rgba(37,33,30,.08) 9px 10px),
     linear-gradient(145deg,#ffdf35,#f4c82c);
   clip-path:polygon(4% 0,100% 4%,96% 100%,0 96%);
 }
 body:has(#homeView:not(.hidden)) .layout{position:relative;background:transparent!important}
 body:has(#homeView:not(.hidden)) .card,
 body:has(#homeView:not(.hidden)) .field,
 body:has(#homeView:not(.hidden)) .group-discovery-tools{
   background-color:#faf7f0!important;
   background-image:repeating-linear-gradient(0deg,rgba(75,58,42,.018) 0 1px,transparent 1px 5px)!important;
   border-color:#292521!important;
   box-shadow:3px 4px 0 rgba(36,31,27,.13)!important;
   border-radius:5px!important;
 }
 body:has(#homeView:not(.hidden)) #homeView .composer-card{
   background-color:#fffdf7!important;transform:rotate(-.25deg);
   box-shadow:5px 6px 0 #ffdf35!important;
 }
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(4n+1){transform:rotate(-.18deg)}
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(4n+3){transform:rotate(.16deg)}
 body:has(#homeView:not(.hidden)) .nav button,
 body:has(#homeView:not(.hidden)) .mobile-dock{
   border:1px solid #292521!important;
   box-shadow:2px 3px 0 rgba(36,31,27,.2)!important;
 }
 body:has(#homeView:not(.hidden)) .nav button.active{
   background:#ffdf35!important;color:#211e1b!important;border-color:#211e1b!important;
 }
 body:has(#homeView:not(.hidden)) .mobile-dock{
   background:#f7f1e7!important;
   background-image:repeating-linear-gradient(0deg,rgba(75,58,42,.025) 0 1px,transparent 1px 5px)!important;
 }
 body:has(#homeView:not(.hidden)) .firma-action-starters button{
   border:1px solid #292521!important;border-radius:3px!important;
   box-shadow:2px 2px 0 rgba(36,31,27,.15);transform:rotate(-1deg);
 }
 body:has(#homeView:not(.hidden)) .firma-action-starters button:nth-child(even){transform:rotate(1deg)}
 @media(max-width:900px){
   body:has(#homeView:not(.hidden)) .wrap:before{width:90px;height:130px;left:-35px;top:180px;opacity:.52}
   body:has(#homeView:not(.hidden)) .wrap:after{width:82px;height:118px;right:-30px;top:390px;opacity:.48}
 }
 @media(prefers-reduced-motion:no-preference){
   body:has(#homeView:not(.hidden)) #homeView .composer-card{transition:transform .18s ease}
   body:has(#homeView:not(.hidden)) #homeView .composer-card:focus-within{transform:rotate(0deg) translateY(-1px)}
 }
 `;
 document.head.appendChild(style);
})();


/* FIRMA 2.0 — color explosion: skate-zine, stickers, flyers and profile polish. */
(()=>{'use strict';
 if(document.getElementById('firma-20-color-layer'))return;
 const style=document.createElement('style');style.id='firma-20-color-layer';
 style.textContent=`
 :root{
  --firma-ink:#211d1b;--firma-paper:#fff9ed;--firma-pink:#ff3f91;
  --firma-yellow:#ffe12f;--firma-blue:#315cff;--firma-orange:#ff7138;
  --firma-teal:#21b9a7;--firma-purple:#9a63ff;
 }
 body:has(#homeView:not(.hidden)){
  background-color:#e9dfd0!important;
  background-image:
   radial-gradient(ellipse at 8% 8%,#ffb4d4 0,transparent 22%),
   radial-gradient(ellipse at 94% 19%,#ffe66b 0,transparent 20%),
   radial-gradient(ellipse at 4% 78%,#9de8dc 0,transparent 23%),
   radial-gradient(ellipse at 98% 88%,#b8c5ff 0,transparent 22%),
   repeating-linear-gradient(0deg,#32261b08 0 1px,transparent 1px 4px),
   linear-gradient(135deg,#f2e8d9,#ded2c3)!important;
 }
 body:has(#homeView:not(.hidden)) .top{
  background:rgba(255,249,237,.94)!important;border-bottom:2px solid var(--firma-ink)!important;
  box-shadow:0 4px 0 #ff3f91!important;
 }
 body:has(#homeView:not(.hidden)) .logo{color:var(--firma-ink)!important}
 body:has(#homeView:not(.hidden)) .logo b{color:var(--firma-pink)!important}
 body:has(#homeView:not(.hidden)) .card{
  background-color:var(--firma-paper)!important;border:1.5px solid var(--firma-ink)!important;
  box-shadow:4px 5px 0 #211d1b22!important;color:var(--firma-ink)!important;
 }
 body:has(#homeView:not(.hidden)) .card h1,
 body:has(#homeView:not(.hidden)) .card h2{color:var(--firma-ink)!important}
 body:has(#homeView:not(.hidden)) .field{
  background:#fffefa!important;border:1.5px solid #332a24!important;color:#211d1b!important;
  box-shadow:2px 2px 0 #211d1b14!important;
 }
 body:has(#homeView:not(.hidden)) .nav button,
 body:has(#homeView:not(.hidden)) .btn{
  border:1.5px solid var(--firma-ink)!important;border-radius:5px!important;
  box-shadow:2px 3px 0 #211d1b24!important;font-weight:700;
 }
 body:has(#homeView:not(.hidden)) .nav button.active,
 body:has(#homeView:not(.hidden)) .primary{
  background:var(--firma-yellow)!important;color:var(--firma-ink)!important;
  border-color:var(--firma-ink)!important;box-shadow:3px 3px 0 var(--firma-pink)!important;
 }
 body:has(#homeView:not(.hidden)) #homeView .composer-card{
  background:linear-gradient(110deg,#fffdf4 0 76%,#ffe1ee 76% 100%)!important;
  border:2px solid var(--firma-ink)!important;box-shadow:6px 7px 0 var(--firma-blue)!important;
 }
 body:has(#homeView:not(.hidden)) #homeView .composer-kicker{color:#a22c68!important}
 body:has(#homeView:not(.hidden)) #homeView .firma-action-label{color:#a22c68!important}
 body:has(#homeView:not(.hidden)) #homeView .firma-action-starters button{
  background:#fff!important;border:1.5px solid var(--firma-ink)!important;
  box-shadow:2px 2px 0 var(--firma-yellow)!important;color:var(--firma-ink)!important;
 }
 body:has(#homeView:not(.hidden)) #homeView .firma-action-starters button:nth-of-type(2n){
  background:#e9eaff!important;box-shadow:2px 2px 0 var(--firma-pink)!important;
 }
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card{
  background:#fffdf6!important;border:1.5px solid var(--firma-ink)!important;
  border-left-width:7px!important;box-shadow:3px 4px 0 #211d1b1c!important;
 }
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(4n+1){border-left-color:var(--firma-pink)!important}
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(4n+2){border-left-color:var(--firma-yellow)!important}
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(4n+3){border-left-color:var(--firma-blue)!important}
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(4n){border-left-color:var(--firma-teal)!important}
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(odd){transform:rotate(-.12deg)}
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card:nth-child(even){transform:rotate(.12deg)}
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card .post-actions .btn{
  background:#fff!important;border:1.5px solid var(--firma-ink)!important;
 }
 body:has(#homeView:not(.hidden)) #homeView #feed>.post-card .post-actions .btn:first-child{
  background:#fff0f7!important;
 }
 body:has(#homeView:not(.hidden)) .mobile-dock{
  background:#fff9ed!important;border:2px solid var(--firma-ink)!important;
  box-shadow:4px 5px 0 var(--firma-pink)!important;
 }
 body:has(#homeView:not(.hidden)) .mobile-dock button.active{
  background:var(--firma-yellow)!important;color:var(--firma-ink)!important;
 }
 body:has(#homeView:not(.hidden)) .mobile-dock button.active .dock-icon{color:var(--firma-pink)!important}
 /* La misma identidad llega al perfil público y al editor. */
 #publicProfileView .card,#spaceView .card{
  background:#fff9ed!important;border:1.5px solid #211d1b!important;
  box-shadow:4px 5px 0 #315cff30!important;color:#211d1b!important;
 }
 #publicProfileView .public-profile-cover{
  background:
   linear-gradient(130deg,transparent 0 22%,#ffe12f 22% 38%,transparent 38% 48%,#ff3f91 48% 66%,transparent 66%),
   repeating-linear-gradient(135deg,#315cff 0 14px,#9a63ff 14px 28px,#21b9a7 28px 42px)!important;
  border-bottom:2px solid #211d1b;
 }
 #publicProfileView .public-profile-hero{border:2px solid #211d1b!important;border-radius:5px!important;box-shadow:5px 6px 0 #ff3f91!important}
 #publicProfileView .public-profile-avatar{border:4px solid #fff9ed!important;box-shadow:0 0 0 2px #211d1b!important}
 #publicProfileView .public-post{
  border:1.5px solid #211d1b!important;border-radius:5px!important;
  box-shadow:3px 4px 0 #ffe12f!important;background:#fffdf6!important;
 }
 #publicProfileView .public-post:nth-child(3n){box-shadow:3px 4px 0 #21b9a7!important}
 #publicProfileView .public-post:nth-child(3n+2){box-shadow:3px 4px 0 #ff3f91!important}
 #publicProfileView .profile-back{background:#e9eaff!important}
 #spaceView .field{background:#fff!important;color:#211d1b!important;border:1.5px solid #211d1b!important}
 #spaceView .primary{background:#ffe12f!important;color:#211d1b!important}
 @media(max-width:800px){
  body:has(#homeView:not(.hidden)){background-attachment:scroll!important}
  body:has(#homeView:not(.hidden)) #homeView #feed>.post-card{transform:none!important}
  #publicProfileView .public-profile-cover{height:116px!important}
 }
 `;
 document.head.appendChild(style);
})();


/* FIRMA 2.1 — vintage social UX with contemporary interaction affordances.
   Additive presentation only: no schema, auth, chat or data mutation. */
(()=>{'use strict';
 if(document.getElementById('firma-vintage-modern-21'))return;
 const css=document.createElement('style');css.id='firma-vintage-modern-21';
 css.textContent=`
 :root{
  --fv-ink:#211d1b;--fv-paper:#fff9ed;--fv-pink:#ff3f91;--fv-yellow:#ffe12f;
  --fv-blue:#315cff;--fv-teal:#21b9a7;--fv-orange:#ff7138;--fv-violet:#9a63ff;
 }
 /* Navegación con la familiaridad de los portales sociales clásicos. */
 body:has(#homeView:not(.hidden)) .nav,
 body:has(#homeView:not(.hidden)) .sidebar{
  background:rgba(255,249,237,.94)!important;border:1.5px solid var(--fv-ink)!important;
  box-shadow:4px 5px 0 rgba(255,63,145,.28)!important;border-radius:6px!important;
 }
 body:has(#homeView:not(.hidden)) .nav button{
  min-height:40px!important;text-align:left!important;transition:transform .14s ease,box-shadow .14s ease!important;
 }
 body:has(#homeView:not(.hidden)) .nav button:hover{
  transform:translate(2px,-1px) rotate(-.5deg)!important;box-shadow:3px 4px 0 var(--fv-pink)!important;
 }
 /* Tarjetas de perfiles y directorios: aspecto de fichas/álbum de comunidad. */
 #publicProfileView .public-profile-hero,
 #spaceView .profile-card,
 #contactsView .contact-card,
 #groupsView .group-card,
 #groupsView .community-card{
  background:#fff9ed!important;border:1.5px solid var(--fv-ink)!important;
  border-radius:5px!important;box-shadow:4px 4px 0 rgba(49,92,255,.22)!important;
 }
 #publicProfileView button,#spaceView button,#contactsView button,#groupsView button{
  transition:transform .14s ease,box-shadow .14s ease!important;
 }
 #publicProfileView button:hover,#spaceView button:hover,#contactsView button:hover,#groupsView button:hover{
  transform:translateY(-1px)!important;box-shadow:2px 3px 0 rgba(255,63,145,.35)!important;
 }
 /* Barra de actividad: estados visuales de app moderna, sin convertirla en feed algorítmico. */
 #homeView .firma-action-starters{scrollbar-width:thin;scrollbar-color:#ff3f91 #f5eadb}
 #homeView .firma-action-starters button{white-space:nowrap!important}
 #homeView #feed img{max-width:100%;object-fit:cover}
 /* Chat actual: lo conservamos y lo hacemos sentir parte del mismo sistema. */
 .firma-mini-chat,.mini-chat-panel,#miniChatPanel{
  border:1.5px solid var(--fv-ink)!important;border-radius:7px!important;
  box-shadow:5px 6px 0 rgba(255,63,145,.32)!important;
  background:#fff9ed!important;
 }
 .firma-mini-chat button,.mini-chat-panel button,#miniChatPanel button{
  border-radius:4px!important;
 }
 /* Feedback de interacción: foco visible, accesible, sin animación excesiva. */
 body:has(#homeView:not(.hidden)) button:focus-visible,
 body:has(#homeView:not(.hidden)) a:focus-visible,
 body:has(#homeView:not(.hidden)) input:focus-visible,
 body:has(#homeView:not(.hidden)) textarea:focus-visible{
  outline:3px solid var(--fv-blue)!important;outline-offset:2px!important;
 }
 @media(prefers-reduced-motion:reduce){
  body:has(#homeView:not(.hidden)) *,#publicProfileView *,#groupsView *,#contactsView *{
   scroll-behavior:auto!important;transition:none!important;animation:none!important;
  }
 }
 `;
 document.head.appendChild(css);
})();


/* FIRMA OS 2007/2026 — desktop social inside a modern phone. */
(()=>{'use strict';
 if(document.getElementById('firma-os-hybrid-22'))return;
 const style=document.createElement('style');style.id='firma-os-hybrid-22';
 style.textContent=`
 :root{
  --os-ink:#17243a;--os-paper:#fffdf6;--os-blue:#2868c7;--os-blue-dark:#17478f;
  --os-pink:#ff4f9a;--os-yellow:#ffdf43;--os-teal:#20b9ad;--os-border:#6b83a8;
 }
 /* Marco de aplicación: cromado de ventana clásico, con una paleta más viva. */
 body:has(#app:not(.hidden)){background:
  radial-gradient(ellipse at 8% 8%,#ffb9d7 0,transparent 25%),
  radial-gradient(ellipse at 92% 12%,#ffe66d 0,transparent 24%),
  radial-gradient(ellipse at 10% 92%,#9de8dc 0,transparent 25%),
  linear-gradient(135deg,#dbe7f8,#eee5d8)!important;color:var(--os-ink)!important}
 body:has(#app:not(.hidden)) .top{
  background:linear-gradient(180deg,#f9fcff 0%,#dce9fb 100%)!important;
  border-bottom:2px solid #7896c1!important;box-shadow:0 3px 0 #ff4f9a!important;
 }
 body:has(#app:not(.hidden)) .topin{min-height:58px!important}
 body:has(#app:not(.hidden)) .logo{font-family:'Space Grotesk',sans-serif!important;color:#17335f!important;text-shadow:1px 1px #fff}
 body:has(#app:not(.hidden)) .logo b{color:var(--os-pink)!important}
 body:has(#app:not(.hidden)) .nav{gap:5px!important}
 body:has(#app:not(.hidden)) .nav button,
 body:has(#app:not(.hidden)) .btn{
  border:1px solid #6f89ae!important;border-radius:4px!important;
  background:linear-gradient(#fff,#e8f0fb)!important;color:#203b62!important;
  box-shadow:inset 0 1px #fff,1px 2px 0 #7890b2!important;
  font-weight:700!important;
 }
 body:has(#app:not(.hidden)) .nav button.active,
 body:has(#app:not(.hidden)) .primary{
  background:linear-gradient(#ffef88,#ffce36)!important;color:#202b42!important;
  border-color:#9c7420!important;box-shadow:inset 0 1px #fff8cf,2px 2px 0 var(--os-pink)!important;
 }
 body:has(#app:not(.hidden)) .card{
  background:var(--os-paper)!important;border:1px solid #8196b4!important;
  border-radius:6px!important;box-shadow:3px 4px 0 rgba(34,65,112,.16)!important;
  color:var(--os-ink)!important;
 }
 body:has(#app:not(.hidden)) .field{
  background:#fff!important;color:#1e2e47!important;border:1px solid #8ba0bf!important;
  border-radius:4px!important;box-shadow:inset 1px 1px 2px #203b6214!important;
 }
 body:has(#app:not(.hidden)) .field:focus{outline:2px solid #3478db55!important;border-color:#2868c7!important}
 body:has(#app:not(.hidden)) .eyebrow{color:#466a9e!important}
 /* Ventanas con barra de título, como un escritorio social. */
 #homeView:before,#groupsView:before,#peopleView:before,#notificationsView:before,
 #spaceView:before,#publicProfileView:before{
  display:flex;align-items:center;min-height:30px;padding:5px 10px;margin:0 0 12px;
  border:1px solid #526f9c;border-radius:4px;
  background:linear-gradient(90deg,#2359a6,#4c8bd7 72%,#78b8ec);
  color:#fff;font:700 11px 'DM Mono',monospace;letter-spacing:.6px;
  box-shadow:inset 0 1px #ffffff66,2px 2px 0 #ff4f9a55;
 }
 #homeView:before{content:'FIRMA OS  /  MI MURO'}
 #groupsView:before{content:'FIRMA OS  /  COMUNIDADES'}
 #peopleView:before{content:'FIRMA OS  /  PERSONAS Y CONTACTOS'}
 #notificationsView:before{content:'FIRMA OS  /  CENTRO DE ACTIVIDAD'}
 #spaceView:before{content:'FIRMA OS  /  CONFIGURACIÓN DE PERFIL'}
 #publicProfileView:before{content:'FIRMA OS  /  ESPACIO PERSONAL'}
 /* Perfil: jerarquía clara, identidad visible y controles fáciles de tocar. */
 #publicProfileView>.card,#spaceView>.card{
  background:#fffdf6!important;border:1.5px solid #526f9c!important;
  border-radius:6px!important;box-shadow:4px 5px 0 #2868c733!important;
  padding:14px!important;
 }
 #publicProfileView .public-profile-hero{
  overflow:hidden!important;border:1.5px solid #244b82!important;border-radius:6px!important;
  background:#fffdf6!important;box-shadow:4px 5px 0 #ff4f9a55!important;
 }
 #publicProfileView .public-profile-cover{
  min-height:142px!important;border-bottom:2px solid #244b82!important;
  background:
   radial-gradient(circle at 18% 45%,#ffdf43 0 9%,transparent 9.5%),
   radial-gradient(circle at 78% 25%,#20b9ad 0 13%,transparent 13.5%),
   linear-gradient(115deg,#2868c7 0 34%,#8c6be8 34% 60%,#ff4f9a 60% 78%,#ff9a48 78%)!important;
 }
 #publicProfileView .public-profile-main{
  display:flex!important;align-items:flex-end!important;gap:14px!important;flex-wrap:wrap!important;
  padding:0 15px 16px!important;
 }
 #publicProfileView .public-profile-avatar{
  width:clamp(86px,22vw,124px)!important;height:clamp(86px,22vw,124px)!important;
  object-fit:cover!important;border:4px solid #fffdf6!important;
  box-shadow:0 0 0 2px #244b82,4px 4px 0 #ff4f9a!important;
  margin-top:-34px!important;
 }
 #publicProfileView .public-profile-heading{flex:1;min-width:150px!important}
 #publicProfileView .public-profile-heading h1{font-size:clamp(23px,5vw,32px)!important;line-height:1.08!important;margin:5px 0!important;color:#183b70!important}
 #publicProfileView .public-profile-bio{font-size:14px!important;line-height:1.5!important;color:#43536c!important}
 #publicProfileView .public-profile-meta{font:11px 'DM Mono',monospace!important;color:#607594!important}
 #publicProfileView .public-posts-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:20px 2px 10px}
 #publicProfileView .public-posts-heading h2{color:#183b70!important}
 #publicProfileView .public-post-list{display:grid;gap:12px}
 #publicProfileView .public-post{
  background:#fff!important;border:1px solid #8da1bf!important;border-radius:5px!important;
  box-shadow:3px 3px 0 #ffdf4355!important;padding:13px!important;
 }
 #publicProfileView .public-post:nth-child(3n+2){box-shadow:3px 3px 0 #20b9ad55!important}
 #publicProfileView .public-post:nth-child(3n){box-shadow:3px 3px 0 #ff4f9a55!important}
 #publicProfileView .public-post-media{width:100%!important;max-height:65vh!important;object-fit:contain!important;background:#e9eef8!important;border:1px solid #d1dced!important}
 #publicProfileView .profile-back{margin-bottom:12px!important}
 #spaceView .avatar.large{width:100px!important;height:100px!important;border:3px solid #fff!important;box-shadow:0 0 0 2px #2868c7,4px 4px 0 #ff4f9a!important}
 #spaceView label{display:block;margin:12px 0 5px!important;color:#49658d!important;font-weight:700!important}
 #spaceView #saveProfile{min-height:44px!important}
 #spaceView #profileStatus{padding:8px 0!important;line-height:1.45!important}
 #spaceView #myPosts{display:grid;gap:9px}
 /* Centro de actividad en vez de campana: una chispa/indicador social. */
 .notification-bell{border:1px solid #6f89ae!important;border-radius:5px!important;
  background:linear-gradient(#fff,#e8f0fb)!important;color:#2359a6!important;
  box-shadow:inset 0 1px #fff,2px 2px 0 #ff4f9a55!important}
 .notification-badge{background:#ff4f9a!important;border-color:#fff!important}
 .notification-item{border-bottom:1px solid #d9e3f1!important;color:#203b62!important}
 .notification-item.unread{background:#fff2c6!important}
 .notification-item .avatar{border:2px solid #6f89ae!important}
 /* Barra inferior: taskbar de bolsillo, no una cápsula flotante. */
 @media(max-width:800px){
  body:has(#app:not(.hidden)){padding-bottom:calc(78px + env(safe-area-inset-bottom))!important}
  body:has(#app:not(.hidden)) .topin{min-height:54px!important;gap:7px!important}
  body:has(#app:not(.hidden)) .mobile-dock{
   left:0!important;right:0!important;bottom:0!important;
   padding:6px 5px calc(6px + env(safe-area-inset-bottom))!important;
   border:1px solid #627fa9!important;border-bottom:0!important;border-radius:7px 7px 0 0!important;
   background:linear-gradient(180deg,#eaf2ff,#cbdcf4)!important;
   box-shadow:0 -3px 0 #ff4f9a,0 -8px 22px #18365b22!important;
   grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px!important;
   backdrop-filter:blur(14px)!important;
  }
  body:has(#app:not(.hidden)) .mobile-dock button{
   min-height:48px!important;padding:5px 2px!important;border:1px solid transparent!important;
   border-radius:4px!important;color:#294a78!important;font-size:10px!important;
   font-weight:700!important;gap:2px!important;
  }
  body:has(#app:not(.hidden)) .mobile-dock button.active{
   background:linear-gradient(#fff2a6,#ffdc54)!important;border:1px solid #9c7420!important;
   box-shadow:inset 0 1px #fff,2px 2px 0 #ff4f9a!important;color:#1d3150!important;
  }
  body:has(#app:not(.hidden)) .mobile-dock button .dock-icon{font-size:20px!important;line-height:1.1!important}
  body:has(#app:not(.hidden)) .card{padding:12px!important}
  #publicProfileView .public-profile-cover{min-height:112px!important}
  #publicProfileView .public-profile-main{padding:0 11px 13px!important;gap:10px!important}
  #publicProfileView .public-profile-avatar{margin-top:-27px!important}
  #publicProfileView .public-profile-main>.row{width:100%!important}
  #publicProfileView .public-profile-main>button{min-height:40px!important}
  #publicProfileView .public-post{padding:11px!important}
  #spaceView .row{align-items:center!important}
 }
 @media(prefers-reduced-motion:no-preference){
  body:has(#app:not(.hidden)) .btn,body:has(#app:not(.hidden)) .nav button{transition:transform .12s ease,box-shadow .12s ease!important}
  body:has(#app:not(.hidden)) .btn:active,body:has(#app:not(.hidden)) .nav button:active{transform:translateY(1px)!important}
 }
 @media(prefers-reduced-motion:reduce){body:has(#app:not(.hidden)) *{transition:none!important;animation:none!important}}
 `;
 document.head.appendChild(style);
})(); 
