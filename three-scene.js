/* ==========================================================================
   Funngro — Interactive 3D Background Scene (Three.js + Graceful Fallback)
   Responds smoothly to mouse movement and scroll depth
   ========================================================================== */
(function () {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCompany = document.body.classList.contains('page-company');
  const primaryHex = isCompany ? 0x00c4d4 : 0x00e084;
  const secondaryHex = isCompany ? 0x00e084 : 0x00c4d4;
  const primaryRGB = isCompany ? '0, 196, 212' : '0, 224, 132';
  const secondaryRGB = isCompany ? '0, 224, 132' : '0, 196, 212';

  let mouseX = 0;
  let mouseY = 0;
  let scrollY = 0;

  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY || 0;
  }, { passive: true });

  function initThreeScene() {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 18);

    // Subtle lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.PointLight(primaryHex, 2.2, 60);
    keyLight.position.set(10, 8, 14);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(secondaryHex, 1.8, 55);
    rimLight.position.set(-12, -6, 10);
    scene.add(rimLight);

    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // Floating wireframe icosahedron (right hero focal point)
    const icoGeo = new THREE.IcosahedronGeometry(3.2, 1);
    const icoMat = new THREE.MeshStandardMaterial({
      color: primaryHex,
      emissive: primaryHex,
      emissiveIntensity: 0.22,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });
    const icoMesh = new THREE.Mesh(icoGeo, icoMat);
    icoMesh.position.set(7.5, 1.2, -3);
    heroGroup.add(icoMesh);

    // Glowing inner octahedron crystal
    const innerGeo = new THREE.OctahedronGeometry(1.55, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: secondaryHex,
      emissive: secondaryHex,
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.2,
      transparent: true,
      opacity: 0.28
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.position.copy(icoMesh.position);
    heroGroup.add(innerMesh);

    // Orbital Torus Ring
    const torusGeo = new THREE.TorusGeometry(4.8, 0.04, 16, 96);
    const torusMat = new THREE.MeshBasicMaterial({
      color: primaryHex,
      transparent: true,
      opacity: 0.2
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    torusMesh.position.copy(icoMesh.position);
    torusMesh.rotation.x = Math.PI * 0.38;
    heroGroup.add(torusMesh);

    // Secondary floating geometric cluster (left lower)
    const knotGeo = new THREE.TorusKnotGeometry(1.5, 0.35, 80, 14);
    const knotMat = new THREE.MeshBasicMaterial({
      color: secondaryHex,
      wireframe: true,
      transparent: true,
      opacity: 0.1
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotMesh.position.set(-9.2, -3.5, -6);
    heroGroup.add(knotMesh);

    // 3D Particle Constellation
    const count = 130;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color(primaryHex);
    const c2 = new THREE.Color(secondaryHex);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 4;

      const mix = Math.random();
      const c = c1.clone().lerp(c2, mix);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Floating micro cubes
    const cubeGroup = new THREE.Group();
    const cubeGeo = new THREE.BoxGeometry(0.45, 0.45, 0.45);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? primaryHex : secondaryHex,
        wireframe: true,
        transparent: true,
        opacity: 0.25
      });
      const cube = new THREE.Mesh(cubeGeo, m);
      cube.position.set(
        (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 8 - 2
      );
      cube.userData = {
        speed: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        baseY: cube.position.y
      };
      cubeGroup.add(cube);
    }
    scene.add(cubeGroup);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    let frameId;
    const clock = new THREE.Clock();

    function animate() {
      const t = clock.getElapsedTime();

      // Smooth pointer parallax + scroll depth
      const targetX = mouseX * 1.1;
      const targetY = -mouseY * 0.75 - Math.min(scrollY * 0.0022, 3.2);
      heroGroup.rotation.y += (targetX * 0.14 - heroGroup.rotation.y) * 0.04;
      heroGroup.rotation.x += (-targetY * 0.05 - heroGroup.rotation.x) * 0.04;
      camera.position.x += (targetX - camera.position.x) * 0.03;
      camera.position.y += (targetY - camera.position.y) * 0.03;

      if (!prefersReduced) {
        icoMesh.rotation.y = t * 0.16;
        icoMesh.rotation.x = t * 0.1;
        innerMesh.rotation.y = -t * 0.35;
        innerMesh.rotation.z = t * 0.22;
        torusMesh.rotation.z = t * 0.12;
        knotMesh.rotation.x = t * 0.14;
        knotMesh.rotation.y = t * 0.2;
        particles.rotation.y = t * 0.018;

        cubeGroup.children.forEach((cube) => {
          cube.rotation.x += cube.userData.speed;
          cube.rotation.y += cube.userData.speed * 1.2;
          cube.position.y = cube.userData.baseY + Math.sin(t + cube.userData.phase) * 0.45;
        });
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }

    animate();
    window.addEventListener('beforeunload', () => cancelAnimationFrame(frameId));
  }

  // Crisp 2D perspective fallback if Three.js CDN is blocked or offline
  function initFallbackCanvas() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const nodes = Array.from({ length: 58 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: Math.random() * 0.8 + 0.2,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      color: i % 2 === 0 ? primaryRGB : secondaryRGB
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }, { passive: true });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      nodes.forEach((n) => {
        if (!prefersReduced) {
          n.x += n.vx * n.z;
          n.y += n.vy * n.z;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        const px = n.x + mouseX * 18 * n.z;
        const py = n.y + mouseY * 14 * n.z;
        ctx.beginPath();
        ctx.arc(px, py, 2.2 * n.z + 0.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.color}, ${0.35 + n.z * 0.35})`;
        ctx.fill();
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x + mouseX * 18 * nodes[i].z, nodes[i].y + mouseY * 14 * nodes[i].z);
            ctx.lineTo(nodes[j].x + mouseX * 18 * nodes[j].z, nodes[j].y + mouseY * 14 * nodes[j].z);
            ctx.strokeStyle = `rgba(${primaryRGB}, ${(1 - dist / 135) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  try {
    if (window.THREE) {
      initThreeScene();
    } else {
      initFallbackCanvas();
    }
  } catch (err) {
    initFallbackCanvas();
  }
})();
