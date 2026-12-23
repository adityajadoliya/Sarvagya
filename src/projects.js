export const PROJECTS = [
  {
    id: 'kinetic-horizon',
    title: 'Porsche: Kinetic Horizon',
    client: 'Porsche Digital',
    year: '2026',
    disciplines: 'concept • webgl • 3d • sound',
    badge: 'FWA OF THE DAY',
    palette: ['#0a0f2c', '#2341ff', '#72e6ff'],
    summary:
      'An interactive real-time aerodynamic wind-tunnel experience allowing drivers to sculpt airflow particles around an electric concept silhouette at 120fps.',
    challenge:
      'Simulate 50,000+ GPU-accelerated streamlines in mobile browsers while preserving studio-grade volumetric reflections and spatial engine acoustics.',
    metrics: [
      { label: 'AVG SESSION', value: '4m 42s' },
      { label: 'FRAME RATE', value: '120 FPS' },
      { label: 'SHARES', value: '184K+' },
    ],
    stack: ['Three.js', 'Custom GLSL', 'GPGPU Particles', 'WebAudio API'],
  },
  {
    id: 'oryzo-neural',
    title: 'Oryzo Neural Canvas',
    client: 'Oryzo AI',
    year: '2025',
    disciplines: 'strategy • design • webgl • dev',
    badge: 'AWWWARDS SOTD',
    palette: ['#140a24', '#6f2bff', '#ff7ae0'],
    summary:
      'A tactile spatial interface visualizing multi-modal neural embeddings as a living, navigable constellation of refractive glass nodes.',
    challenge:
      'Transform complex high-dimensional vector clusters into an intuitive, zero-lag editorial storytelling journey for enterprise buyers.',
    metrics: [
      { label: 'CONVERSION', value: '+64%' },
      { label: 'NODES LIVE', value: '12,000' },
      { label: 'LOAD TIME', value: '0.9s' },
    ],
    stack: ['WebGL 2.0', 'InstancedMesh', 'Simplex Noise', 'GSAP'],
  },
  {
    id: 'aether-spatial',
    title: 'Aether Spatial Acoustics',
    client: 'Aether Labs',
    year: '2025',
    disciplines: '3d • animation • webaudio • dev',
    badge: 'WEBBY HONOREE',
    palette: ['#071a1e', '#0ea5a3', '#a7f3d0'],
    summary:
      'A reactive audio-visual product launch where every scroll notch and cursor gesture bends a real-time cymatic membrane synced to spatial stems.',
    challenge:
      'Synchronize procedural vertex displacement directly with real-time FFT frequency bins without audio-visual drift.',
    metrics: [
      { label: 'PRE-ORDERS', value: '3.2×' },
      { label: 'AUDIO LATENCY', value: '<8ms' },
      { label: 'BOUNCE RATE', value: '18%' },
    ],
    stack: ['Three.js', 'FFT Analyzer', 'Custom Shaders', 'Vite'],
  },
  {
    id: 'solstice-chrono',
    title: 'Solstice Chronograph',
    client: 'Solstice Horology',
    year: '2024',
    disciplines: 'art direction • 3d • production',
    badge: 'SITE OF THE YEAR',
    palette: ['#1c1108', '#d97706', '#fde68a'],
    summary:
      'A micro-mechanical digital flagship featuring an exploded 142-part tourbillon assembly users can disassemble and inspect in real-time.',
    challenge:
      'Deliver physically-based brushed titanium and sapphire crystal refraction under a 3.8MB total asset budget.',
    metrics: [
      { label: 'ASSET BUDGET', value: '3.4 MB' },
      { label: 'EXPLORATIONS', value: '92%' },
      { label: 'PRESS MENTIONS', value: '48' },
    ],
    stack: ['PBR Materials', 'Draco 3D', 'EnvMap PMREM', 'TypeScript'],
  },
];

/**
 * Renders a live procedural generative canvas inside each project card
 * so cards feel alive and responsive on hover without external image dependencies.
 */
export function attachProjectCanvas(canvas, project, index) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let mouseX = 0.5;
  let mouseY = 0.5;
  let hovered = false;
  let rafId = null;

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  canvas.parentElement.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) / rect.width;
    mouseY = (e.clientY - rect.top) / rect.height;
  });

  canvas.parentElement.addEventListener('pointerenter', () => {
    hovered = true;
  });
  canvas.parentElement.addEventListener('pointerleave', () => {
    hovered = false;
  });

  const [bg, primary, accent] = project.palette;
  let t = index * 1.7;
  let isVisible = false;

  const drawFrame = () => {
    t += hovered ? 0.025 : 0.008;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const gx = width * (0.35 + mouseX * 0.3);
    const gy = height * (0.35 + mouseY * 0.3);
    const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, width * 0.75);
    grad.addColorStop(0, primary + 'cc');
    grad.addColorStop(0.5, primary + '33');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width / 2, height / 2);

    const rings = 7;
    for (let i = 0; i < rings; i++) {
      const progress = i / rings;
      const radius = (Math.min(width, height) * 0.14) + i * 18;
      ctx.beginPath();
      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const angle = (s / steps) * Math.PI * 2;
        const wobble =
          Math.sin(angle * (3 + index) + t * 1.6 + i * 0.5) * (hovered ? 18 : 10) +
          Math.cos(angle * 2 - t + mouseX * 3) * 8;
        const r = radius + wobble;
        const x = Math.cos(angle) * r + (mouseX - 0.5) * (i * 4);
        const y = Math.sin(angle) * r + (mouseY - 0.5) * (i * 4);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = i % 2 === 0 ? accent + '88' : primary + 'aa';
      ctx.lineWidth = progress > 0.6 ? 1.5 : 1;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawFrame();

  const obs = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { rootMargin: '80px' }
  );
  obs.observe(canvas);

  const loop = () => {
    if (isVisible) drawFrame();
    rafId = requestAnimationFrame(loop);
  };

  loop();

  return () => cancelAnimationFrame(rafId);
}
