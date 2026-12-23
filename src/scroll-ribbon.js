/**
 * Converts an array of [x, y] waypoints into a smooth, C1-continuous SVG cubic Bezier path.
 */
function catmullRomToSvgPath(points, tension = 0.5) {
  if (points.length < 2) return '';
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1[0] + ((p2[0] - p0[0]) / 6) * (tension * 2);
    const cp1y = p1[1] + ((p2[1] - p0[1]) / 6) * (tension * 2);
    const cp2x = p2[0] - ((p3[0] - p1[0]) / 6) * (tension * 2);
    const cp2y = p2[1] - ((p3[1] - p1[1]) / 6) * (tension * 2);

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }

  return d;
}

/**
 * Scroll-driven flowing blue-to-cyan SVG ribbon in the background of #homeView.
 */
export function initScrollRibbon() {
  const homeView = document.getElementById('homeView');
  const svg = document.getElementById('scrollRibbonSvg');
  const path = document.getElementById('scrollRibbonPath');
  if (!homeView || !svg || !path) return;

  const hero = document.getElementById('hero');
  const ctr = document.getElementById('code-to-reality');

  let totalLength = 0;
  let startScroll = 0;
  let endScroll = 1;
  let currentProgress = 0;
  let targetProgress = 0;
  let rafId = null;

  function buildPath() {
    const W = homeView.clientWidth || window.innerWidth;
    const heroBottom = hero ? hero.offsetTop + hero.offsetHeight : window.innerHeight;
    const ctrBottom = ctr ? ctr.offsetTop + ctr.offsetHeight : homeView.scrollHeight * 0.72;
    const H = Math.max(ctrBottom + 140, heroBottom + 1400);

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;

    const y0 = heroBottom - 80;
    const span = H - y0;
    const pt = (fx, fy) => [fx * W, y0 + fy * span];

    // Free-flowing organic path with round loops, curls, figure-8 swirls, and sweeping arcs
    const waypoints = [
      // Enter from left edge just below hero
      pt(-0.08, 0.01),
      pt(0.18, 0.05),
      // Big round clockwise loop in About section
      pt(0.42, 0.12),
      pt(0.36, 0.21),
      pt(0.16, 0.19),
      pt(0.14, 0.10),
      pt(0.35, 0.09),
      // Sweep diagonally down-right into a wide arc
      pt(0.76, 0.22),
      pt(0.94, 0.32),
      // Tighter curl on the right before crossing over
      pt(0.78, 0.40),
      pt(0.58, 0.35),
      pt(0.68, 0.27),
      // Swoop across Projects section to the left
      pt(0.38, 0.44),
      pt(0.08, 0.50),
      // Round counter-clockwise loop on the left
      pt(0.06, 0.62),
      pt(0.28, 0.66),
      pt(0.34, 0.56),
      pt(0.18, 0.52),
      // Sweep across to Code-to-Reality with a final big cyan curl
      pt(0.52, 0.72),
      pt(0.86, 0.76),
      pt(0.90, 0.88),
      pt(0.64, 0.90),
      pt(0.56, 0.81),
      pt(0.76, 0.80),
      // Smooth exit toward Labs
      pt(0.96, 0.96),
      pt(1.08, 1.01),
    ];

    path.setAttribute('d', catmullRomToSvgPath(waypoints, 0.55));
    path.setAttribute('stroke-width', W < 768 ? '16' : '26');

    totalLength = path.getTotalLength();
    path.style.strokeDasharray = `${totalLength}`;

    startScroll = Math.max(0, heroBottom - window.innerHeight * 0.85);
    endScroll = Math.max(startScroll + 400, H - window.innerHeight * 0.45);

    updateTarget();
    currentProgress = targetProgress;
    path.style.strokeDashoffset = `${totalLength * (1 - currentProgress)}`;
  }

  function updateTarget() {
    if (homeView.hidden) return;
    const raw = (window.scrollY - startScroll) / (endScroll - startScroll);
    targetProgress = Math.max(0, Math.min(1, raw));
  }

  function tick() {
    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) > 0.0005) {
      currentProgress += diff * 0.1;
      path.style.strokeDashoffset = `${totalLength * (1 - currentProgress)}`;
    } else if (currentProgress !== targetProgress) {
      currentProgress = targetProgress;
      path.style.strokeDashoffset = `${totalLength * (1 - currentProgress)}`;
    }
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', updateTarget, { passive: true });
  window.addEventListener('resize', buildPath);

  requestAnimationFrame(() => {
    buildPath();
    if (!rafId) tick();
  });
  setTimeout(buildPath, 600);
}
