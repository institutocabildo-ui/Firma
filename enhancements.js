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


/* FIRMA! punk collage treatment — logged-in social surfaces only; the auth/start screen and wordmark stay untouched. */
(()=>{'use strict';
 const style=document.createElement('style');
 style.textContent=`
 #homeView .composer-card{position:relative;border:1px solid #24211f!important;border-radius:13px!important;box-shadow:5px 5px 0 #ffdf35!important;background:#fff!important}
 #homeView .composer-kicker{color:#29231f!important;letter-spacing:1.5px}
 #homeView .composer-card:after{content:"";position:absolute;right:13px;top:12px;width:34px;height:10px;background:repeating-linear-gradient(135deg,#ff4c91 0 4px,#fff 4px 7px);transform:rotate(-8deg);pointer-events:none}
 #homeView .feed-heading h1{font-weight:800;letter-spacing:-1px;text-transform:none}
 #feed>.post-card{position:relative;border:1px solid #24211f!important;border-radius:12px!important;box-shadow:3px 4px 0 #24211f12!important;overflow:hidden}
 #feed>.post-card:nth-child(3n+1){border-left:5px solid #ff4c91!important}
 #feed>.post-card:nth-child(3n+2){border-left:5px solid #ffdf35!important}
 #feed>.post-card:nth-child(3n){border-left:5px solid #356bff!important}
 #feed>.post-card .posthead strong{font-weight:800}
 #feed>.post-card .post-actions .btn{border:1px solid #25211e!important;border-radius:7px!important;box-shadow:2px 2px 0 #25211e18}
 #feed>.post-card:nth-child(4n+2){background:linear-gradient(110deg,#fff 0 94%,#fff0f5 94%)!important}
 #feed>.post-card:nth-child(4n+3){background:linear-gradient(110deg,#fff 0 94%,#fff8d8 94%)!important}
 #firmaEmotePicker{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:7px 0 2px}
 #firmaEmotePicker button{border:1px solid #25211e;border-radius:7px;background:#fff;padding:5px 8px;font-size:17px;line-height:1;box-shadow:2px 2px 0 #25211e12}
 #firmaEmotePicker button:active{transform:translate(1px,1px);box-shadow:none}
 #firmaEmotePicker small{font:10px 'DM Mono',monospace;color:#827d74;margin-right:3px}
 @media(max-width:800px){#feed>.post-card{border-radius:10px!important}#firmaEmotePicker{gap:4px}}
 `;
 document.head.appendChild(style);
 function addEmotes(){
  const composer=document.querySelector('#homeView .composer-card'),input=document.getElementById('postText');
  if(!composer||!input||document.getElementById('firmaEmotePicker'))return;
  const picker=document.createElement('div');picker.id='firmaEmotePicker';picker.setAttribute('aria-label','Emotes FIRMA');
  picker.innerHTML='<small>EMOTES</small>'+[['✹','Chispa'],['☻','Sonrisa'],['⚡','Rayo'],['x_x','Caos'],['◉','Ojo'],['✷','Estrella']].map(([v,n])=>'<button type="button" title="'+n+'" aria-label="'+n+'">'+v+'</button>').join('');
  const toolbar=composer.querySelector('.composer-toolbar');if(toolbar)toolbar.insertAdjacentElement('beforebegin',picker);
  picker.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
   const start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;
   input.value=input.value.slice(0,start)+button.textContent+input.value.slice(end);
   const pos=start+button.textContent.length;input.focus();input.setSelectionRange(pos,pos);input.dispatchEvent(new Event('input',{bubbles:true}));
  }));
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addEmotes,{once:true});else addEmotes();
 const observer=new MutationObserver(addEmotes);observer.observe(document.body,{childList:true,subtree:true});
})();