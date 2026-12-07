/* FIRMA World — lazy 3D scene; does not touch auth, sessions or social data. */
(() => {
  'use strict';
  const root = document.getElementById('firmaWorldView');
  if (!root) return;
  const canvas = document.getElementById('firmaWorldCanvas');
  const loading = document.getElementById('firmaWorldLoading');
  const detail = document.getElementById('firmaWorldDetail');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let started = false, renderer, scene, camera, frame = 0, resizeObserver;
  let board, pointerDown = false, lastX = 0, lastY = 0, yaw = -0.35, pitch = 0.1;
  const copy = {
    world: ['TU ESPACIO PERSONAL','Bienvenido a tu mundo.','Un entorno espacial que conecta tu perfil, tus creaciones y tus comunidades.'],
    garage: ['FIRMA GARAGE','Diseñá lo que te representa.','Personalizá skateboards, tablas, vehículos y objetos. Guardá diseños y compartilos con la comunidad.'],
    studio: ['FIRMA STUDIO','Tu espacio creativo.','Reuní música, fotografía, ilustración y proyectos en un estudio personal.'],
    community: ['FIRMA COMMUNITY','La gente hace el mundo.','Descubrí artistas, skaters, surfers, tiendas y grupos por intereses compartidos.']
  };
  function chooseSpace(key) {
    const data = copy[key] || copy.world;
    root.querySelectorAll('[data-world-space]').forEach(b => b.classList.toggle('active', b.dataset.worldSpace === key));
    detail.querySelector('.eyebrow').textContent = data[0];
    detail.querySelector('h2').textContent = data[1];
    detail.querySelector('p').textContent = data[2];
    if (board) board.scale.setScalar(key === 'garage' ? 1.16 : 1);
  }
  root.querySelectorAll('[data-world-space]').forEach(b => b.addEventListener('click', () => chooseSpace(b.dataset.worldSpace)));
  function fallback(message) {
    if (loading) { loading.textContent = message; loading.classList.remove('hidden'); }
    canvas.style.opacity = '.15';
  }
  async function boot3D() {
    if (started) return;
    started = true;
    if (loading) loading.textContent = 'CARGANDO ESCENA 3D…';
    try {
      const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
      if (!('WebGLRenderingContext' in window)) throw new Error('WebGL no disponible');
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(canvas.clientWidth || 640, canvas.clientHeight || 420, false);
      renderer.shadowMap.enabled = false;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      scene = new THREE.Scene();
      scene.background = new THREE.Color('#172536');
      scene.fog = new THREE.Fog('#172536', 13, 34);
      camera = new THREE.PerspectiveCamera(42, 1, .1, 70);
      camera.position.set(0, 4.2, 10.5);
      scene.add(new THREE.HemisphereLight('#d8e7ff', '#28313c', 2.1));
      const key = new THREE.DirectionalLight('#ffd6ad', 2.2);
      key.position.set(-4, 8, 5); scene.add(key);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(70,70), new THREE.MeshStandardMaterial({color:'#202e3c',roughness:1}));
      floor.rotation.x = -Math.PI/2; floor.position.y = -0.18; scene.add(floor);
      const grid = new THREE.GridHelper(42,42,'#52677b','#34495d'); grid.position.y = -.16; scene.add(grid);
      const deckShape = new THREE.Shape();
      deckShape.moveTo(-1.55,-.34); deckShape.quadraticCurveTo(-1.8,-.34,-1.8,0); deckShape.quadraticCurveTo(-1.8,.34,-1.48,.34); deckShape.lineTo(1.48,.34); deckShape.quadraticCurveTo(1.8,.34,1.8,0); deckShape.quadraticCurveTo(1.8,-.34,1.48,-.34); deckShape.closePath();
      const deckGeo = new THREE.ExtrudeGeometry(deckShape,{depth:.12,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.055,bevelThickness:.045});
      const deckMat = new THREE.MeshStandardMaterial({color:'#e87942',roughness:.48,metalness:.08});
      board = new THREE.Group();
      const deck = new THREE.Mesh(deckGeo,deckMat); deck.rotation.x = -Math.PI/2; deck.position.y=.65; board.add(deck);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.9,.015,.025),new THREE.MeshStandardMaterial({color:'#f7e7d5'}));
      stripe.position.set(0,.81,0); board.add(stripe);
      const wheelMat = new THREE.MeshStandardMaterial({color:'#e8e2d8',roughness:.7});
      const truckMat = new THREE.MeshStandardMaterial({color:'#9ca8b4',metalness:.7,roughness:.3});
      [-1.08,1.08].forEach(x=>{
        const axle = new THREE.Mesh(new THREE.BoxGeometry(.12,.08,.95),truckMat); axle.position.set(x,.48,0); board.add(axle);
        [-.42,.42].forEach(z=>{const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.12,16),wheelMat);wheel.rotation.x=Math.PI/2;wheel.position.set(x,.42,z);board.add(wheel)});
      });
      board.position.set(0,.25,0); board.rotation.set(.22,-.28,-.14); scene.add(board);
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.7,.24,48),new THREE.MeshStandardMaterial({color:'#344b60',metalness:.35,roughness:.45}));
      plinth.position.y=-.02; scene.add(plinth);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55,.025,8,80),new THREE.MeshBasicMaterial({color:'#e87942'}));
      ring.rotation.x=Math.PI/2;ring.position.y=.12;scene.add(ring);
      for(let i=0;i<18;i++){
        const h=1.2+(i%5)*.62, w=.65+(i%3)*.34;
        const building=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),new THREE.MeshStandardMaterial({color:i%3===0?'#334b61':'#26394d',roughness:.9}));
        const a=i/18*Math.PI*2, radius=6.4+(i%2)*1.4;
        building.position.set(Math.cos(a)*radius,h/2-.12,Math.sin(a)*radius-1.2);scene.add(building);
      }
      function resize(){
        if(!renderer||!camera)return;
        const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
        renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
      }
      resizeObserver = new ResizeObserver(resize); resizeObserver.observe(canvas);
      canvas.addEventListener('pointerdown',e=>{pointerDown=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
      canvas.addEventListener('pointermove',e=>{if(!pointerDown)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw+=dx*.006;pitch=Math.max(-.3,Math.min(.55,pitch+dy*.003));});
      canvas.addEventListener('pointerup',()=>pointerDown=false);
      canvas.addEventListener('pointercancel',()=>pointerDown=false);
      const animate=()=>{
        frame=requestAnimationFrame(animate);
        if(!reducedMotion&&!pointerDown)yaw+=.0018;
        board.rotation.y=yaw;board.rotation.x=.22+pitch;
        camera.lookAt(0,.55,0);renderer.render(scene,camera);
      };
      animate();
      if (loading) loading.classList.add('hidden');
    } catch (error) {
      console.warn('FIRMA World 3D fallback:', error);
      fallback('Tu dispositivo no pudo iniciar WebGL. Estamos preparando una vista liviana.');
    }
  }
  const observer = new MutationObserver(() => {
    if (!root.classList.contains('hidden')) boot3D();
  });
  observer.observe(root,{attributes:true,attributeFilter:['class']});
  if (!root.classList.contains('hidden')) boot3D();
  window.addEventListener('pagehide',()=>{if(frame)cancelAnimationFrame(frame);if(resizeObserver)resizeObserver.disconnect();if(renderer)renderer.dispose()},{once:true});
})();
