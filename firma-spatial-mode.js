/* FIRMA · selector de apariencia dentro de la misma aplicación */
(()=>{'use strict';
 const KEY='firma-appearance-mode';
 const toggles=()=>Array.from(document.querySelectorAll('[data-firma-mode-toggle]'));
 let mode='classic';
 try{mode=localStorage.getItem(KEY)==='spatial'?'spatial':'classic'}catch(_){}
 function applyMode(next){
  mode=next==='spatial'?'spatial':'classic';
  document.body.classList.toggle('firma-spatial-mode',mode==='spatial');
  toggles().forEach(button=>{
   const label=mode==='spatial'?'Modo clásico':'Modo espacial';
   const icon=button.querySelector('.dock-icon');
   if(icon){let text=button.querySelector('[data-mode-label]')||Array.from(button.children).find(child=>child!==icon&&child.tagName==='SPAN');if(!text){text=document.createElement('span');button.appendChild(text)}text.dataset.modeLabel='true';text.textContent=label;}
   else button.textContent=(mode==='spatial'?'◈ ':'✳ ')+label;
   button.setAttribute('aria-pressed',String(mode==='spatial'));
   button.setAttribute('aria-label',mode==='spatial'?'Volver al modo clásico':'Activar modo espacial');
   button.title=mode==='spatial'?'Volver a la apariencia clásica':'Activar la apariencia espacial';
  });
  try{localStorage.setItem(KEY,mode)}catch(_){}
 }
 function wireToggles(){toggles().forEach(button=>{if(button.dataset.modeReady)return;button.dataset.modeReady='1';button.addEventListener('click',()=>applyMode(mode==='spatial'?'classic':'spatial'))});applyMode(mode)}
 function decorateAvatars(root=document){
  const candidates=[];
  if(root.matches?.('img.avatar'))candidates.push(root);
  root.querySelectorAll?.('img.avatar').forEach(img=>candidates.push(img));
  candidates.forEach(img=>{
   if(img.closest('.firma-avatar-skate'))return;
   const wrapper=document.createElement('span');wrapper.className='firma-avatar-skate';
   img.parentNode.insertBefore(wrapper,img);wrapper.appendChild(img);
   const deck=document.createElement('span');deck.className='firma-avatar-deck';deck.setAttribute('aria-hidden','true');wrapper.appendChild(deck);
  });
 }
 function boot(){
  wireToggles();decorateAvatars();
  const observer=new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)decorateAvatars(node)});
  observer.observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
