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
    '.file-preview{display:flex;align-items:center;gap:12px;margin:8px 0 12px;padding:10px;border:1px solid var(--line);border-radius:6px;background:#1b1b1b;min-width:0}',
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
      types: ['image/*', 'video/mp4', 'video/webm', 'video/quicktime'],
      maxBytes: 40 * 1024 * 1024,
      status: 'postMediaStatus',
      invalid: 'Formato no compatible. Elegí una foto o un video MP4, WEBM o MOV.',
      tooLarge: 'El archivo supera los 40 MB.'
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

/* FIRMA — edición clara con color de marca personalizable */
(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'firma-brand-color';
  const saved = (() => { try { return localStorage.getItem(key); } catch (_) { return null; } })();
  const validColor = value => /^#[0-9a-f]{6}$/i.test(value || '');
  const initial = validColor(saved) && !['#f07836','#202020'].includes(saved.toLowerCase()) ? saved : '#5865e8';

  const theme = document.createElement('style');
  theme.id = 'firma-light-theme';
  theme.textContent = `
    :root{--bg:#fff;--panel:#fff;--line:#e8eaf2;--paper:#20243a;--muted:#73788c;--orange:${initial};--brand-color:${initial};color-scheme:light}
    body{background:#fff!important;color:#20243a!important}
    .top{background:rgba(255,255,255,.96)!important;border-bottom:1px solid #e7e7e7!important;backdrop-filter:blur(12px)}
    .logo,.logo b{color:var(--brand-color)!important}
    .tag,.eyebrow,.meta,.foot,.muted,.small{color:var(--muted)}
    .card{background:#fff!important;border:1px solid #e7e7e7!important;box-shadow:0 2px 12px rgba(0,0,0,.035)}
    .nav button,.btn{background:#fff!important;color:#30354d!important;border:1px solid #e0e3ee!important}
    .nav button.active,.primary{background:var(--brand-color)!important;color:#fff!important;border-color:var(--brand-color)!important;box-shadow:0 3px 10px color-mix(in srgb,var(--brand-color) 22%,transparent)}
    .field{background:#fff!important;color:#20243a!important;border:1px solid #dfe2ed!important}
    .field::placeholder{color:#999}
    .side a{color:#333!important;border-color:#eee}
    .comment,.groupitem{border-color:#eee}
    .comment strong,.authBrand{color:var(--brand-color)!important}\n    .logo{letter-spacing:-1.8px}\n    .tag{color:#85899a!important}\n    .card h1,.card h2{color:#20243a}\n    .firma-color-control{box-shadow:0 2px 8px rgba(30,40,90,.05)}
    .auth .card{box-shadow:0 18px 55px rgba(0,0,0,.08)}
    .authStatus{background:#f7f7f7!important;border-color:#ddd!important;color:#333!important}
    .bubble{background:#f0f0f0!important;color:#222}
    .bubble.mine{background:#ececec!important}
    .file-preview{background:#fafafa!important;border-color:#e5e5e5!important}
    input[type=file].field{background:#fff!important}
    input[type=file]::file-selector-button{background:#f4f4f4!important;color:#222!important;border-color:#ddd!important}
    .avatar{border-color:#e5e5e5!important;background:#f4f4f4!important}
    .firma-color-control{display:inline-flex;align-items:center;gap:8px;padding:6px 9px;border:1px solid #e3e3e3;border-radius:6px;background:#fff;color:#555;font:12px 'DM Mono',monospace}
    .firma-color-control input{width:25px;height:25px;padding:0;border:0;background:transparent;cursor:pointer}
    .firma-color-control input::-webkit-color-swatch-wrapper{padding:0}
    .firma-color-control input::-webkit-color-swatch{border:1px solid #ddd;border-radius:50%}
    @media(max-width:600px){.firma-color-control{font-size:11px;padding:5px 7px}.firma-color-control input{width:22px;height:22px}}
  `;

  theme.textContent += `
    .public-profile-hero{position:relative;overflow:hidden;margin:14px 0 22px;border:1px solid #e7e9f1;border-radius:20px;background:#fff;box-shadow:0 8px 28px rgba(25,35,70,.06)}
    .public-profile-cover{height:126px;background:linear-gradient(120deg,var(--brand-color),color-mix(in srgb,var(--brand-color) 42%,#fff));}
    .public-profile-main{position:relative;display:flex;align-items:center;gap:18px;padding:0 22px 22px;min-width:0}
    .public-profile-avatar{width:116px!important;height:116px!important;object-fit:cover;border:5px solid #fff!important;margin-top:-48px;box-shadow:0 4px 18px rgba(0,0,0,.12);flex:none}
    .public-profile-heading{min-width:0;flex:1;padding-top:12px}
    .public-profile-heading h1{margin:4px 0;font-size:clamp(24px,4vw,34px);overflow-wrap:anywhere}
    .public-profile-bio{margin:8px 0;color:#555b70;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
    .public-profile-meta{font:11px 'DM Mono',monospace;color:#85899a;letter-spacing:.2px}
    .profile-owner-tag{align-self:flex-start;margin-top:18px;padding:7px 10px;border-radius:999px;background:#f1f2ff;color:var(--brand-color);font:11px 'DM Mono',monospace}
    .profile-private-sign{align-self:center;white-space:nowrap}
    .public-posts-heading{display:flex;justify-content:space-between;align-items:end;gap:12px;margin:0 2px 12px}
    .public-posts-heading h2{font-size:22px;margin:4px 0}
    .public-post-list{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
    .public-post{overflow:hidden;padding:18px!important;margin:0!important;border-radius:16px}
    .public-post-date{font:11px 'DM Mono',monospace;color:#85899a}
    .public-post .post{margin:12px 0;line-height:1.65;overflow-wrap:anywhere}
    .public-post-media{display:block;width:100%;max-height:680px;object-fit:contain;margin:12px auto 0;border-radius:12px;background:#f5f5f7}
    .public-post-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid #ececf2;padding-top:12px;margin-top:14px}
    .profile-back{margin:0 0 4px}
    .profile-empty,.profile-loading{padding:28px 18px;text-align:center;border:1px dashed #dfe2ed;border-radius:16px;background:#fff}
    .profile-empty h2{margin:8px 0}
    .profile-empty-icon{font-size:34px;color:var(--brand-color)}
    .profile-error-actions{justify-content:center;margin-top:16px}
    @media(max-width:600px){
      .public-profile-cover{height:104px}
      .public-profile-main{padding:0 14px 16px;gap:12px;flex-wrap:wrap}
      .public-profile-avatar{width:88px!important;height:88px!important;margin-top:-38px}
      .public-profile-heading{padding-top:8px;flex:1 1 calc(100% - 108px)}
      .public-profile-heading h1{font-size:25px}
      .profile-owner-tag{position:absolute;right:14px;top:0;margin-top:12px}
      .profile-private-sign{width:100%;justify-content:center}
      .public-post{padding:14px!important}
      .public-post-media{max-height:70vh}
    }
  `;
  document.head.appendChild(theme);

  function apply(color) {
    if (!validColor(color)) return;
    root.style.setProperty('--brand-color', color);
    root.style.setProperty('--orange', color);
    const logo = document.querySelector('.logo');
    if (logo) logo.style.color = color;
    try { localStorage.setItem(key, color); } catch (_) {}
  }

  function mountPicker() {
    const nav = document.querySelector('.top .nav');
    if (!nav || document.getElementById('firmaBrandPicker')) return;
    const label = document.createElement('label');
    label.className = 'firma-color-control';
    label.id = 'firmaBrandPicker';
    label.title = 'Cambiar color de FIRMA';
    label.append(document.createTextNode('COLOR'));
    const input = document.createElement('input');
    input.type = 'color';
    input.value = initial;
    input.setAttribute('aria-label', 'Elegir color de FIRMA');
    input.addEventListener('input', () => apply(input.value));
    label.append(input);
    nav.append(label);
  }

  apply(initial);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPicker, { once: true });
  } else {
    mountPicker();
  }
})();
