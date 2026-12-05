(()=> {
  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  let installPrompt = null;
  const style = document.createElement('style');
  style.textContent = `
    .firma-install-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;
      border:1px solid #f07832;background:#fff5ed;color:#b94e16;border-radius:999px;
      padding:9px 13px;font:600 12px 'Space Grotesk',sans-serif;white-space:nowrap;cursor:pointer}
    .firma-install-button:active{transform:scale(.97)}
    @media(max-width:800px){.firma-install-button{padding:8px 11px;font-size:11px;margin-left:auto}}
  `;
  document.head.appendChild(style);

  function mountButton(){
    if(document.getElementById('firmaInstallButton')) return;
    const topin=document.querySelector('.topin');
    if(!topin) return;
    const button=document.createElement('button');
    button.id='firmaInstallButton';
    button.className='firma-install-button';
    button.type='button';
    button.textContent='＋ Instalar app';
    button.setAttribute('aria-label','Instalar FIRMA como aplicación');
    const bell=document.getElementById('notificationBell');
    if(bell?.parentNode===topin) bell.insertAdjacentElement('afterend',button);
    else topin.appendChild(button);
    if(isStandalone()) button.hidden=true;
    button.addEventListener('click',async()=>{
      if(isStandalone()){
        button.hidden=true;
        return;
      }
      if(installPrompt){
        installPrompt.prompt();
        const choice=await installPrompt.userChoice;
        installPrompt=null;
        if(choice?.outcome==='accepted') button.hidden=true;
        return;
      }
      const ua=navigator.userAgent||'';
      if(/Android/i.test(ua)){
        alert('Para instalar FIRMA en Android:\n\n1. Abrí el menú ⋮ de Chrome.\n2. Tocá “Instalar aplicación” o “Agregar a pantalla principal”.\n3. Confirmá.\n\nFIRMA va a quedar como una app en tu teléfono.');
      } else if(/iPhone|iPad|iPod/i.test(ua)){
        alert('Para instalar FIRMA en iPhone:\n\n1. Tocá Compartir en Safari.\n2. Elegí “Agregar a pantalla de inicio”.');
      } else {
        alert('Abrí el menú del navegador y elegí “Instalar aplicación” o “Agregar a pantalla principal”.');
      }
    });
  }

  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    installPrompt=event;
    mountButton();
  });
  window.addEventListener('appinstalled',()=>{
    installPrompt=null;
    const button=document.getElementById('firmaInstallButton');
    if(button) button.hidden=true;
  });
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mountButton);
  else mountButton();
  const observer=new MutationObserver(()=>{if(!document.getElementById('firmaInstallButton')) mountButton()});
  observer.observe(document.documentElement,{childList:true,subtree:true});
})();