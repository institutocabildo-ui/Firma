/* FIRMA TECH LAYER — progressive enhancement; never blocks the app */
(()=>{'use strict';
 const apply=()=>document.querySelectorAll('.feed-loading-mark:not(.firma-loading-ring)').forEach(el=>el.classList.add('firma-loading-ring'));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
 const root=document.getElementById('app')||document.body;
 if(root&&'MutationObserver'in window){const observer=new MutationObserver(apply);observer.observe(root,{childList:true,subtree:true});}
})();