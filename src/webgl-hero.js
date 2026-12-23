import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Creates a rounded-rectangle (stadium/pill) THREE.Shape centered at (0, 0).
 */
function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Ergonomically curves a geometry backward along X so the visor wraps around the face.
 */
function curveAlongX(geometry, curvature = 0.14, noseCutout = false) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    z -= x * x * curvature;

    // Subtle anatomical nose-bridge arch on the lower center of the facial cushion
    if (noseCutout && y < -0.25 && Math.abs(x) < 0.48) {
      const noseFactor = Math.cos((x / 0.48) * (Math.PI / 2));
      const yFactor = Math.min(1, (-y - 0.25) / 0.45);
      pos.setY(i, y + noseFactor * yFactor * 0.22);
    }

    pos.setZ(i, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates a subtle procedural woven-ribbed texture for fabric straps & foam cushion.
 */
function createWovenTexture(repeatX = 18, repeatY = 6) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d8dce6';
  ctx.fillRect(0, 0, 64, 64);

  for (let y = 0; y < 64; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? '#ffffff' : '#b8bfd0';
    ctx.fillRect(0, y, 64, 2);
  }
  for (let x = 0; x < 64; x += 8) {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, 0, 2, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Builds a flat woven elastic ribbon strap along a 3D CatmullRomCurve3.
 */
function createRibbonStrap(curve, width, thickness, material, segments = 56) {
  const frames = curve.computeFrenetFrames(segments, false);
  const points = curve.getPoints(segments);

  const vertices = [];
  const uvs = [];
  const indices = [];

  const halfW = width / 2;
  const halfT = thickness / 2;

  for (let i = 0; i <= segments; i++) {
    const p = points[i];
    // Keep ribbon upright relative to world Y when possible for clean strap orientation
    const tangent = frames.tangents[i];
    const side = new THREE.Vector3(0, 1, 0);
    if (Math.abs(tangent.dot(side)) > 0.92) {
      side.set(1, 0, 0);
    }
    const binormal = new THREE.Vector3().crossVectors(tangent, side).normalize();
    const normal = new THREE.Vector3().crossVectors(binormal, tangent).normalize();

    // 4 corners of the rectangular cross-section
    const c0 = p.clone().addScaledVector(normal, halfW).addScaledVector(binormal, halfT);
    const c1 = p.clone().addScaledVector(normal, -halfW).addScaledVector(binormal, halfT);
    const c2 = p.clone().addScaledVector(normal, -halfW).addScaledVector(binormal, -halfT);
    const c3 = p.clone().addScaledVector(normal, halfW).addScaledVector(binormal, -halfT);

    vertices.push(c0.x, c0.y, c0.z, c1.x, c1.y, c1.z, c2.x, c2.y, c2.z, c3.x, c3.y, c3.z);

    const u = i / segments;
    uvs.push(u, 0, u, 1, u, 0, u, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    // 4 faces around the ribbon
    for (let f = 0; f < 4; f++) {
      const fNext = (f + 1) % 4;
      indices.push(a + f, b + f, b + fNext);
      indices.push(a + f, b + fNext, a + fNext);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  return new THREE.Mesh(geo, material);
}

/**
 * Builds a multi-element optical camera/sensor module.
 */
function createCameraSensor(radius = 0.14, isOpticalCamera = true) {
  const sensor = new THREE.Group();

  // Outer anodized aluminum bezel
  const bezelGeo = new THREE.CylinderGeometry(radius, radius * 1.06, 0.045, 36);
  bezelGeo.rotateX(Math.PI / 2);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x101218,
    roughness: 0.28,
    metalness: 0.78,
  });
  sensor.add(new THREE.Mesh(bezelGeo, bezelMat));

  // Inner matte recess barrel
  const barrelGeo = new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.048, 32);
  barrelGeo.rotateX(Math.PI / 2);
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0x050608,
    roughness: 0.85,
    metalness: 0.1,
  });
  sensor.add(new THREE.Mesh(barrelGeo, barrelMat));

  // Convex sapphire-coated optical glass dome
  const glassGeo = new THREE.SphereGeometry(
    radius * 0.76,
    28,
    18,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.48
  );
  glassGeo.rotateX(Math.PI / 2);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isOpticalCamera ? 0x050914 : 0x030305,
    roughness: 0.02,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    envMapIntensity: 2.6,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.z = 0.008;
  sensor.add(glass);

  // Subtle AR lens reflection rings for optical cameras
  if (isOpticalCamera) {
    const outerIris = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.42, radius * 0.52, 28),
      new THREE.MeshBasicMaterial({
        color: 0x4f75ff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
    );
    outerIris.position.z = 0.026;
    sensor.add(outerIris);

    const innerAperture = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.22, 24),
      new THREE.MeshBasicMaterial({ color: 0x020308 })
    );
    innerAperture.position.z = 0.027;
    sensor.add(innerAperture);
  }

  return sensor;
}

/**
 * Builds a studio-grade procedural 3D Meta Quest 3S VR Headset.
 */
function createVRHeadset() {
  const headset = new THREE.Group();
  const wovenTex = createWovenTexture(20, 4);
  const cushionTex = createWovenTexture(28, 18);

  const whiteShellMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f6fb,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.4,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.15,
  });

  const strapMat = new THREE.MeshStandardMaterial({
    color: 0xe8ebf3,
    roughness: 0.85,
    metalness: 0.02,
    bumpMap: wovenTex,
    bumpScale: 0.015,
  });

  const cushionMat = new THREE.MeshStandardMaterial({
    color: 0x242731,
    roughness: 0.9,
    metalness: 0.04,
    bumpMap: cushionTex,
    bumpScale: 0.012,
  });

  const seamMat = new THREE.MeshStandardMaterial({
    color: 0x11131b,
    roughness: 0.35,
    metalness: 0.4,
  });

  // 1. Curved Main White Visor Housing
  const visorGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.58, 1.54, 0.75), {
    depth: 0.7,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 5,
    curveSegments: 18,
  });
  visorGeo.center();
  curveAlongX(visorGeo, 0.145);
  const visorMesh = new THREE.Mesh(visorGeo, whiteShellMat);
  visorMesh.position.z = 0.2;
  headset.add(visorMesh);

  // 2. Curved Dark Bezel Seam Ring
  const seamGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.52, 1.5, 0.73), {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 18,
  });
  seamGeo.center();
  curveAlongX(seamGeo, 0.145);
  const seamMesh = new THREE.Mesh(seamGeo, seamMat);
  seamMesh.position.z = 0.565;
  headset.add(seamMesh);

  // 3. Curved Front Faceplate Cap
  const faceGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.46, 1.45, 0.71), {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.024,
    bevelSegments: 4,
    curveSegments: 18,
  });
  faceGeo.center();
  curveAlongX(faceGeo, 0.145);
  const faceMesh = new THREE.Mesh(faceGeo, whiteShellMat);
  faceMesh.position.z = 0.615;
  headset.add(faceMesh);

  // 4. Dual Tri-Sensor Camera Clusters (aligned to curved faceplate surface)
  const placeCluster = (xCenter, xSign) => {
    const cluster = new THREE.Group();
    const topCam = createCameraSensor(0.132, true);
    topCam.position.set(0, 0.155, 0);

    const bottomCam = createCameraSensor(0.132, true);
    bottomCam.position.set(0, -0.155, 0);

    const sideSensor = createCameraSensor(0.122, false);
    sideSensor.position.set(xSign * 0.215, 0, -0.015);

    cluster.add(topCam, bottomCam, sideSensor);

    // Match the faceplate curvature at xCenter
    const zCurve = 0.672 - xCenter * xCenter * 0.145;
    cluster.position.set(xCenter, -0.1, zCurve);
    cluster.rotation.y = xCenter * 0.26;
    headset.add(cluster);
  };

  placeCluster(-0.56, -1);
  placeCluster(0.56, 1);

  // Top-center subtle infinity/studio emblem & LED indicator
  const led = new THREE.Mesh(
    new THREE.CircleGeometry(0.018, 16),
    new THREE.MeshBasicMaterial({ color: 0x2341ff })
  );
  led.position.set(0, 0.59, 0.676);
  headset.add(led);

  const emblemRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.009, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xc8cedd, roughness: 0.3, metalness: 0.4 })
  );
  emblemRing.scale.set(1.45, 0.75, 1);
  emblemRing.position.set(0, 0.48, 0.675);
  headset.add(emblemRing);

  // 5. Ergonomic Charcoal Facial Cushion with Nose Arch
  const cushionGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(2.44, 1.44, 0.68), {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 16,
  });
  cushionGeo.center();
  curveAlongX(cushionGeo, 0.15, true);
  const cushionMesh = new THREE.Mesh(cushionGeo, cushionMat);
  cushionMesh.position.z = -0.3;
  headset.add(cushionMesh);

  // Side tracking cameras on left/right temples
  [-1, 1].forEach((side) => {
    const sideCam = createCameraSensor(0.062, false);
    sideCam.rotation.y = side * (Math.PI / 2 - 0.18);
    sideCam.position.set(side * 1.38, -0.18, -0.05);
    headset.add(sideCam);
  });

  // Bottom volume rocker pill
  const volGeo = new THREE.CapsuleGeometry(0.028, 0.24, 6, 12);
  volGeo.rotateZ(Math.PI / 2);
  const volBtn = new THREE.Mesh(volGeo, whiteShellMat);
  volBtn.position.set(0.46, -0.87, 0.14);
  headset.add(volBtn);

  // 6. Side Rigid Speaker Arms (with subtle ribbed texture)
  const armGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.92, 0.42, 0.19), {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.02,
    bevelSegments: 6,
  });
  armGeo.center();

  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(armGeo, strapMat);
    arm.rotation.y = side * (Math.PI / 2 - 0.12);
    arm.position.set(side * 1.42, -0.02, -0.28);
    headset.add(arm);
  });

  // 7. Flat Woven Rear Wrap-Around Ribbon Strap
  const rearCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, -0.02, -0.68),
    new THREE.Vector3(-1.28, -0.08, -1.42),
    new THREE.Vector3(-0.68, -0.14, -2.02),
    new THREE.Vector3(0, -0.16, -2.18),
    new THREE.Vector3(0.68, -0.14, -2.02),
    new THREE.Vector3(1.28, -0.08, -1.42),
    new THREE.Vector3(1.35, -0.02, -0.68),
  ]);
  headset.add(createRibbonStrap(rearCurve, 0.28, 0.038, strapMat, 64));

  // 8. Flat Woven Top Overhead Ribbon Strap + Plastic Slider Buckle
  const topCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.78, 0.14),
    new THREE.Vector3(0, 1.22, -0.45),
    new THREE.Vector3(0, 1.12, -1.25),
    new THREE.Vector3(0, 0.45, -1.85),
    new THREE.Vector3(0, -0.14, -2.16),
  ]);
  headset.add(createRibbonStrap(topCurve, 0.22, 0.032, strapMat, 48));

  const buckleGeo = new THREE.BoxGeometry(0.26, 0.06, 0.14);
  const buckle = new THREE.Mesh(buckleGeo, whiteShellMat);
  buckle.position.set(0, 1.2, -0.52);
  buckle.rotation.x = 0.25;
  headset.add(buckle);

  return headset;
}

export function initHeroWebGL(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();

  // Studio environment reflections for glossy lenses & clearcoat shell
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.12, 7.6);

  // Studio lighting
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(4, 6, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x4f6bff, 1.8);
  rimLight.position.set(-6, 2, -4);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xe0e7ff, 0.85);
  fillLight.position.set(-4, -3, 5);
  scene.add(fillLight);

  const group = new THREE.Group();
  scene.add(group);

  const vrHeadset = createVRHeadset();
  vrHeadset.position.z = 0.65;
  group.add(vrHeadset);

  // Subtle ambient floating particles
  const particleCount = 650;
  const posArray = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    posArray[i] = (Math.random() - 0.5) * 18;
    posArray[i + 1] = (Math.random() - 0.5) * 14;
    posArray[i + 2] = (Math.random() - 0.5) * 10;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.028,
    color: 0x2341ff,
    transparent: true,
    opacity: 0.32,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Pointer, Raycaster & Scroll state
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(-99, -99);
  const vrHotspotZone = document.getElementById('vrHotspotZone');
  const vrVideoMenu = document.getElementById('vrVideoMenu');
  const cursorRing = document.getElementById('cursorRing');
  const cursorLabel = document.getElementById('cursorLabel');

  let isHoveringHeadset = false;
  let isHoveringMenu = false;
  let closeTimer = null;

  const syncMenuState = () => {
    if (!vrHotspotZone) return;
    if (isHoveringHeadset || isHoveringMenu) {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      vrHotspotZone.classList.add('open');
    } else if (!closeTimer) {
      closeTimer = setTimeout(() => {
        vrHotspotZone.classList.remove('open');
        closeTimer = null;
      }, 140);
    }
  };

  if (vrVideoMenu) {
    vrVideoMenu.addEventListener('pointerenter', () => {
      isHoveringMenu = true;
      syncMenuState();
    });
    vrVideoMenu.addEventListener('pointerleave', () => {
      isHoveringMenu = false;
      syncMenuState();
    });
  }

  window.addEventListener('pointermove', (e) => {
    pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    pointerNDC.set(pointer.targetX, pointer.targetY);

    if (canvas.style.display !== 'none' && parseFloat(canvas.style.opacity || '1') > 0.05) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObject(vrHeadset, true);
      const hitHeadset = hits.length > 0;

      if (hitHeadset !== isHoveringHeadset) {
        isHoveringHeadset = hitHeadset;
        syncMenuState();

        if (cursorRing && cursorLabel && !isHoveringMenu) {
          if (hitHeadset) {
            cursorLabel.textContent = 'VR DEMOS';
            cursorRing.classList.add('active');
          } else {
            cursorRing.classList.remove('active');
          }
        }
      }
    } else if (isHoveringHeadset) {
      isHoveringHeadset = false;
      syncMenuState();
    }
  });

  const reticleEl = document.querySelector('.hero-vr-reticle');
  let desktopOffsetX = 3.1;
  let desktopOffsetY = camera.position.y;
  let desktopScale = 0.88;

  const updateHeroAlignment = () => {
    const isDesktop = window.innerWidth > 900;
    if (!isDesktop || !reticleEl) {
      desktopOffsetX = 0;
      desktopOffsetY = 0;
      desktopScale = 0.72;
      return;
    }

    const rect = reticleEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + window.scrollY + rect.height * 0.5;
      const ndcX = (cx / window.innerWidth) * 2 - 1;
      const ndcY = -(cy / window.innerHeight) * 2 + 1;
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const halfW = halfH * camera.aspect;

      desktopOffsetX = ndcX * halfW;
      desktopOffsetY = camera.position.y + ndcY * halfH;
      desktopScale = Math.min(0.88, (rect.width / 460) * 0.88);
    }
  };

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateHeroAlignment();
  };
  window.addEventListener('resize', onResize);
  updateHeroAlignment();

  const clock = new THREE.Clock();

  const animate = () => {
    requestAnimationFrame(animate);
    const scrollRatio = Math.min(window.scrollY / window.innerHeight, 2);
    const fade = Math.max(0, Math.min(1, 1 - (scrollRatio - 0.45) * 1.8));
    canvas.style.opacity = fade.toFixed(3);

    // Skip expensive 3D rendering when hero is scrolled out of view
    if (fade <= 0.01) return;

    const t = clock.getElapsedTime();

    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;

    const isDesktop = window.innerWidth > 900;
    const offsetX = isDesktop ? desktopOffsetX : 0;
    const offsetY = isDesktop ? desktopOffsetY : 0;
    const baseScale = isDesktop ? desktopScale : 0.72;

    group.position.x = offsetX + pointer.x * 0.2;
    group.position.y = offsetY + Math.sin(t * 1.4) * 0.07 + pointer.y * 0.18 - scrollRatio * 1.4;
    group.scale.setScalar(Math.max(0.5, baseScale - scrollRatio * 0.22));

    group.rotation.y = -0.54 + Math.sin(t * 0.55) * 0.18 + pointer.x * 0.36;
    group.rotation.x = 0.08 + Math.cos(t * 0.45) * 0.05 - pointer.y * 0.22;
    group.rotation.z = Math.sin(t * 0.4) * 0.025;

    particles.rotation.y = t * 0.02 + pointer.x * 0.06;
    particles.rotation.x = pointer.y * 0.04;

    renderer.render(scene, camera);
  };

  animate();
}
