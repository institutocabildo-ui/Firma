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
      types: ['image/*', 'video/*'],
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


/* FIRMA 5.1 — interface polish: hierarchy, rhythm, feedback and responsive comfort */
(()=> {
  'use strict';
  if (document.getElementById('firma-v51-polish')) return;
  const style = document.createElement('style');
  style.id = 'firma-v51-polish';
  style.textContent = `
    :root{
      --firma-ink:#263a31;--firma-moss:#65745b;--firma-clay:#d56b48;
      --firma-paper:#f3f0e8;--firma-card:#fffdf8;--firma-stroke:#e3ded2;
    }
    *{-webkit-tap-highlight-color:transparent}
    body{min-height:100vh;letter-spacing:-.01em}
    .top{z-index:40;box-shadow:0 3px 18px rgba(38,58,49,.045)}
    .topin{gap:18px}
    .logo{line-height:1;display:inline-flex;align-items:baseline}
    .tag{margin-top:5px;font-size:9px!important;letter-spacing:1.45px!important}
    .nav{align-items:center;gap:5px}
    .nav button{padding:9px 13px;font-size:12px;font-weight:600;transition:background .18s,border-color .18s,transform .18s}
    .nav button:hover,.btn:hover{transform:translateY(-1px);border-color:#c9c4b7!important}
    .nav button.active{box-shadow:0 4px 12px rgba(213,107,72,.16)!important}
    .layout{padding-bottom:60px}
    .layout>section{min-width:0}
    .card{transition:box-shadow .2s,border-color .2s}
    .card h1{line-height:1.12}
    .eyebrow{font-size:9px!important;letter-spacing:1.5px!important;font-weight:700}
    .muted{line-height:1.55}
    .btn{min-height:38px;padding:9px 14px;font-size:12px;font-weight:600;transition:transform .16s,box-shadow .16s,border-color .16s,background .16s}
    .btn:active,.nav button:active{transform:scale(.97)}
    .btn.primary{box-shadow:0 5px 14px rgba(213,107,72,.18)!important}
    button:disabled{transform:none!important;filter:saturate(.65)}
    .field{min-height:43px;padding:11px 13px;font-size:14px;transition:border-color .18s,box-shadow .18s}
    .field:focus{box-shadow:0 0 0 3px rgba(213,107,72,.09)}
    textarea.field{line-height:1.55}
    .composer-card{position:relative;overflow:hidden}
    .composer-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,#d56b48,#65745b);opacity:.85}
    .composer-kicker{font-size:9px!important;letter-spacing:1.6px!important;font-weight:700}
    #postText.composer-input{min-height:58px;height:58px;border-radius:13px!important;transition:min-height .2s,border-color .18s,background .18s}
    #postText.composer-input:focus{min-height:92px;background:#fffdf8!important}
    .composer-toolbar{flex-wrap:wrap}
    .attach-media{transition:background .18s,border-color .18s,transform .18s}
    .attach-media:hover{background:#e9eee3!important;border-color:#cbd4c2!important}
    .publish-btn{min-width:94px}
    .feed-heading{align-items:center;margin:25px 2px 13px!important}
    .feed-heading h1{font-size:clamp(21px,3vw,25px)!important}
    #feed{gap:15px!important}
    .post-card{box-shadow:0 5px 18px rgba(49,52,39,.045)!important;transition:transform .18s,box-shadow .18s}
    .post-card:hover{box-shadow:0 10px 28px rgba(49,52,39,.075)!important}
    .posthead{align-items:center}
    .posthead .avatar,.personCard .avatar{transition:transform .18s}
    .posthead .avatar:hover,.personCard .avatar:hover{transform:scale(1.04)}
    .post-card .post{font-size:15px;overflow-wrap:anywhere}
    .post-card .post-media,.post-card .post-video{border-radius:13px!important}
    .post-actions{gap:7px}
    .post-actions .btn{min-height:34px;padding:7px 11px;font-size:11px}
    .personCard{padding:14px 2px}
    .personInfo strong{font-size:14px}
    .personBio{line-height:1.45}
    .notification-item{border-radius:12px;padding:13px 10px;transition:background .18s}
    .notification-item:hover{background:rgba(101,116,91,.08)}
    .social-page-heading{margin:6px 2px 17px}
    .social-page-heading h1{font-size:clamp(24px,4vw,30px)!important}
    .public-profile-hero{box-shadow:0 8px 26px rgba(49,52,39,.055)!important}
    .public-profile-cover{position:relative}
    .public-profile-cover:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(38,58,49,.12),transparent 65%)}
    .profile-empty,.profile-loading{color:var(--firma-ink)}
    .auth{max-width:500px}
    .auth .card{padding:clamp(22px,5vw,36px)!important;border-radius:23px!important}
    .authBrand{font-size:12px;letter-spacing:1.6px}
    .auth h1{font-family:Georgia,'Times New Roman',serif!important;font-size:clamp(34px,7vw,43px)!important;letter-spacing:-1.3px!important}
    .auth .primary{min-height:48px;font-size:14px}
    .authSwitch{color:#59694e}
    .file-preview{background:#f4f2e9!important;border-color:#e3ded2!important}
    .mobile-dock{padding:7px!important}
    .mobile-dock button{min-height:47px;position:relative;transition:background .18s,color .18s}
    .mobile-dock button .dock-icon{font-size:20px!important}
    .mobile-dock button.active{font-weight:700}
    .mobile-dock button.active:after{content:"";position:absolute;bottom:2px;width:4px;height:4px;border-radius:50%;background:#d56b48}
    .notification-bell{width:40px;height:40px;border-radius:14px!important}
    .foot{font-size:9px;letter-spacing:1.4px}
    @media(min-width:801px){
      .topin{min-height:72px}
      .layout{max-width:850px;padding-top:28px}
      .card{padding:19px}
      .composer-card{padding:16px 18px!important}
      .post-card{padding:18px!important}
      .post-card .post-media,.post-card .post-video{max-height:720px}
    }
    @media(max-width:800px){
      .topin{min-height:62px!important;padding-top:7px!important;padding-bottom:7px!important}
      .logo{font-size:28px!important}
      .layout{padding-top:13px!important;padding-bottom:25px!important}
      .card{padding:14px!important}
      .composer-card{padding:13px 14px 13px 16px!important}
      .feed-heading{margin:21px 3px 12px!important}
      .post-card{padding:14px!important}
      .post-card .post-media,.post-card .post-video{border-radius:10px!important}
      .post-actions{row-gap:8px}
      .mobile-dock{left:10px!important;right:10px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important}
      .mobile-dock button{font-size:9px!important}
      .social-page-heading{align-items:flex-start}
      .social-page-heading .btn{white-space:nowrap}
      .auth{margin:5vh auto 30px}
    }
    @media(max-width:380px){
      .tag{font-size:8px!important;letter-spacing:1px!important}
      .mobile-dock{left:7px!important;right:7px!important}
      .mobile-dock button{font-size:8px!important}
      .composer-hint{display:none}
      .publish-btn{margin-left:auto}
    }
    @media(prefers-reduced-motion:reduce){
      *,*:before,*:after{scroll-behavior:auto!important;transition:none!important;animation:none!important}
    }
  `;
  document.head.appendChild(style);
})();
