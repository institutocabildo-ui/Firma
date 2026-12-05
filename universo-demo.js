/* FIRMA! — comunidades reales, creadas y gestionadas por sus usuarios.
 * Se elimina por completo el universo de perfiles automatizados y salas demo.
 * La creación, membresía y conversación de grupos queda a cargo del módulo real
 * de Supabase implementado en index.html.
 */
(() => {
  'use strict';
  function removeDemo() {
    document.getElementById('firmaUniverse')?.remove();
    document.getElementById('firmaBotRooms')?.remove();
    document.getElementById('firma-universe-style')?.remove();
    document.getElementById('firmaCreatorBadge')?.remove();
    try { localStorage.removeItem('firma_universe_v2'); } catch (_) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', removeDemo, { once: true });
  } else {
    removeDemo();
  }
})();
