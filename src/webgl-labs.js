import * as THREE from 'three';

export function initLabsWebGL(canvas, onTelemetry) {
  const parent = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });

  const getSize = () => ({
    w: parent.clientWidth || window.innerWidth,
    h: parent.clientHeight || window.innerHeight,
  });

  let { w, h } = getSize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(w, h);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
  camera.position.z = 11;

  const COUNT = 1100;
  const positions = new Float32Array(COUNT * 3);
  const basePositions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);

  const c1 = new THREE.Color(0x2341ff);
  const c2 = new THREE.Color(0x7be0ff);
  const c3 = new THREE.Color(0xff5ec4);

  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const u = (Math.random() - 0.5) * 16;
    const v = (Math.random() - 0.5) * 9;
    const z = (Math.random() - 0.5) * 4;

    positions[i3] = u;
    positions[i3 + 1] = v;
    positions[i3 + 2] = z;

    basePositions[i3] = u;
    basePositions[i3 + 1] = v;
    basePositions[i3 + 2] = z;

    const mix = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
    colors[i3] = mix.r;
    colors[i3 + 1] = mix.g;
    colors[i3 + 2] = mix.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  let mode = 0; // 0: Forcefield, 1: Kinetic Lattice, 2: Orbital Singularity
  const mouse = { x: 0, y: 0, prevX: 0, prevY: 0, vel: 0 };

  parent.parentElement.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    const dx = nx - mouse.prevX;
    const dy = ny - mouse.prevY;
    mouse.vel = Math.min(Math.hypot(dx, dy) * 600, 99.9);
    mouse.prevX = nx;
    mouse.prevY = ny;
    mouse.x = nx * 7.5;
    mouse.y = ny * 4.5;
  });

  window.addEventListener('resize', () => {
    const s = getSize();
    camera.aspect = s.w / s.h;
    camera.updateProjectionMatrix();
    renderer.setSize(s.w, s.h);
  });

  const clock = new THREE.Clock();
  let isVisible = false;

  const obs = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { rootMargin: '120px' }
  );
  obs.observe(canvas);

  const animate = () => {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const t = clock.getElapsedTime();
    const posAttr = geo.attributes.position;
    const arr = posAttr.array;

    mouse.vel *= 0.92;
    if (onTelemetry) {
      onTelemetry(mouse.vel.toFixed(2));
    }

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      const bx = basePositions[i3];
      const by = basePositions[i3 + 1];
      const bz = basePositions[i3 + 2];

      let tx = bx;
      let ty = by;
      let tz = bz;

      if (mode === 0) {
        // Chromatic Forcefield: wave + cursor repulsion
        tx = bx + Math.sin(t + by * 0.6) * 0.4;
        ty = by + Math.cos(t * 0.9 + bx * 0.5) * 0.4;
        tz = bz + Math.sin(t * 1.4 + bx * 0.4 + by * 0.4) * 1.2;

        const dx = tx - mouse.x;
        const dy = ty - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 2.8) {
          const force = (2.8 - dist) * 0.65;
          tx += (dx / (dist + 0.01)) * force;
          ty += (dy / (dist + 0.01)) * force;
        }
      } else if (mode === 1) {
        // Kinetic Lattice: structured grid wave
        const cols = 60;
        const col = i % cols;
        const row = Math.floor(i / cols);
        tx = (col - cols / 2) * 0.28;
        ty = (row - 20) * 0.24;
        const dist = Math.hypot(tx - mouse.x, ty - mouse.y);
        tz = Math.sin(dist * 1.5 - t * 3.5) * 1.35;
      } else {
        // Orbital Singularity: vortex around pointer
        const angle = i * 0.12 + t * (0.4 + (i % 5) * 0.08);
        const radius = 1.2 + ((i * 0.013) % 5.5);
        tx = mouse.x * 0.35 + Math.cos(angle) * radius;
        ty = mouse.y * 0.35 + Math.sin(angle) * radius * 0.65;
        tz = Math.sin(angle * 2 + t) * 1.6;
      }

      arr[i3] += (tx - arr[i3]) * 0.08;
      arr[i3 + 1] += (ty - arr[i3 + 1]) * 0.08;
      arr[i3 + 2] += (tz - arr[i3 + 2]) * 0.08;
    }

    posAttr.needsUpdate = true;
    points.rotation.y = Math.sin(t * 0.15) * 0.08;
    renderer.render(scene, camera);
  };

  animate();

  return {
    setMode(newMode) {
      mode = newMode;
    },
  };
}
