// NetRift 3D — Procedural Bryce 3D Low-Poly WebGL Renderer (Three.js ESM)
import * as THREE from "https://unpkg.com/three@0.170.0/build/three.module.js";

function makeCheckerTexture(colA, colB) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const cells = 4;
  const sz = c.width / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? colA : colB;
      ctx.fillRect(x * sz, y * sz, sz, sz);
    }
  }
  // Subtle specular grid hairline for authentic Y2K Bryce look
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= cells; i++) {
    ctx.beginPath(); ctx.moveTo(i * sz, 0); ctx.lineTo(i * sz, c.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * sz); ctx.lineTo(c.width, i * sz); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

function makeSkyTexture(top, mid, horizon) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, top);
  g.addColorStop(0.45, mid);
  g.addColorStop(0.68, horizon);
  g.addColorStop(1.0, top);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 256);
  return new THREE.CanvasTexture(c);
}

function makeMaterials(monster) {
  const g = monster.genome;
  const flat = g.flatShading;
  const bodyMat = new THREE.MeshPhongMaterial({
    color: new THREE.Color(monster.colors.body),
    specular: new THREE.Color(g.isIridescent ? "#ffffff" : monster.colors.trim),
    shininess: g.isIridescent ? 180 : 95,
    flatShading: flat,
  });
  const trimMat = new THREE.MeshPhongMaterial({
    color: new THREE.Color(monster.colors.trim),
    specular: new THREE.Color("#ffffff"),
    shininess: 130,
    flatShading: flat,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(monster.colors.glow),
    emissive: new THREE.Color(monster.colors.glow),
    emissiveIntensity: 1.35,
    roughness: 0.15,
    metalness: 0.2,
  });
  const darkMat = new THREE.MeshPhongMaterial({
    color: new THREE.Color("#141926"),
    specular: new THREE.Color(monster.colors.glow),
    shininess: 80,
    flatShading: true,
  });
  return { bodyMat, trimMat, glowMat, darkMat };
}

function addEyes(parent, count, y, z, radius, glowMat) {
  const eyeGeo = new THREE.SphereGeometry(radius, 8, 8);
  const offsets =
    count === 1 ? [[0, 0]] :
    count === 2 ? [[-0.22, 0], [0.22, 0]] :
    count === 3 ? [[-0.24, -0.04], [0.24, -0.04], [0, 0.16]] :
    [[-0.26, 0.06], [0.26, 0.06], [-0.14, -0.10], [0.14, -0.10]];
  for (const [ox, oy] of offsets) {
    const e = new THREE.Mesh(eyeGeo, glowMat);
    e.position.set(ox, y + oy, z);
    parent.add(e);
  }
}

function addHead(parent, monster, mats, y, z, scale = 1) {
  const g = monster.genome;
  const headGroup = new THREE.Group();
  headGroup.position.set(0, y, z);
  headGroup.scale.setScalar(scale);

  const geos = [
    new THREE.SphereGeometry(0.46, 10, 8),
    new THREE.IcosahedronGeometry(0.48, 0),
    new THREE.OctahedronGeometry(0.50, 0),
    new THREE.BoxGeometry(0.76, 0.54, 0.68),
    new THREE.ConeGeometry(0.48, 0.85, 6),
  ];
  const headMesh = new THREE.Mesh(geos[g.headStyle % geos.length], mats.bodyMat);
  if (g.headStyle === 4) headMesh.rotation.x = Math.PI * 0.42;
  headGroup.add(headMesh);

  addEyes(headGroup, g.eyeCount, 0.04, 0.40, 0.095, mats.glowMat);

  // Horns / Crest
  if (g.hornStyle === 1) {
    const hGeo = new THREE.ConeGeometry(0.11, 0.58, 5);
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(hGeo, mats.trimMat);
      h.position.set(s * 0.30, 0.44, -0.05);
      h.rotation.z = -s * 0.38;
      h.rotation.x = -0.25;
      headGroup.add(h);
    }
  } else if (g.hornStyle === 2) {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 5), mats.trimMat);
    spire.position.set(0, 0.56, 0.05);
    spire.rotation.x = 0.2;
    headGroup.add(spire);
  } else if (g.hornStyle === 3) {
    const rod = new THREE.CylinderGeometry(0.03, 0.05, 0.55, 5);
    const tip = new THREE.SphereGeometry(0.09, 6, 6);
    for (const s of [-1, 1]) {
      const a = new THREE.Mesh(rod, mats.trimMat);
      a.position.set(s * 0.22, 0.48, 0.02);
      a.rotation.z = -s * 0.3;
      headGroup.add(a);
      const t = new THREE.Mesh(tip, mats.glowMat);
      t.position.set(s * 0.32, 0.72, 0.02);
      headGroup.add(t);
    }
  } else if (g.hornStyle === 4) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.65), mats.trimMat);
    fin.position.set(0, 0.42, -0.08);
    headGroup.add(fin);
  }

  parent.add(headGroup);
  return headGroup;
}

function addSubdomainAttachments(root, monster, mats, animParts) {
  const att = monster.genome.subAttachment;
  const count = monster.genome.subCount;
  if (att === "none") return;

  if (att === "halo") {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.075, 8, 20), mats.glowMat);
    ring.position.set(0, 1.85, -0.45);
    root.add(ring);
    animParts.spinners.push({ mesh: ring, axis: "z", speed: 1.2 });
  } else if (att === "shards") {
    const grp = new THREE.Group();
    grp.position.set(0, 1.75, 0);
    const geo = new THREE.OctahedronGeometry(0.24, 0);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const m = new THREE.Mesh(geo, i % 2 === 0 ? mats.glowMat : mats.trimMat);
      m.position.set(Math.cos(ang) * 1.55, Math.sin(ang * 2) * 0.25, Math.sin(ang) * 1.55);
      grp.add(m);
    }
    root.add(grp);
    animParts.spinners.push({ mesh: grp, axis: "y", speed: 0.9 });
  } else if (att === "wings") {
    const wGeo = new THREE.ConeGeometry(0.55, 1.7, 4);
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(wGeo, mats.glowMat);
      w.position.set(s * 1.25, 1.95, -0.45);
      w.rotation.z = s * -1.15;
      w.scale.set(0.22, 1, 0.8);
      root.add(w);
      animParts.wings.push({ mesh: w, side: s, baseZ: s * -1.15 });
    }
  } else if (att === "crown") {
    const grp = new THREE.Group();
    grp.position.set(0, 2.95, 0);
    const spikeGeo = new THREE.ConeGeometry(0.11, 0.46, 4);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(spikeGeo, mats.trimMat);
      sp.position.set(Math.cos(ang) * 0.42, 0, Math.sin(ang) * 0.42);
      grp.add(sp);
    }
    root.add(grp);
    animParts.spinners.push({ mesh: grp, axis: "y", speed: 1.1 });
  } else if (att === "spikes") {
    const spGeo = new THREE.ConeGeometry(0.14, 0.65, 4);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(spGeo, mats.trimMat);
      sp.position.set(0, 1.1 + i * 0.38, -0.62 - i * 0.04);
      sp.rotation.x = -0.9;
      root.add(sp);
    }
  } else if (att === "satellites") {
    const grp = new THREE.Group();
    grp.position.set(0, 1.85, 0);
    const orbGeo = new THREE.SphereGeometry(0.20, 10, 8);
    const ringGeo = new THREE.TorusGeometry(0.32, 0.03, 6, 12);
    for (let i = 0; i < Math.min(4, count); i++) {
      const ang = (i / Math.min(4, count)) * Math.PI * 2;
      const sub = new THREE.Group();
      sub.position.set(Math.cos(ang) * 1.65, 0.25 * Math.sin(ang * 2), Math.sin(ang) * 1.65);
      sub.add(new THREE.Mesh(orbGeo, mats.trimMat));
      sub.add(new THREE.Mesh(ringGeo, mats.glowMat));
      grp.add(sub);
    }
    root.add(grp);
    animParts.spinners.push({ mesh: grp, axis: "y", speed: 1.3 });
  } else if (att === "pauldrons") {
    const pGeo = new THREE.DodecahedronGeometry(0.42, 0);
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(pGeo, mats.trimMat);
      p.position.set(s * 1.05, 2.05, 0);
      p.scale.set(1.1, 0.85, 1.15);
      root.add(p);
    }
  }
}

export function buildCreatureMesh(monster) {
  const root = new THREE.Group();
  const mats = makeMaterials(monster);
  const g = monster.genome;
  const arch = monster.archetype.id;
  const animParts = { wings: [], spinners: [], segments: [], baseY: 0 };

  if (arch === "ocular") {
    animParts.baseY = 0.55;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 10), mats.bodyMat);
    body.position.set(0, 1.75, 0);
    root.add(body);
    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12), mats.glowMat);
    iris.rotation.x = Math.PI / 2;
    iris.position.set(0, 1.75, 0.86);
    root.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), mats.darkMat);
    pupil.position.set(0, 1.75, 0.94);
    root.add(pupil);
    for (let i = 0; i < 2; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.25 + i * 0.30, 0.06, 6, 18), i === 0 ? mats.trimMat : mats.glowMat);
      r.position.set(0, 1.75, 0);
      r.rotation.x = i === 0 ? 0.5 : -0.6;
      root.add(r);
      animParts.spinners.push({ mesh: r, axis: i === 0 ? "y" : "x", speed: 1.1 + i * 0.4 });
    }
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.95, 5), mats.trimMat);
      tent.position.set(Math.cos(ang) * 0.52, 0.65, Math.sin(ang) * 0.52);
      tent.rotation.x = Math.PI;
      root.add(tent);
    }
  } else if (arch === "wyvern" || arch === "raptor") {
    animParts.baseY = 0.35;
    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 0), mats.bodyMat);
    torso.position.set(0, 1.60, 0);
    torso.scale.set(0.85 * g.bodyScaleX, 1.1 * g.bodyScaleY, 1.35 * g.bodyScaleZ);
    root.add(torso);
    addHead(root, monster, mats, 2.28, 0.62, 0.88);
    // Swept low-poly wings
    const wingGeo = new THREE.ConeGeometry(0.68, 2.1 * g.wingSpan, 4);
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(wingGeo, mats.trimMat);
      w.position.set(s * 1.18, 1.95, -0.1);
      w.rotation.z = s * -1.18;
      w.scale.set(0.18, 1, 0.72);
      root.add(w);
      animParts.wings.push({ mesh: w, side: s, baseZ: s * -1.18 });
    }
    // Tail & legs
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Mesh(new THREE.ConeGeometry(0.24 - i * 0.05, 0.58, 5), i % 2 ? mats.trimMat : mats.bodyMat);
      seg.position.set(0, 1.15 - i * 0.14, -0.82 - i * 0.44);
      seg.rotation.x = -Math.PI * 0.55;
      root.add(seg);
    }
    const legGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.92, 6);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, mats.darkMat);
      leg.position.set(s * 0.42, 0.62, 0.10);
      root.add(leg);
    }
  } else if (arch === "arachnid") {
    const abd = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 0), mats.bodyMat);
    abd.position.set(0, 1.10, -0.68);
    abd.scale.set(1.05, 0.88, 1.25);
    root.add(abd);
    const thx = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), mats.trimMat);
    thx.position.set(0, 1.15, 0.35);
    root.add(thx);
    addHead(root, monster, mats, 1.22, 0.90, 0.72);
    const legGeo = new THREE.CylinderGeometry(0.06, 0.09, 1.35, 5);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const leg = new THREE.Mesh(legGeo, mats.darkMat);
        leg.position.set(s * 0.98, 0.68, -0.35 + i * 0.45);
        leg.rotation.z = s * 0.62;
        root.add(leg);
      }
    }
  } else if (arch === "quadruped") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.60, 1.65, 7), mats.bodyMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 1.28, 0);
    body.scale.set(g.bodyScaleX, 1, g.bodyScaleY);
    root.add(body);
    addHead(root, monster, mats, 1.72, 0.95, 0.92);
    const legGeo = new THREE.CylinderGeometry(0.13 * g.limbThickness, 0.16 * g.limbThickness, 1.12, 6);
    for (const s of [-1, 1]) {
      for (const z of [-0.58, 0.56]) {
        const leg = new THREE.Mesh(legGeo, mats.trimMat);
        leg.position.set(s * 0.45, 0.56, z);
        root.add(leg);
      }
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 5), mats.glowMat);
    tail.position.set(0, 1.52, -1.08);
    tail.rotation.x = -0.85;
    root.add(tail);
  } else if (arch === "serpent") {
    animParts.baseY = 0.25;
    for (let i = 0; i < 6; i++) {
      const r = 0.52 - i * 0.06;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), i % 2 === 0 ? mats.bodyMat : mats.trimMat);
      seg.position.set(Math.sin(i * 0.8) * 0.35, 0.65 + (5 - i) * 0.34, -0.9 + i * 0.32);
      root.add(seg);
      animParts.segments.push({ mesh: seg, idx: i, baseX: seg.position.x });
    }
    addHead(root, monster, mats, 2.55, 0.72, 0.95);
  } else if (arch === "metaball") {
    animParts.baseY = 0.25;
    const blobs = [
      [0, 1.45, 0, 0.82],
      [-0.58, 1.15, 0.25, 0.54],
      [0.58, 1.25, -0.18, 0.58],
      [0, 2.15, 0.12, 0.52],
      [-0.32, 0.72, -0.35, 0.42],
      [0.36, 0.74, 0.32, 0.45],
    ];
    blobs.forEach(([x, y, z, r], i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), i === 3 ? mats.trimMat : mats.bodyMat);
      m.position.set(x * g.bodyScaleX, y, z * g.bodyScaleZ);
      root.add(m);
    });
    addEyes(root, g.eyeCount, 2.18, 0.58, 0.11, mats.glowMat);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.glowMat);
    core.position.set(0, 1.45, 0.78);
    root.add(core);
    animParts.spinners.push({ mesh: core, axis: "y", speed: 1.5 });
  } else if (arch === "wraith") {
    animParts.baseY = 0.45;
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.88, 2.25, 7), mats.bodyMat);
    cloak.position.set(0, 1.35, 0);
    root.add(cloak);
    addHead(root, monster, mats, 2.48, 0.10, 0.88);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.30, 0), mats.glowMat);
    orb.position.set(0, 1.55, 0.65);
    root.add(orb);
    animParts.spinners.push({ mesh: orb, axis: "y", speed: 1.8 });
    for (const s of [-1, 1]) {
      const hand = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 5), mats.trimMat);
      hand.position.set(s * 0.95, 1.58, 0.48);
      hand.rotation.x = Math.PI * 0.45;
      root.add(hand);
    }
  } else {
    // Biped Mech / Monolith Golem / Crowned Sentinel / Prism Knight
    const torsoGeos = [
      new THREE.DodecahedronGeometry(0.76, 0),
      new THREE.CylinderGeometry(0.68, 0.46, 1.25, 6),
      new THREE.OctahedronGeometry(0.82, 0),
      new THREE.BoxGeometry(1.15, 1.18, 0.78),
    ];
    const tMesh = new THREE.Mesh(torsoGeos[g.torsoStyle % torsoGeos.length], mats.bodyMat);
    tMesh.position.set(0, 1.62, 0);
    tMesh.scale.set(g.bodyScaleX, g.bodyScaleY, g.bodyScaleZ);
    root.add(tMesh);

    // Chest energy core
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.glowMat);
    core.position.set(0, 1.68, 0.56 * g.bodyScaleZ);
    root.add(core);
    animParts.spinners.push({ mesh: core, axis: "z", speed: 1.4 });

    addHead(root, monster, mats, 2.52, 0.08, 0.92);

    // Arms & Legs
    const armGeo = new THREE.CylinderGeometry(0.15 * g.limbThickness, 0.19 * g.limbThickness, 1.05, 6);
    const legGeo = new THREE.CylinderGeometry(0.18 * g.limbThickness, 0.22 * g.limbThickness, 1.05, 6);
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(armGeo, mats.trimMat);
      arm.position.set(s * (0.86 * g.bodyScaleX), 1.56, 0.08);
      arm.rotation.z = s * 0.25;
      root.add(arm);

      const leg = new THREE.Mesh(legGeo, mats.darkMat);
      leg.position.set(s * 0.40, 0.54, 0);
      root.add(leg);
    }

    if (arch === "knight") {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.65, 4), mats.glowMat);
      blade.position.set(1.18, 1.85, 0.52);
      blade.rotation.x = 0.55;
      root.add(blade);
      const shield = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), mats.trimMat);
      shield.position.set(-1.12, 1.55, 0.42);
      shield.scale.set(0.25, 1.1, 0.85);
      root.add(shield);
    }
  }

  addSubdomainAttachments(root, monster, mats, animParts);
  root.userData.animParts = animParts;
  root.userData.monster = monster;
  return root;
}

export class BryceStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 140);
    this.camera.position.set(0, 2.55, 6.4);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // Classic Bryce 3D lighting rig
    this.ambLight = new THREE.AmbientLight("#6b7aa1", 0.9);
    this.keyLight = new THREE.DirectionalLight("#fff5df", 1.85);
    this.keyLight.position.set(5, 9, 6);
    this.rimLight = new THREE.DirectionalLight("#00e5ff", 1.15);
    this.rimLight.position.set(-6, 4, -5);
    this.underLight = new THREE.PointLight("#ff4fd8", 1.0, 18);
    this.underLight.position.set(0, 0.8, 2.5);
    this.scene.add(this.ambLight, this.keyLight, this.rimLight, this.underLight);

    // Sky dome + horizon sun + reflective checkerboard plane
    this.skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(65, 24, 16),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide })
    );
    this.scene.add(this.skyDome);

    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 20, 14),
      new THREE.MeshBasicMaterial({ color: "#ffe28a" })
    );
    this.sunMesh.position.set(0, 9.5, -36);
    this.scene.add(this.sunMesh);

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshPhongMaterial({ shininess: 110, specular: "#88ccff" })
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = 0;
    this.scene.add(this.ground);

    this.actorGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    this.scene.add(this.actorGroup, this.fxGroup);

    this.mode = "showcase"; // "showcase" | "battle"
    this.creatures = [];
    this.projectiles = [];
    this.orbitYaw = 0.25;
    this.orbitPitch = 0.22;
    this.orbitDist = 6.4;
    this.dragging = false;
    this.lastPtr = { x: 0, y: 0 };

    this._bindInput();
    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.clock = new THREE.Clock();
    this._tick();
  }

  _bindInput() {
    this.canvas.addEventListener("pointerdown", (e) => {
      this.dragging = true;
      this.lastPtr = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture?.(e.pointerId);
    });
    this.canvas.addEventListener("pointermove", (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPtr.x;
      const dy = e.clientY - this.lastPtr.y;
      this.lastPtr = { x: e.clientX, y: e.clientY };
      this.orbitYaw -= dx * 0.008;
      this.orbitPitch = Math.max(-0.08, Math.min(0.85, this.orbitPitch + dy * 0.006));
    });
    const endDrag = () => { this.dragging = false; };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);
    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.orbitDist = Math.max(3.8, Math.min(11.5, this.orbitDist + e.deltaY * 0.004));
    }, { passive: false });
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect?.width || 720));
    const h = Math.max(260, Math.floor(rect?.height || 440));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  applyRealm(realm) {
    this.scene.fog = new THREE.FogExp2(realm.fog, 0.022);
    this.skyDome.material.map?.dispose();
    this.skyDome.material.map = makeSkyTexture(realm.skyTop, realm.skyMid, realm.skyHorizon);
    this.skyDome.material.needsUpdate = true;

    this.ground.material.map?.dispose();
    this.ground.material.map = makeCheckerTexture(realm.groundA, realm.groundB);
    this.ground.material.specular = new THREE.Color(realm.secondary);
    this.ground.material.needsUpdate = true;

    this.sunMesh.material.color = new THREE.Color(realm.sunColor);
    this.rimLight.color = new THREE.Color(realm.accent);
    this.underLight.color = new THREE.Color(realm.primary);
  }

  _clearActors() {
    while (this.actorGroup.children.length) {
      this.actorGroup.remove(this.actorGroup.children[0]);
    }
    this.creatures = [];
  }

  showSingle(monster) {
    this.mode = "showcase";
    this._clearActors();
    this.applyRealm(monster.realm);
    const mesh = buildCreatureMesh(monster);
    mesh.position.set(0, 0, 0);
    this.actorGroup.add(mesh);
    this.creatures = [{ mesh, homeX: 0, lunge: 0, recoil: 0 }];
    this.orbitDist = 6.2;
  }

  showBattle(playerMonster, enemyMonster) {
    this.mode = "battle";
    this._clearActors();
    this.applyRealm(enemyMonster.realm);

    const pMesh = buildCreatureMesh(playerMonster);
    pMesh.position.set(-2.25, 0, 0);
    pMesh.rotation.y = Math.PI * 0.42;

    const eMesh = buildCreatureMesh(enemyMonster);
    eMesh.position.set(2.25, 0, 0);
    eMesh.rotation.y = -Math.PI * 0.42;

    this.actorGroup.add(pMesh, eMesh);
    this.creatures = [
      { mesh: pMesh, homeX: -2.25, lunge: 0, recoil: 0 },
      { mesh: eMesh, homeX: 2.25, lunge: 0, recoil: 0 },
    ];
    this.orbitYaw = 0;
    this.orbitPitch = 0.24;
    this.orbitDist = 7.8;
  }

  triggerAttack(attackerIdx, colorHex = "#00f0ff") {
    if (this.creatures.length < 2) return;
    const atk = this.creatures[attackerIdx];
    const def = this.creatures[1 - attackerIdx];
    atk.lunge = 1.0;
    def.recoil = 1.0;

    // Launch glowing Bryce energy orb projectile
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    orb.position.set(atk.homeX, 1.65, 0);
    this.fxGroup.add(orb);
    this.projectiles.push({ mesh: orb, fromX: atk.homeX, toX: def.homeX, t: 0 });
  }

  _tick() {
    requestAnimationFrame(() => this._tick());
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;

    if (this.mode === "showcase" && !this.dragging) {
      this.orbitYaw += dt * 0.34;
    }

    // Update camera orbit
    const targetY = 1.55;
    this.camera.position.x = Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
    this.camera.position.z = Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
    this.camera.position.y = targetY + Math.sin(this.orbitPitch) * this.orbitDist;
    this.camera.lookAt(0, targetY, 0);

    // Animate creatures
    for (let i = 0; i < this.creatures.length; i++) {
      const c = this.creatures[i];
      const ap = c.mesh.userData.animParts;
      const g = c.mesh.userData.monster.genome;
      const bob = Math.sin(t * 2.4 + i * 1.7) * 0.12;
      c.mesh.position.y = (ap?.baseY || 0) + g.floatHeight * 0.4 + bob;

      // Lunge & recoil decay
      if (c.lunge > 0) c.lunge = Math.max(0, c.lunge - dt * 3.4);
      if (c.recoil > 0) c.recoil = Math.max(0, c.recoil - dt * 3.2);
      const dir = c.homeX <= 0 ? 1 : -1;
      c.mesh.position.x = c.homeX + dir * Math.sin(c.lunge * Math.PI) * 1.15 - dir * Math.sin(c.recoil * Math.PI) * 0.45;

      if (ap) {
        for (const s of ap.spinners) s.mesh.rotation[s.axis] += dt * s.speed;
        for (const w of ap.wings) w.mesh.rotation.z = w.baseZ + w.side * Math.sin(t * 5.2) * 0.28;
        for (const seg of ap.segments) seg.mesh.position.x = seg.baseX + Math.sin(t * 3.5 + seg.idx * 0.7) * 0.18;
      }
    }

    // Animate battle projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.t += dt * 3.6;
      p.mesh.position.x = p.fromX + (p.toX - p.fromX) * Math.min(1, p.t);
      p.mesh.position.y = 1.65 + Math.sin(p.t * Math.PI) * 0.65;
      p.mesh.rotation.y += dt * 10;
      p.mesh.rotation.x += dt * 8;
      if (p.t >= 1) {
        this.fxGroup.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
