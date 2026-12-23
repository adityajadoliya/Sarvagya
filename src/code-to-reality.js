const FILES = [
  {
    name: 'dojo_shell.ts',
    stage: 1,
    status: 'Building 1/4: Dojo 2.0 Shell',
    log: '[OK] Mounted Dojo 2.0 Shell & navigation rail',
    lines: [
      '// Dojo 2.0 Core Runtime — Shell Entry',
      "import { createDojoApp, ThemeEngine } from '@dojo/core-2.0';",
      '',
      'export const dojo = createDojoApp({',
      "  name: 'Dojo 2.0',",
      "  version: '2.0.4',",
      "  mode: 'realtime-workspace',",
      '  sidebar: [\'Overview\', \'Pipelines\', \'Telemetry\', \'Copilot\'],',
      '});',
      '',
      'dojo.mount(\'#dojo-root\', {',
      '  theme: ThemeEngine.obsidianCobalt(),',
      '  hotReload: true,',
      '});',
    ],
  },
  {
    name: 'telemetry_grid.tsx',
    stage: 2,
    status: 'Building 2/4: Live Telemetry Metrics',
    log: '[OK] Connected 1,284 telemetry nodes (4.2ms)',
    lines: [
      '// Real-Time KPI & Metrics Grid',
      "import { useStream, MetricCard } from '@dojo/telemetry';",
      '',
      'export function TelemetryGrid() {',
      "  const stats = useStream('wss://edge.dojo.dev/v2');",
      '',
      '  return (',
      '    <Grid columns={3} gap={12}>',
      '      <MetricCard label="ACTIVE NODES" value={stats.nodes} />',
      '      <MetricCard label="LATENCY" value="4.2 ms" />',
      '      <MetricCard label="THROUGHPUT" value="99.98%" />',
      '    </Grid>',
      '  );',
      '}',
    ],
  },
  {
    name: 'shader_canvas.glsl',
    stage: 3,
    status: 'Building 3/4: Pipeline & Build Stream',
    log: '[OK] Linked 120Hz pipeline load monitor',
    lines: [
      '// Dojo 2.0 Pipeline Visualizer & Stream',
      'precision highp float;',
      'uniform float uTime;',
      'uniform float uLoad[10];',
      '',
      'vec3 computeBarGlow(float load, float uvY) {',
      '  vec3 cobalt = vec3(0.137, 0.255, 1.0);',
      '  vec3 cyan   = vec3(0.220, 0.741, 0.973);',
      '  float pulse = 0.5 + 0.5 * sin(uTime * 3.0 + uvY * 6.28);',
      '  return mix(cobalt, cyan, pulse * load);',
      '}',
    ],
  },
  {
    name: 'ai_copilot.ts',
    stage: 4,
    status: 'Building 4/4: Dojo 2.0 AI Copilot Ready',
    log: '[READY] Dojo 2.0 v2.0.4 compiled & online',
    lines: [
      '// Dojo 2.0 Integrated AI Copilot',
      "import { CopilotAgent } from '@dojo/ai';",
      '',
      'const copilot = new CopilotAgent({',
      "  model: 'dojo-turbo-2.0',",
      '  contextWindow: 128000,',
      '  autoOptimizeRenderPass: true,',
      '});',
      '',
      'await copilot.verifyWorkspace();',
      "copilot.broadcast('Dojo 2.0 runtime verified — all 4 modules synced.');",
    ],
  },
];

function highlightLine(raw) {
  const escaped = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (escaped.trim().startsWith('//')) {
    return `<span class="c-cmt">${escaped}</span>`;
  }

  return escaped
    .replace(/('[^']*')/g, '<span class="c-str">$1</span>')
    .replace(
      /\b(import|from|export|const|function|return|new|await|true|uniform|float|vec3|precision|highp)\b/g,
      '<span class="c-kw">$1</span>'
    )
    .replace(/\b(\d+(\.\d+)?)\b/g, '<span class="c-num">$1</span>');
}

export function initCodeToReality() {
  const codeBody = document.getElementById('ctrCodeBody');
  const stageStatus = document.getElementById('ctrStageStatus');
  const meshStat = document.getElementById('ctrMeshStat');
  const typingIndicator = document.getElementById('ctrTypingIndicator');
  const dojoLogs = document.getElementById('dojoLogs');
  const dojoNodeVal = document.getElementById('dojoNodeVal');
  const replayBtn = document.getElementById('ctrReplayBtn');

  const stage1 = document.getElementById('dojoStage1');
  const stage2 = document.getElementById('dojoStage2');
  const stage3 = document.getElementById('dojoStage3');
  const stage4 = document.getElementById('dojoStage4');

  const tabBtns = Array.from(document.querySelectorAll('.ctr-tab'));
  const fileBtns = Array.from(document.querySelectorAll('.ctr-file-item'));
  const stageBtns = Array.from(document.querySelectorAll('.ctr-stage-btn'));

  if (!codeBody || !stage1) return;

  let currentFileIdx = 0;
  let buildProgressStage = 1;
  let charTimer = null;
  let isInspecting = false;
  let typedLines = [];
  let lineIdx = 0;
  let charIdx = 0;

  function syncUI(fileIdx, maxStage) {
    const file = FILES[fileIdx];
    tabBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.file) === fileIdx));
    fileBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.file) === fileIdx));
    stageBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.stage) === maxStage));

    stageStatus.textContent = file.status;
    meshStat.textContent = `MODULES: ${maxStage}/4`;

    // Progressive Dojo 2.0 Software mounting
    stage1.classList.toggle('built', maxStage >= 1);
    stage2.classList.toggle('built', maxStage >= 2);
    stage3.classList.toggle('built', maxStage >= 3);
    stage4.classList.toggle('built', maxStage >= 4);

    if (dojoLogs) {
      const logs = FILES.slice(0, maxStage)
        .map((f) => `<div class="dojo-log-line">${f.log}</div>`)
        .join('');
      dojoLogs.innerHTML = logs;
    }
  }

  function renderTypedCode(linesToShow, activeLine, showCursor) {
    codeBody.innerHTML = linesToShow
      .map((text, idx) => {
        const isCurrent = idx === activeLine && showCursor;
        const cursorHtml = isCurrent ? '<span class="ctr-caret"></span>' : '';
        return `
          <div class="ctr-code-line visible ${isCurrent ? 'highlight' : ''}">
            <span class="ctr-ln">${idx + 1}</span>
            <span class="ctr-src">${highlightLine(text)}${cursorHtml || (text ? '' : '&nbsp;')}</span>
          </div>
        `;
      })
      .join('');
    codeBody.scrollTop = codeBody.scrollHeight;
  }

  function startTypingFile(fileIdx) {
    clearInterval(charTimer);
    currentFileIdx = fileIdx;
    const file = FILES[fileIdx];
    buildProgressStage = Math.max(buildProgressStage, file.stage);
    syncUI(fileIdx, buildProgressStage);

    typedLines = [''];
    lineIdx = 0;
    charIdx = 0;
    typingIndicator.textContent = `WRITING ${file.name.toUpperCase()}...`;

    charTimer = setInterval(() => {
      const targetLine = file.lines[lineIdx];
      if (charIdx < targetLine.length) {
        charIdx += 3; // crisp live typing cadence with low DOM churn
        typedLines[lineIdx] = targetLine.slice(0, charIdx);
        renderTypedCode(typedLines, lineIdx, true);
      } else {
        lineIdx += 1;
        if (lineIdx < file.lines.length) {
          charIdx = 0;
          typedLines.push('');
          renderTypedCode(typedLines, lineIdx, true);
        } else {
          clearInterval(charTimer);
          renderTypedCode(file.lines, -1, false);
          typingIndicator.textContent = 'READ-ONLY • SYNCED';

          // Auto-advance to next file during live build
          if (!isInspecting && fileIdx < FILES.length - 1) {
            setTimeout(() => {
              if (!isInspecting) startTypingFile(fileIdx + 1);
            }, 900);
          }
        }
      }
    }, 42);
  }

  function inspectFile(fileIdx) {
    clearInterval(charTimer);
    isInspecting = true;
    currentFileIdx = fileIdx;
    const file = FILES[fileIdx];
    buildProgressStage = file.stage;
    syncUI(fileIdx, buildProgressStage);
    renderTypedCode(file.lines, -1, false);
    typingIndicator.textContent = `VIEWING ${file.name.toUpperCase()} (READ-ONLY)`;
  }

  function replayBuild() {
    isInspecting = false;
    buildProgressStage = 1;
    startTypingFile(0);
  }

  tabBtns.forEach((btn) =>
    btn.addEventListener('click', () => inspectFile(Number(btn.dataset.file)))
  );
  fileBtns.forEach((btn) =>
    btn.addEventListener('click', () => inspectFile(Number(btn.dataset.file)))
  );
  stageBtns.forEach((btn) =>
    btn.addEventListener('click', () => inspectFile(Number(btn.dataset.stage) - 1))
  );

  if (replayBtn) {
    replayBtn.addEventListener('click', replayBuild);
  }

  // Subtle live node counter tick in Dojo 2.0
  setInterval(() => {
    if (dojoNodeVal && buildProgressStage >= 2) {
      const val = 1280 + Math.floor(Math.random() * 14);
      dojoNodeVal.textContent = val.toLocaleString();
    }
  }, 1600);

  // Start live typing build when section enters viewport
  const section = document.getElementById('code-to-reality');
  let started = false;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !started) {
          started = true;
          replayBuild();
        }
      });
    },
    { threshold: 0.25 }
  );
  if (section) obs.observe(section);
}
