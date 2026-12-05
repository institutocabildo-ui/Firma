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
    'input[type=file]::file-selector-button{margin-right:12px;padding:9px 12px;border:1px solid var(--line);border-radius:4px;background:#34312d;color:var(--paper);font:inherit;cursor:pointer}',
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
    previewFor('avatarFile', {
      types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      maxBytes: 5 * 1024 * 1024,
      status: 'profileStatus',
      invalid: 'Formato no válido. Elegí JPG, PNG, WEBP o GIF.',
      tooLarge: 'La foto supera los 5 MB. Elegí una más liviana.'
    });
    previewFor('postMedia', {
      types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime', 'video/3gpp', 'video/3gpp2', 'video/x-m4v', 'video/ogg'],
      maxBytes: 100 * 1024 * 1024,
      status: 'postMediaStatus',
      invalid: 'Formato no compatible. Elegí una foto o un video MP4, WEBM o MOV.',
      tooLarge: 'El archivo supera los 100 MB.'
    });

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
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="100%" height="100%" fill="#eef0fb"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-size="58" fill="#5865e8">' + initials.replace(/[<>&"]/g, '') + '</text></svg>';
        avatar.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
      });
    }

    document.addEventListener('error', (event) => {
      const image = event.target;
      if (image instanceof HTMLImageElement && image.classList.contains('avatar') && !image.dataset.fallbackApplied) {
        image.dataset.fallbackApplied = '1';
        image.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100%" height="100%" fill="#eef0fb"/><text x="50%" y="55%" text-anchor="middle" font-family="Arial" font-size="38" fill="#5865e8">F</text></svg>');
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

/* FIRMA! visual consistency: preserve the blue-and-white identity. */
(()=>{'use strict';const style=document.createElement('style');style.id='firma-profile-components';style.textContent=":root{--brand-color:var(--blue,#2789ff)}\n    .public-profile-hero{position:relative;overflow:hidden;margin:14px 0 22px;border:1px solid #e7e9f1;border-radius:20px;background:#fff;box-shadow:0 8px 28px rgba(25,35,70,.06)}\n    .public-profile-cover{height:126px;background:linear-gradient(120deg,var(--brand-color),color-mix(in srgb,var(--brand-color) 42%,#fff));}\n    .public-profile-main{position:relative;display:flex;align-items:center;gap:18px;padding:0 22px 22px;min-width:0}\n    .public-profile-avatar{width:116px!important;height:116px!important;object-fit:cover;border:5px solid #fff!important;margin-top:-48px;box-shadow:0 4px 18px rgba(0,0,0,.12);flex:none}\n    .public-profile-heading{min-width:0;flex:1;padding-top:12px}\n    .public-profile-heading h1{margin:4px 0;font-size:clamp(24px,4vw,34px);overflow-wrap:anywhere}\n    .public-profile-bio{margin:8px 0;color:#555b70;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}\n    .public-profile-meta{font:11px 'DM Mono',monospace;color:#85899a;letter-spacing:.2px}\n    .profile-owner-tag{align-self:flex-start;margin-top:18px;padding:7px 10px;border-radius:999px;background:#f1f2ff;color:var(--brand-color);font:11px 'DM Mono',monospace}\n    .profile-private-sign{align-self:center;white-space:nowrap}\n    .public-posts-heading{display:flex;justify-content:space-between;align-items:end;gap:12px;margin:0 2px 12px}\n    .public-posts-heading h2{font-size:22px;margin:4px 0}\n    .public-post-list{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}\n    .public-post{overflow:hidden;padding:18px!important;margin:0!important;border-radius:16px}\n    .public-post-date{font:11px 'DM Mono',monospace;color:#85899a}\n    .public-post .post{margin:12px 0;line-height:1.65;overflow-wrap:anywhere}\n    .public-post-media{display:block;width:100%;max-height:680px;object-fit:contain;margin:12px auto 0;border-radius:12px;background:#f5f5f7}\n    .public-post-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid #ececf2;padding-top:12px;margin-top:14px}\n    .profile-back{margin:0 0 4px}\n    .profile-empty,.profile-loading{padding:28px 18px;text-align:center;border:1px dashed #dfe2ed;border-radius:16px;background:#fff}\n    .profile-empty h2{margin:8px 0}\n    .profile-empty-icon{font-size:34px;color:var(--brand-color)}\n    .profile-error-actions{justify-content:center;margin-top:16px}\n    @media(max-width:600px){\n      .public-profile-cover{height:104px}\n      .public-profile-main{padding:0 14px 16px;gap:12px;flex-wrap:wrap}\n      .public-profile-avatar{width:88px!important;height:88px!important;margin-top:-38px}\n      .public-profile-heading{padding-top:8px;flex:1 1 calc(100% - 108px)}\n      .public-profile-heading h1{font-size:25px}\n      .profile-owner-tag{position:absolute;right:14px;top:0;margin-top:12px}\n      .profile-private-sign{width:100%;justify-content:center}\n      .public-post{padding:14px!important}\n      .public-post-media{max-height:70vh}\n    }\n  `;\n";document.head.appendChild(style);})();


/* FIRMA 5.0 — indie editorial identity */
(()=> {
  'use strict';
  if (document.getElementById('firma-v5-indie')) return;
  const style = document.createElement('style');
  style.id = 'firma-v5-indie';
  style.textContent = `
    :root{
      --bg:#f3f0e8;--panel:#fffdf8;--line:#e3ded2;--paper:#252b25;
      --muted:#77796d;--orange:#d56b48;--blue:#d56b48;
      --firma-ink:#263a31;--firma-moss:#65745b;--firma-cream:#f3f0e8;
    }
    html{background:var(--firma-cream);scroll-behavior:smooth}
    body{background:radial-gradient(ellipse at 8% 0%,#e7e9d9 0,transparent 36%),linear-gradient(180deg,#f8f6ef 0,#f0eee5 100%)!important;color:var(--firma-ink)!important}
    body:before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.12;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.17'/%3E%3C/svg%3E")}
    .top{background:rgba(248,246,239,.9)!important;border-bottom:1px solid #ded9cc!important;backdrop-filter:blur(18px)}
    .logo{font-family:'Space Grotesk',sans-serif;font-weight:700;letter-spacing:-2.2px;color:#263a31!important}
    .logo b{color:#d56b48!important}
    .tag,.eyebrow,.meta,.foot{color:#858474!important}
    .layout{position:relative;z-index:1;max-width:850px}
    .card{background:rgba(255,253,248,.94)!important;border:1px solid #e4dfd3!important;border-radius:19px!important;box-shadow:0 8px 26px rgba(49,52,39,.055)!important;color:#263a31!important}
    .card h1,.card h2,.card strong{color:#263a31}
    .field{background:#f8f6ef!important;border:1px solid #e1dccf!important;border-radius:13px!important;color:#263a31!important}
    .field::placeholder{color:#a19d90!important}
    .field:focus{outline:2px solid #d56b4830!important;border-color:#d56b48!important}
    .nav button,.btn{background:#fffdf8!important;border:1px solid #dfd9cc!important;color:#344238!important;border-radius:999px!important}
    .nav button.active,.primary{background:#d56b48!important;border-color:#d56b48!important;color:white!important;box-shadow:0 5px 15px #d56b4825!important}
    .composer-card{background:#fffdf8!important;border:1px solid #e4dfd3!important}
    .composer-kicker{color:#78806c!important}
    #postText.composer-input{background:#f8f6ef!important;border-color:#e7e0d4!important;color:#263a31!important}
    .attach-media{background:#f1f0e6!important;border-color:#dfe1d1!important;color:#59694e!important}
    .feed-heading h1,.social-page-heading h1{font-family:Georgia,'Times New Roman',serif!important;font-weight:600!important;letter-spacing:-.8px!important;color:#263a31!important}
    .post-card{border-radius:20px!important}
    .post-card .post{color:#30372f;line-height:1.72}
    .post-actions,.comment{border-color:#e9e4d9!important}
    .post-actions .btn{background:#f5f1e8!important;border-color:#e8dfd2!important;color:#5c674f!important}
    .avatar{border:2px solid #e7e1d6!important;background:#ebe8dd!important}
    .notification-bell{background:#fffdf8!important;border-color:#e1dccf!important;color:#344238!important}
    .notification-badge{border-color:#f8f6ef!important}
    .mobile-dock{background:rgba(255,253,248,.96)!important;border-color:#e2dccf!important;box-shadow:0 9px 30px #34372b1c!important;backdrop-filter:blur(20px)}
    .mobile-dock button{color:#858474!important}
    .mobile-dock button.active{background:#eceee3!important;color:#3d513d!important}
    .mobile-dock button.active .dock-icon{color:#d56b48!important}
    .public-profile-hero{background:#fffdf8!important;border-color:#e4dfd3!important}
    .public-profile-cover{background:linear-gradient(120deg,#65745b,#c4bda4)!important}
    .public-profile-heading h1,.public-posts-heading h2{font-family:Georgia,'Times New Roman',serif!important;color:#263a31!important}
    .public-profile-avatar{border-color:#fffdf8!important}
    .public-profile-meta,.public-post-date{color:#858474!important}
    .profile-owner-tag{background:#edf0e6!important;color:#59694e!important}
    .profile-empty,.profile-loading{background:#fffdf8!important;border-color:#dcd8cb!important}
    .signature-dialog{background:#fffdf8!important;border-color:#e2dccf!important;color:#263a31!important}
    .signature-dialog h2{color:#263a31!important}
    .signature-dialog .muted{color:#77796d!important}
    .signature-close{color:#59694e!important}
    .bubble{background:#eeece3!important;color:#30372f!important}
    .bubble.mine{background:#e8eee3!important;color:#344b35!important}
    .foot{border-color:#e4dfd3!important}
    button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid #d56b48!important;outline-offset:3px}
    @media(max-width:800px){
      body{background:#f3f0e8!important}
      .top{background:rgba(248,246,239,.94)!important}
      .mobile-dock{left:12px!important;right:12px!important;bottom:calc(9px + env(safe-area-inset-bottom))!important;border-radius:22px!important}
      .post-card{border-radius:18px!important}
    }
  `;
  document.head.appendChild(style);
})();


/* FIRMA! — perfiles temáticos de la comunidad. */
(()=> {
  'use strict';
  const people = [
    {name:'manu777',tag:'GAMING',symbol:'🎮',bio:'Indies, juegos raros y teorías que nadie pidió. Siempre tiene una recomendación.'},
    {name:'tomi.exe',tag:'SKATE & URBANO',symbol:'🛹',bio:'Spots, trucos, cultura callejera y debate eterno sobre la mejor tabla.'},
    {name:'lucasbyte',tag:'SURF & OCÉANO',symbol:'🌊',bio:'Habla de olas, playas, viajes y de cuidar el mar.'},
    {name:'juancruz.mp3',tag:'MÚSICA',symbol:'🎧',bio:'Descubre bandas, mezcla géneros y defiende discos olvidados.'}
  ];
  const css=document.createElement('style');
  css.id='firma-bot-pilot-style';
  css.textContent=`
    .firma-bot-pilot{margin-top:16px;padding:20px!important;overflow:hidden}
    .firma-bot-pilot-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}
    .firma-bot-pilot-head h2{margin:4px 0;font:600 25px Georgia,serif}
    .firma-bot-pilot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .firma-bot-person{display:flex;gap:12px;align-items:flex-start;padding:13px;border:1px solid var(--line);border-radius:15px;background:rgba(255,255,255,.52);min-width:0}
    .firma-bot-symbol{display:grid;place-items:center;width:42px;height:42px;flex:none;border-radius:13px;background:#eceee3;font-size:22px}
    .firma-bot-person strong{display:block;font-size:14px}
    .firma-bot-tag{display:inline-block;margin:3px 0 5px;font:10px 'DM Mono',monospace;letter-spacing:.5px;color:var(--orange)}
    .firma-bot-person p{margin:0;font-size:12px;line-height:1.45;color:var(--muted)}
    .firma-bot-note{margin:13px 0 0;font-size:11px;color:var(--muted);line-height:1.5}
    @media(max-width:520px){.firma-bot-pilot{padding:15px!important}.firma-bot-pilot-grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);
  function mount(){
    const view=document.getElementById('groupsView');
    if(!view||document.getElementById('firmaBotPilot'))return;
    const panel=document.createElement('section');
    panel.id='firmaBotPilot';
    panel.className='card firma-bot-pilot';
    const head=document.createElement('div');head.className='firma-bot-pilot-head';
    const title=document.createElement('div');
    title.innerHTML='<div class="eyebrow">UNIVERSO FIRMA</div><h2>La comunidad</h2><p class="small muted">Perfiles con intereses propios para descubrir gente afín.</p>';
    const badge=document.createElement('span');badge.className='profile-owner-tag';badge.textContent='COMUNIDAD';
    head.append(title,badge);
    const grid=document.createElement('div');grid.className='firma-bot-pilot-grid';
    people.forEach(person=>{
      const card=document.createElement('article');card.className='firma-bot-person';
      const symbol=document.createElement('div');symbol.className='firma-bot-symbol';symbol.textContent=person.symbol;
      const body=document.createElement('div');
      const name=document.createElement('strong');name.textContent=person.name;
      const tag=document.createElement('span');tag.className='firma-bot-tag';tag.textContent=person.tag+' · PERSONAJE AUTOMATIZADO';
      const bio=document.createElement('p');bio.textContent=person.bio;
      body.append(name,tag,bio);card.append(symbol,body);grid.append(card);
    });
    panel.append(head,grid);
    const list=document.getElementById('groupsList');
    if(list&&list.parentNode===view)list.insertAdjacentElement('afterend',panel);else view.append(panel);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  document.addEventListener('click',event=>{if(event.target.closest('[data-view="groups"]'))setTimeout(mount,0)});
})();

/* FIRMA! — dirección urbana / streetwear editorial. */
(()=>{if(document.getElementById('firma-urban-identity'))return;const s=document.createElement('style');s.id='firma-urban-identity';s.textContent="\n:root{--bg:#061326;--panel:#0b1d34;--line:#24466b;--paper:#f5f8ff;--muted:#9bb0ca;--orange:#2d8cff;--blue:#2d8cff;--urban-lime:#d7f36a}\nhtml{background:#061326}\nbody{color:var(--paper)!important;background:radial-gradient(ellipse at 82% 0%,rgba(45,140,255,.13),transparent 34%),radial-gradient(circle at 1px 1px,rgba(154,184,219,.075) 1px,transparent 1.2px),#061326!important;background-size:auto,22px 22px,auto!important}\nbody:before{content:\"\";position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.12;background:linear-gradient(115deg,transparent 0 48%,rgba(215,243,106,.08) 48.1% 48.3%,transparent 48.4% 100%)}\n.top{background:rgba(5,17,33,.94)!important;border-bottom:1px solid #24466b!important;box-shadow:0 8px 28px rgba(0,0,0,.18)}\n.topin{min-height:70px}\n.logo{position:relative;font-weight:700!important;letter-spacing:-2.4px!important;text-transform:uppercase}\n.logo b{color:#2d8cff!important}\n.logo:after{content:\"\";display:inline-block;width:7px;height:7px;margin:0 0 3px 5px;background:var(--urban-lime);transform:rotate(45deg)}\n.tag,.eyebrow,.meta,.foot{font-family:'DM Mono',monospace!important;text-transform:uppercase;letter-spacing:1.15px!important}\n.eyebrow{color:var(--urban-lime)!important}\n.nav button,.btn{border-radius:8px!important;border:1px solid #294b70!important;background:#102945!important;color:#eaf2ff!important;font-weight:600;letter-spacing:.1px;transition:background .16s,border-color .16s,transform .16s}\n.nav button:hover,.btn:hover{border-color:#5ca9ff!important;background:#16385d!important}\n.nav button.active,.primary{background:#2d8cff!important;border-color:#2d8cff!important;color:#fff!important;box-shadow:3px 3px 0 var(--urban-lime)!important}\n.card{position:relative;overflow:hidden;background:linear-gradient(145deg,rgba(14,38,66,.98),rgba(8,26,47,.98))!important;border:1px solid #24466b!important;border-radius:13px!important;box-shadow:0 12px 30px rgba(0,0,0,.2)!important}\n.card:focus-within{border-color:#3d8fe7!important}\n.field{background:#07172a!important;color:#f5f8ff!important;border:1px solid #294b70!important;border-radius:8px!important}\n.field:focus{outline:2px solid rgba(45,140,255,.35)!important;border-color:#2d8cff!important}\n.composer-card,#homeView>.card:first-child{border-top:2px solid #2d8cff!important;background:linear-gradient(125deg,#102d4c,#0a1d34)!important}\n.composer-kicker{color:var(--urban-lime)!important}\n.composer-input{font-size:16px;line-height:1.55}\n.composer-toolbar{border-top:1px solid #24466b}\n.attach-media{border-radius:8px!important}\n.feed-heading{display:flex;align-items:end;justify-content:space-between;gap:12px;padding:8px 2px 12px;border-bottom:1px solid #24466b}\n.feed-heading h1,.social-page-heading h1{font-size:clamp(27px,4vw,36px)!important;line-height:1!important;letter-spacing:-1.8px!important;text-transform:uppercase;font-weight:700!important}\n.post-card{border-radius:12px!important;border-left:3px solid #2d8cff!important;box-shadow:0 9px 24px rgba(0,0,0,.18)!important}\n.posthead{align-items:center}\n.posthead .meta{font-size:10px!important}\n.post-card .post{line-height:1.7!important}\n.post-actions{border-top:1px solid #24466b!important;padding-top:12px!important}\n.post-actions .btn{font-size:12px!important;padding:8px 11px!important}\n.comment{border-color:#24466b!important}\n.comment strong{color:#d7f36a!important}\n.avatar{border:2px solid #31577f!important}\n.profile-owner-tag,.badge{background:rgba(215,243,106,.12)!important;border:1px solid rgba(215,243,106,.35)!important;color:#d7f36a!important;border-radius:5px!important;font-family:'DM Mono',monospace!important;letter-spacing:.7px;text-transform:uppercase}\n.personCard{border-color:#24466b!important}\n.bubble{border-radius:10px!important;background:#142f4d!important}\n.bubble.mine{background:#164a7c!important}\n.mobile-dock{background:rgba(5,18,35,.97)!important;border:1px solid #31577f!important;border-radius:14px!important}\n.mobile-dock button.active{background:#143b62!important;color:#fff!important;box-shadow:inset 0 -2px 0 var(--urban-lime)}\n.mobile-dock button.active .dock-icon{color:#d7f36a!important}\n.foot{border-color:#24466b!important}\na{text-underline-offset:3px}\nbutton:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--urban-lime)!important;outline-offset:3px}\n@media(max-width:800px){.topin{min-height:60px}.card{border-radius:12px!important}.mobile-dock{left:10px!important;right:10px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;padding:7px!important}.post-card{border-left-width:2px!important}.feed-heading h1{font-size:27px!important}}\n@media(prefers-reduced-motion:reduce){*,*:before,*:after{scroll-behavior:auto!important;transition:none!important}}\n";document.head.appendChild(s)})();


/* FIRMA! — descubrimiento por afinidad, rubros y encuentros */
.affinity-hero{background:linear-gradient(125deg,#0d2b4c,#091a30)!important;border-left:3px solid #2d8cff!important}
.affinity-steps{display:flex;flex-wrap:wrap;gap:7px;margin-top:15px}
.affinity-steps span{padding:7px 9px;border:1px solid #31577f;border-radius:7px;color:#b9d9fb;font:10px 'DM Mono',monospace;letter-spacing:.45px}
.interest-filters{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.interest-chip{padding:9px 12px;border:1px solid #31577f;border-radius:999px;background:#102945;color:#d9eaff;font-size:12px}
.interest-chip.active{background:#2d8cff;border-color:#2d8cff;color:white;box-shadow:3px 3px 0 #d7f36a}
.profile-interest-filters label{display:inline-flex;align-items:center;gap:6px;padding:8px 10px;border:1px solid #31577f;border-radius:9px;background:#102945;color:#d9eaff;font-size:12px}
.profile-interest-filters input{accent-color:#2d8cff}
.affinity-results-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 2px 12px}
.affinity-person{display:flex;align-items:flex-start;gap:13px;padding:16px 2px;border-top:1px solid #24466b}
.affinity-person>.avatar{width:54px;height:54px}
.affinity-person-main{min-width:0;flex:1}
.affinity-person-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.affinity-match{padding:4px 7px;border:1px solid #6b8b36;border-radius:5px;color:#d7f36a;font:10px 'DM Mono',monospace}
.profile-interest-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.profile-interest-tags span{padding:5px 8px;border:1px solid #31577f;border-radius:6px;color:#c5dbf4;font-size:10px}
.profile-interest-tags span.common{border-color:#8cae42;background:#263a24;color:#e0f59b}
.affinity-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:11px}
.affinity-actions .btn{font-size:11px;padding:8px 10px}
.affinity-empty{padding:25px 12px;text-align:center}
@media(max-width:800px){.affinity-person{gap:10px}.affinity-person>.avatar{width:46px;height:46px}.affinity-actions .btn{flex:1}.affinity-steps span{font-size:9px}}
