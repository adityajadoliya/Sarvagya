import * as THREE from 'three';

export const PAGE_ROUTES = {
  home: { title: 'Home', kicker: '00 // STUDIO' },
  about: { title: 'About Us', kicker: '01 // STUDIO MANIFESTO' },
  solutions: { title: 'Solutions', kicker: '02 // CAPABILITIES' },
  software: { title: 'Software', kicker: '03 // DOJO 2.0 SUITE' },
  'vr-lab': { title: 'VR Lab', kicker: '04 // SPATIAL SANDBOX' },
  industries: { title: 'Industries', kicker: '05 // VERTICALS' },
  clients: { title: 'Clients', kicker: '06 // PARTNERS' },
  implementation: { title: 'Implementation', kicker: '07 // DELIVERY ROADMAP' },
  contact: { title: 'Contact Us', kicker: '08 // NEW PROJECT' },
};

const SOLUTIONS_DATA = [
  {
    tag: 'SPATIAL XR',
    title: 'Interactive AR / VR Training',
    desc: 'Photorealistic spatial simulations and multi-user VR environments for complex assembly, safety drills, and executive product demos.',
    specs: ['Sub-10ms Motion-to-Photon', 'Multi-User Sync', 'Quest 3S / WebXR'],
  },
  {
    tag: 'DIGITAL TWINS',
    title: 'Real-Time 3D Twins & Robotics',
    desc: 'Live telemetry-linked 3D factory and hardware twins driven by WebGL shaders, IoT streams, and kinematic physics.',
    specs: ['120fps WebGL 2.0', 'Live MQTT / WebSocket', 'CAD-to-GLTF Pipeline'],
  },
  {
    tag: 'AI VISION',
    title: 'Neural Canvas & Spatial AI',
    desc: 'Visualizing computer vision, defect detection, and high-dimensional embeddings inside intuitive real-time spatial interfaces.',
    specs: ['GPGPU Particle Clouds', 'Edge Inference UI', 'Custom GLSL'],
  },
  {
    tag: 'BRAND FLAGSHIPS',
    title: 'Award-Winning WebGL Experiences',
    desc: 'Bespoke kinetic storytelling, product launches, and interactive flagships engineered to convert and win global recognition.',
    specs: ['Draco / KTX2 Compression', 'WebAudio Synthesis', '60fps Mobile'],
  },
];

const SOFTWARE_DATA = [
  {
    id: 'dojo',
    badge: 'FLAGSHIP // v2.0.4',
    name: 'Dojo 2.0 Workspace',
    summary: 'Unified real-time operations, live telemetry dashboards, and integrated AI Copilot for spatial & industrial teams.',
    features: ['120Hz Live Telemetry Grid', 'Built-in AI Copilot (⌘K)', 'Zero-Latency Stream Logs', 'Modular Plugin Architecture'],
  },
  {
    id: 'shader-core',
    badge: 'GRAPHICS // GLSL',
    name: 'Valence Shader Core',
    summary: 'Node-based and TypeScript-first WebGL/WebGPU rendering kernel with PBR materials, PMREM lighting, and post-processing.',
    features: ['Custom PBR & Iridescence', 'InstancedMesh 100K+ Draws', 'Hot-Reload Shader Graph', 'ACES Filmic Pipeline'],
  },
  {
    id: 'spatial-sdk',
    badge: 'XR RUNTIME // SDK',
    name: 'Spatial Telemetry SDK',
    summary: 'Drop-in synchronization layer bridging physical sensors, robotics, and browser-based 3D VR viewports.',
    features: ['WebRTC & WebSockets', 'Spatial Anchor Sync', '6DoF Replay Recording', 'TypeScript First'],
  },
];

const INDUSTRIES_DATA = [
  { num: '01', name: 'Automotive & EV', focus: 'Aerodynamic wind-tunnels, cockpit HMI twins, and 3D configurators.' },
  { num: '02', name: 'Robotics & Automation', focus: 'Kinematics visualization, teleoperation HUDs, and cell simulation.' },
  { num: '03', name: 'Aerospace & Defense', focus: 'High-precision CAD inspection, mission telemetry, and XR training.' },
  { num: '04', name: 'Pharma & Cleanroom', focus: 'Audit-ready SOP simulations and contamination-free VR onboarding.' },
  { num: '05', name: 'Precision Manufacturing', focus: 'CNC digital twins, predictive maintenance, and line-level AI vision.' },
  { num: '06', name: 'Consumer & Luxury Tech', focus: 'Interactive hardware launches, spatial audio, and WebGL flagships.' },
];

const CLIENTS_DATA = [
  { name: 'Porsche Digital', sector: 'Automotive', impact: '184K+ interactive sessions' },
  { name: 'Oryzo AI', sector: 'Artificial Intelligence', impact: '+64% enterprise conversion' },
  { name: 'Aether Labs', sector: 'Spatial Acoustics', impact: '3.2× launch pre-orders' },
  { name: 'Solstice Horology', sector: 'Luxury Craft', impact: '92% 3D exploration rate' },
  { name: 'Vanguard Aero', sector: 'Aerospace', impact: '40% faster tech onboarding' },
  { name: 'Kinetix Robotics', sector: 'Industrial Robotics', impact: '4.2ms telemetry latency' },
];

const IMPLEMENTATION_STEPS = [
  { num: '01', week: 'WEEK 1', title: 'Discover & Audit', desc: 'Technical discovery, CAD/asset audit, UX storyboarding, and real-time feasibility prototyping.' },
  { num: '02', week: 'WEEK 2', title: 'System Architecture', desc: 'Shader pipeline design, Dojo 2.0 data schemas, and interactive motion choreography specs.' },
  { num: '03', week: 'WEEKS 3–5', title: 'Real-Time Build', desc: 'Core WebGL/3D engineering, PBR lookdev, WebAudio synthesis, and frontend integration.' },
  { num: '04', week: 'WEEKS 6–7', title: 'Optimize & Validate', desc: 'Draco/KTX2 compression, 60fps mobile profiling, and cross-browser QA stress testing.' },
  { num: '05', week: 'WEEK 8', title: 'Global Launch', desc: 'Edge CDN deployment, telemetry verification, and seamless production cutover.' },
  { num: '06', week: 'ONGOING', title: 'Scale & Evolve', desc: 'Continuous shader upgrades, new product drops, and live analytics tuning.' },
];

export function renderPageHTML(route) {
  switch (route) {
    case 'about':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 01 ) — ABOUT VALENCE</span>
            <span class="mono-tag">BRISTOL • TOKYO • REMOTE</span>
          </div>
          <h1 class="subpage-title">We engineer <span class="accent-italic">living</span><br />digital experiences.</h1>
          <p class="subpage-lead">
            Founded in 2019, Valence is an independent creative production studio uniting
            real-time 3D graphics, custom GLSL shaders, and industrial-grade software engineering.
          </p>
          <div class="subpage-stats-row">
            <div class="sub-stat"><strong>18×</strong><span class="mono-tag">AWWWARDS SOTD</span></div>
            <div class="sub-stat"><strong>12×</strong><span class="mono-tag">FWA OF THE DAY</span></div>
            <div class="sub-stat"><strong>04×</strong><span class="mono-tag">WEBBY HONORS</span></div>
            <div class="sub-stat"><strong>120</strong><span class="mono-tag">FPS TARGET</span></div>
          </div>
        </section>
        <section class="subpage-band container">
          <div class="subpage-two-col">
            <div class="sub-glass-card stagger-in">
              <span class="mono-tag">OUR PHILOSOPHY</span>
              <h3>Zero templates. Pure real-time craft.</h3>
              <p>Every brand and hardware platform deserves an interface that feels physical, responsive, and unforgettable. We treat the browser like a game engine.</p>
            </div>
            <div class="sub-glass-card stagger-in">
              <span class="mono-tag">GLOBAL FOOTPRINT</span>
              <h3>Bristol Harbourside &amp; Tokyo Shibuya</h3>
              <p>Our multidisciplinary team of creative technologists, 3D lookdev artists, and shader engineers collaborates across time zones with frontier teams worldwide.</p>
            </div>
          </div>
        </section>
      `;

    case 'solutions':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 02 ) — SOLUTIONS</span>
            <span class="mono-tag">SPATIAL • WEBGL • AI • XR</span>
          </div>
          <h1 class="subpage-title">One Studio.<br /><span class="accent-italic">Infinite</span> Dimensions.</h1>
          <p class="subpage-lead">
            From industrial digital twins and VR training to award-winning WebGL brand flagships,
            we architect end-to-end interactive systems.
          </p>
        </section>
        <section class="subpage-band container">
          <div class="sub-grid-2">
            ${SOLUTIONS_DATA.map(
              (s) => `
              <article class="sub-glass-card stagger-in" data-cursor="EXPLORE">
                <span class="mono-tag">${s.tag}</span>
                <h3>${s.title}</h3>
                <p>${s.desc}</p>
                <div class="sub-chip-row">
                  ${s.specs.map((sp) => `<span class="sub-chip">${sp}</span>`).join('')}
                </div>
              </article>
            `
            ).join('')}
          </div>
        </section>
      `;

    case 'software':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 03 ) — SOFTWARE SUITE</span>
            <span class="mono-tag">DOJO 2.0 • SHADER CORE • SDK</span>
          </div>
          <h1 class="subpage-title">Proprietary <span class="accent-italic">Software</span><br />built for real-time speed.</h1>
          <p class="subpage-lead">
            Powering both client flagships and industrial deployments with our battle-tested
            Dojo 2.0 runtime and WebGL shader kernel.
          </p>
        </section>
        <section class="subpage-band container">
          <div class="sub-grid-3">
            ${SOFTWARE_DATA.map(
              (sw) => `
              <article class="sub-dark-card stagger-in" data-cursor="INSPECT">
                <span class="mono-tag" style="color:var(--cobalt-glow);">${sw.badge}</span>
                <h3>${sw.name}</h3>
                <p>${sw.summary}</p>
                <ul class="deck-bullets">
                  ${sw.features.map((f) => `<li>${f}</li>`).join('')}
                </ul>
              </article>
            `
            ).join('')}
          </div>
        </section>
      `;

    case 'vr-lab':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 04 ) — VALENCE VR LAB</span>
            <span class="mono-tag">INTERACTIVE 3D VIEWPORT</span>
          </div>
          <h1 class="subpage-title">Interactive <span class="accent-italic">3D VR Lab</span></h1>
          <p class="subpage-lead">
            Inspect real-time procedural geometry, toggle wireframe shaders, and orbit the
            spatial stage live in WebGL 2.0.
          </p>
          <div class="vrlab-shell stagger-in">
            <div class="vrlab-toolbar">
              <div class="vrlab-modes">
                <button type="button" class="vrlab-btn active" data-vr-shape="torus">01. Spatial Knot</button>
                <button type="button" class="vrlab-btn" data-vr-shape="icosa">02. Geodesic Core</button>
                <button type="button" class="vrlab-btn" data-vr-shape="rings">03. Gyroscopic Rig</button>
              </div>
              <button type="button" class="vrlab-btn" id="vrWireToggle">WIREFRAME: OFF</button>
            </div>
            <div class="vrlab-canvas-wrap">
              <canvas id="vrLabCanvas"></canvas>
            </div>
          </div>
        </section>
      `;

    case 'industries':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 05 ) — INDUSTRIES</span>
            <span class="mono-tag">ENTERPRISE &amp; FRONTIER TECH</span>
          </div>
          <h1 class="subpage-title">Built for <span class="accent-italic">high-precision</span><br />sectors.</h1>
          <p class="subpage-lead">
            We partner with engineering-led organizations where visual clarity, real-time
            simulation, and brand authority matter most.
          </p>
        </section>
        <section class="subpage-band container">
          <div class="sub-grid-3">
            ${INDUSTRIES_DATA.map(
              (ind) => `
              <article class="sub-glass-card stagger-in">
                <span class="mono-tag" style="color:var(--cobalt);">${ind.num} // SECTOR</span>
                <h3>${ind.name}</h3>
                <p>${ind.focus}</p>
              </article>
            `
            ).join('')}
          </div>
        </section>
      `;

    case 'clients':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 06 ) — CLIENTS &amp; IMPACT</span>
            <span class="mono-tag">TRUSTED GLOBALLY</span>
          </div>
          <h1 class="subpage-title">Partnerships that <span class="accent-italic">move</span><br />industries forward.</h1>
          <p class="subpage-lead">
            Selected collaborations with visionary automotive, AI, robotics, and luxury teams.
          </p>
        </section>
        <section class="subpage-band container">
          <div class="sub-grid-3">
            ${CLIENTS_DATA.map(
              (c) => `
              <article class="sub-glass-card stagger-in">
                <span class="mono-tag">${c.sector}</span>
                <h3>${c.name}</h3>
                <p style="color:var(--cobalt); font-weight:600; margin-top:auto;">${c.impact}</p>
              </article>
            `
            ).join('')}
          </div>
        </section>
      `;

    case 'implementation':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 07 ) — IMPLEMENTATION</span>
            <span class="mono-tag">8-WEEK DELIVERY CADENCE</span>
          </div>
          <h1 class="subpage-title">From concept to <span class="accent-italic">120fps</span><br />production.</h1>
          <p class="subpage-lead">
            A transparent, milestone-driven pipeline engineered to take complex 3D and software
            products from prototype to global launch.
          </p>
        </section>
        <section class="subpage-band container">
          <div class="sub-grid-3">
            ${IMPLEMENTATION_STEPS.map(
              (st) => `
              <article class="sub-dark-card stagger-in">
                <div class="deck-front-top">
                  <span class="deck-num-badge">${st.num}</span>
                  <span class="deck-stage-pill">${st.week}</span>
                </div>
                <h3>${st.title}</h3>
                <p>${st.desc}</p>
              </article>
            `
            ).join('')}
          </div>
        </section>
      `;

    case 'contact':
      return `
        <section class="subpage-hero container">
          <div class="section-header-row">
            <span class="mono-tag">( 08 ) — CONTACT US</span>
            <span class="mono-tag">AVAILABLE FOR NEW PROJECTS</span>
          </div>
          <h1 class="subpage-title">Let's build something <span class="accent-italic">wild</span>.</h1>
          <div class="subpage-two-col" style="margin-top:3rem;">
            <div class="sub-dark-card stagger-in">
              <span class="mono-tag" style="color:var(--cobalt-glow);">START A CONVERSATION</span>
              <h3>Direct Inquiry</h3>
              <form class="contact-form" id="subContactForm" style="margin-top:1rem;">
                <div class="form-row">
                  <label class="mono-tag">YOUR NAME</label>
                  <input type="text" placeholder="Alex Mercer" required />
                </div>
                <div class="form-row">
                  <label class="mono-tag">EMAIL ADDRESS</label>
                  <input type="email" placeholder="alex@company.com" required />
                </div>
                <div class="form-row">
                  <label class="mono-tag">PROJECT BRIEF</label>
                  <textarea rows="3" placeholder="Tell us about your timeline, 3D/VR goals, or software vision..." required></textarea>
                </div>
                <button type="submit" class="mega-cta-btn submit-btn">
                  <span>Send Transmission</span>
                  <span class="mega-arrow">↗</span>
                </button>
                <p class="form-feedback mono-tag" id="subContactFeedback"></p>
              </form>
            </div>
            <div class="sub-glass-card stagger-in">
              <span class="mono-tag">STUDIO COORDINATES</span>
              <h3>Bristol &amp; Tokyo</h3>
              <p>Suite 4, Harbourside Studio<br />Bristol BS1 5DB, United Kingdom<br />51.4545° N, 2.5879° W</p>
              <p style="margin-top:1rem;">Shibuya-ku, Jingumae<br />Tokyo 150-0001, Japan</p>
              <p style="margin-top:1.5rem; font-weight:600; color:var(--cobalt);">hello@valence.studio</p>
            </div>
          </div>
        </section>
      `;

    default:
      return '';
  }
}

let vrLabCleanup = null;

export function mountPageEnhancements(route) {
  if (vrLabCleanup) {
    vrLabCleanup();
    vrLabCleanup = null;
  }

  // Trigger staggered card reveals
  requestAnimationFrame(() => {
    document.querySelectorAll('.stagger-in').forEach((el, idx) => {
      setTimeout(() => el.classList.add('in'), 60 + idx * 70);
    });
  });

  if (route === 'contact') {
    const form = document.getElementById('subContactForm');
    const fb = document.getElementById('subContactFeedback');
    if (form && fb) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        fb.textContent = 'TRANSMISSION RECEIVED — WE WILL RESPOND WITHIN 24H.';
        form.reset();
      });
    }
  }

  if (route === 'vr-lab') {
    const canvas = document.getElementById('vrLabCanvas');
    if (!canvas) return;

    const parent = canvas.parentElement;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const w = parent.clientWidth || 900;
    const h = parent.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h);
    renderer.setClearColor(0x070a14, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 0.5, 5.5);

    const grid = new THREE.GridHelper(12, 24, 0x2341ff, 0x172554);
    grid.position.y = -1.6;
    scene.add(grid);

    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const l1 = new THREE.DirectionalLight(0x38bdf8, 2.5);
    l1.position.set(4, 5, 4);
    scene.add(l1);
    const l2 = new THREE.DirectionalLight(0x2341ff, 2.2);
    l2.position.set(-4, -2, 3);
    scene.add(l2);

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x2341ff,
      roughness: 0.18,
      metalness: 0.35,
      clearcoat: 1.0,
      wireframe: false,
    });

    const shapes = {
      torus: new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, 0.34, 128, 24), mat),
      icosa: new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 2), mat),
      rings: new THREE.Group(),
    };
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.9 + i * 0.35, 0.06, 16, 64), mat);
      r.rotation.x = i * 0.6;
      r.rotation.y = i * 0.4;
      shapes.rings.add(r);
    }

    let currentMesh = shapes.torus;
    scene.add(currentMesh);

    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0;
    let rotX = 0;

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    window.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - prevX) * 0.01;
      rotX += (e.clientY - prevY) * 0.01;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    document.querySelectorAll('[data-vr-shape]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-vr-shape]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        scene.remove(currentMesh);
        currentMesh = shapes[btn.dataset.vrShape];
        scene.add(currentMesh);
      });
    });

    const wireBtn = document.getElementById('vrWireToggle');
    if (wireBtn) {
      wireBtn.addEventListener('click', () => {
        mat.wireframe = !mat.wireframe;
        wireBtn.textContent = `WIREFRAME: ${mat.wireframe ? 'ON' : 'OFF'}`;
        wireBtn.classList.toggle('active', mat.wireframe);
      });
    }

    let rafId = null;
    let active = true;
    const animate = () => {
      if (!active) return;
      currentMesh.rotation.y = rotY + performance.now() * 0.0005;
      currentMesh.rotation.x = rotX + Math.sin(performance.now() * 0.0008) * 0.2;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    vrLabCleanup = () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }
}
