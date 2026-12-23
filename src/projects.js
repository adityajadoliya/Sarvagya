export const PROJECTS = [
  {
    id: 'maintenance-software',
    title: 'Maintenance Software',
    client: 'Industrial CMMS & Asset Ops',
    year: '2026',
    disciplines: 'cmms • work orders • iot telemetry • alerts',
    badge: 'PREDICTIVE CMMS',
    palette: ['#0a0f2c', '#2341ff', '#72e6ff'],
    summary:
      'A centralized maintenance management platform for scheduling preventive work orders, tracking equipment health, and eliminating unplanned downtime.',
    challenge:
      'Unify live PLC/IoT sensor alerts, spare-parts inventory, and mobile technician checklists into a sub-second operational console.',
    metrics: [
      { label: 'DOWNTIME CUT', value: '-42%' },
      { label: 'SLA COMPLIANCE', value: '99.4%' },
      { label: 'ASSETS TRACKED', value: '18K+' },
    ],
    stack: ['React', 'Node.js', 'PostgreSQL', 'MQTT Telemetry'],
  },
  {
    id: 'lms-cms',
    title: 'LMS - CMS',
    client: 'Unified Learning & Content Hub',
    year: '2026',
    disciplines: 'course builder • headless cms • scorm • analytics',
    badge: 'LEARNING & CONTENT',
    palette: ['#140a24', '#6f2bff', '#ff7ae0'],
    summary:
      'An integrated Learning Management & Content Management System enabling teams to author interactive modules, publish knowledge bases, and certify learners.',
    challenge:
      'Combine multi-tenant content versioning, rich video/3D lesson delivery, and automated compliance assessments in one seamless interface.',
    metrics: [
      { label: 'COMPLETION', value: '94%' },
      { label: 'ACTIVE LEARNERS', value: '25K+' },
      { label: 'PUBLISH SPEED', value: '3.5×' },
    ],
    stack: ['Next.js', 'TypeScript', 'Headless CMS', 'SCORM / xAPI'],
  },
  {
    id: 'attendance-dashboard',
    title: 'Attendance Dashboard',
    client: 'Workforce & Shift Intelligence',
    year: '2026',
    disciplines: 'biometric sync • shift rosters • payroll • live kpis',
    badge: 'REAL-TIME HR OPS',
    palette: ['#071a1e', '#0ea5a3', '#a7f3d0'],
    summary:
      'A real-time workforce attendance dashboard aggregating biometric, RFID, and geo-fenced check-ins with automated shift scheduling and leave approvals.',
    challenge:
      'Process high-volume concurrent punch events across distributed sites while surfacing instant anomaly detection and payroll-ready exports.',
    metrics: [
      { label: 'PAYROLL ACCURACY', value: '99.9%' },
      { label: 'SYNC LATENCY', value: '<1.2s' },
      { label: 'TIME SAVED', value: '14h/wk' },
    ],
    stack: ['TypeScript', 'WebSockets', 'Redis', 'REST / GraphQL'],
  },
  {
    id: 'custom-software',
    title: 'Custom Software',
    client: 'Bespoke Enterprise Engineering',
    year: '2026',
    disciplines: 'architecture • erp integrations • apis • cloud',
    badge: 'TAILORED SYSTEMS',
    palette: ['#1c1108', '#d97706', '#fde68a'],
    summary:
      'End-to-end custom software engineered around your exact business workflows — from internal operations portals to scalable multi-tenant SaaS products.',
    challenge:
      'Replace fragmented spreadsheets and legacy bottlenecks with a resilient, role-based platform integrated cleanly into existing ERP and CRM tools.',
    metrics: [
      { label: 'WORKFLOW SPEED', value: '4.1×' },
      { label: 'UPTIME SLA', value: '99.95%' },
      { label: 'API INTEGRATIONS', value: '30+' },
    ],
    stack: ['Full-Stack TS', 'Microservices', 'Docker / Cloud', 'CI/CD'],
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
