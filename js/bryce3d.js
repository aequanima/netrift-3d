// NetRift 3D — 3D-to-2D Pre-Rendered Bryce Sprite Projector (Three.js Offscreen -> 2D Dithered Sprite)
import * as THREE from "https://unpkg.com/three@0.170.0/build/three.module.js";

const SPRITE_SIZE = 160;
const FRAME_COUNT = 8;

// Classic 4x4 Bayer ordered dithering matrix for authentic 1999 pre-rendered GIF texture
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function makeMaterials(monster) {
  const g = monster.genome;
  const flat = g.flatShading;
  const bodyMat = new THREE.MeshPhongMaterial({
    color: new THREE.Color(monster.colors.body),
    specular: new THREE.Color(g.isIridescent ? "#ffffff" : monster.colors.trim),
    shininess: g.isIridescent ? 190 : 105,
    flatShading: flat,
  });
  const trimMat = new THREE.MeshPhongMaterial({
    color: new THREE.Color(monster.colors.trim),
    specular: new THREE.Color("#ffffff"),
    shininess: 140,
    flatShading: flat,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(monster.colors.glow),
    emissive: new THREE.Color(monster.colors.glow),
    emissiveIntensity: 1.4,
    roughness: 0.15,
    metalness: 0.2,
  });
  const darkMat = new THREE.MeshPhongMaterial({
    color: new THREE.Color("#141926"),
    specular: new THREE.Color(monster.colors.glow),
    shininess: 85,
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
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.075, 8, 20), mats.glowMat);
    ring.position.set(0, 1.85, -0.45);
    root.add(ring);
    animParts.spinners.push({ mesh: ring, axis: "z", speed: 1.0 });
  } else if (att === "shards") {
    const grp = new THREE.Group();
    grp.position.set(0, 1.75, 0);
    const geo = new THREE.OctahedronGeometry(0.24, 0);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const m = new THREE.Mesh(geo, i % 2 === 0 ? mats.glowMat : mats.trimMat);
      m.position.set(Math.cos(ang) * 1.48, Math.sin(ang * 2) * 0.25, Math.sin(ang) * 1.48);
      grp.add(m);
    }
    root.add(grp);
    animParts.spinners.push({ mesh: grp, axis: "y", speed: 1.0 });
  } else if (att === "wings") {
    const wGeo = new THREE.ConeGeometry(0.55, 1.65, 4);
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(wGeo, mats.glowMat);
      w.position.set(s * 1.22, 1.95, -0.45);
      w.rotation.z = s * -1.15;
      w.scale.set(0.22, 1, 0.8);
      root.add(w);
      animParts.wings.push({ mesh: w, side: s, baseZ: s * -1.15 });
    }
  } else if (att === "crown") {
    const grp = new THREE.Group();
    grp.position.set(0, 2.92, 0);
    const spikeGeo = new THREE.ConeGeometry(0.11, 0.46, 4);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(spikeGeo, mats.trimMat);
      sp.position.set(Math.cos(ang) * 0.42, 0, Math.sin(ang) * 0.42);
      grp.add(sp);
    }
    root.add(grp);
    animParts.spinners.push({ mesh: grp, axis: "y", speed: 1.0 });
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
      sub.position.set(Math.cos(ang) * 1.55, 0.25 * Math.sin(ang * 2), Math.sin(ang) * 1.55);
      sub.add(new THREE.Mesh(orbGeo, mats.trimMat));
      sub.add(new THREE.Mesh(ringGeo, mats.glowMat));
      grp.add(sub);
    }
    root.add(grp);
    animParts.spinners.push({ mesh: grp, axis: "y", speed: 1.0 });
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
    animParts.baseY = 0.35;
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.90, 14, 10), mats.bodyMat);
    body.position.set(0, 1.72, 0);
    root.add(body);
    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12), mats.glowMat);
    iris.rotation.x = Math.PI / 2;
    iris.position.set(0, 1.72, 0.84);
    root.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), mats.darkMat);
    pupil.position.set(0, 1.72, 0.92);
    root.add(pupil);
    for (let i = 0; i < 2; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.22 + i * 0.28, 0.06, 6, 18), i === 0 ? mats.trimMat : mats.glowMat);
      r.position.set(0, 1.72, 0);
      r.rotation.x = i === 0 ? 0.5 : -0.6;
      root.add(r);
      animParts.spinners.push({ mesh: r, axis: i === 0 ? "y" : "x", speed: 1.0 });
    }
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.4;
      const tent = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.92, 5), mats.trimMat);
      tent.position.set(Math.cos(ang) * 0.50, 0.65, Math.sin(ang) * 0.50);
      tent.rotation.x = Math.PI;
      root.add(tent);
    }
  } else if (arch === "wyvern" || arch === "raptor") {
    animParts.baseY = 0.22;
    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mats.bodyMat);
    torso.position.set(0, 1.58, 0);
    torso.scale.set(0.85 * g.bodyScaleX, 1.1 * g.bodyScaleY, 1.32 * g.bodyScaleZ);
    root.add(torso);
    addHead(root, monster, mats, 2.26, 0.60, 0.88);
    const wingGeo = new THREE.ConeGeometry(0.66, 2.0 * g.wingSpan, 4);
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(wingGeo, mats.trimMat);
      w.position.set(s * 1.15, 1.92, -0.1);
      w.rotation.z = s * -1.18;
      w.scale.set(0.18, 1, 0.72);
      root.add(w);
      animParts.wings.push({ mesh: w, side: s, baseZ: s * -1.18 });
    }
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Mesh(new THREE.ConeGeometry(0.24 - i * 0.05, 0.56, 5), i % 2 ? mats.trimMat : mats.bodyMat);
      seg.position.set(0, 1.14 - i * 0.14, -0.80 - i * 0.42);
      seg.rotation.x = -Math.PI * 0.55;
      root.add(seg);
    }
    const legGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.90, 6);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, mats.darkMat);
      leg.position.set(s * 0.42, 0.60, 0.10);
      root.add(leg);
    }
  } else if (arch === "arachnid") {
    const abd = new THREE.Mesh(new THREE.IcosahedronGeometry(0.70, 0), mats.bodyMat);
    abd.position.set(0, 1.10, -0.66);
    abd.scale.set(1.05, 0.88, 1.25);
    root.add(abd);
    const thx = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), mats.trimMat);
    thx.position.set(0, 1.14, 0.34);
    root.add(thx);
    addHead(root, monster, mats, 1.22, 0.88, 0.72);
    const legGeo = new THREE.CylinderGeometry(0.06, 0.09, 1.32, 5);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const leg = new THREE.Mesh(legGeo, mats.darkMat);
        leg.position.set(s * 0.96, 0.66, -0.34 + i * 0.44);
        leg.rotation.z = s * 0.62;
        root.add(leg);
      }
    }
  } else if (arch === "quadruped") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.60, 1.62, 7), mats.bodyMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 1.28, 0);
    body.scale.set(g.bodyScaleX, 1, g.bodyScaleY);
    root.add(body);
    addHead(root, monster, mats, 1.72, 0.92, 0.92);
    const legGeo = new THREE.CylinderGeometry(0.13 * g.limbThickness, 0.16 * g.limbThickness, 1.10, 6);
    for (const s of [-1, 1]) {
      for (const z of [-0.56, 0.54]) {
        const leg = new THREE.Mesh(legGeo, mats.trimMat);
        leg.position.set(s * 0.45, 0.55, z);
        root.add(leg);
      }
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.92, 5), mats.glowMat);
    tail.position.set(0, 1.50, -1.04);
    tail.rotation.x = -0.85;
    root.add(tail);
  } else if (arch === "serpent") {
    animParts.baseY = 0.18;
    for (let i = 0; i < 6; i++) {
      const r = 0.50 - i * 0.06;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), i % 2 === 0 ? mats.bodyMat : mats.trimMat);
      seg.position.set(Math.sin(i * 0.8) * 0.34, 0.62 + (5 - i) * 0.34, -0.88 + i * 0.30);
      root.add(seg);
      animParts.segments.push({ mesh: seg, idx: i, baseX: seg.position.x });
    }
    addHead(root, monster, mats, 2.50, 0.70, 0.95);
  } else if (arch === "metaball") {
    animParts.baseY = 0.18;
    const blobs = [
      [0, 1.44, 0, 0.80],
      [-0.56, 1.14, 0.24, 0.52],
      [0.56, 1.24, -0.18, 0.56],
      [0, 2.12, 0.12, 0.50],
      [-0.32, 0.72, -0.34, 0.40],
      [0.36, 0.74, 0.30, 0.44],
    ];
    blobs.forEach(([x, y, z, r], i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), i === 3 ? mats.trimMat : mats.bodyMat);
      m.position.set(x * g.bodyScaleX, y, z * g.bodyScaleZ);
      root.add(m);
    });
    addEyes(root, g.eyeCount, 2.15, 0.56, 0.11, mats.glowMat);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.glowMat);
    core.position.set(0, 1.44, 0.76);
    root.add(core);
    animParts.spinners.push({ mesh: core, axis: "y", speed: 1.0 });
  } else if (arch === "wraith") {
    animParts.baseY = 0.28;
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.86, 2.20, 7), mats.bodyMat);
    cloak.position.set(0, 1.34, 0);
    root.add(cloak);
    addHead(root, monster, mats, 2.44, 0.10, 0.88);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.30, 0), mats.glowMat);
    orb.position.set(0, 1.54, 0.64);
    root.add(orb);
    animParts.spinners.push({ mesh: orb, axis: "y", speed: 1.0 });
    for (const s of [-1, 1]) {
      const hand = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.64, 5), mats.trimMat);
      hand.position.set(s * 0.92, 1.56, 0.46);
      hand.rotation.x = Math.PI * 0.45;
      root.add(hand);
    }
  } else {
    const torsoGeos = [
      new THREE.DodecahedronGeometry(0.75, 0),
      new THREE.CylinderGeometry(0.66, 0.46, 1.24, 6),
      new THREE.OctahedronGeometry(0.80, 0),
      new THREE.BoxGeometry(1.12, 1.16, 0.76),
    ];
    const tMesh = new THREE.Mesh(torsoGeos[g.torsoStyle % torsoGeos.length], mats.bodyMat);
    tMesh.position.set(0, 1.60, 0);
    tMesh.scale.set(g.bodyScaleX, g.bodyScaleY, g.bodyScaleZ);
    root.add(tMesh);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.glowMat);
    core.position.set(0, 1.66, 0.55 * g.bodyScaleZ);
    root.add(core);
    animParts.spinners.push({ mesh: core, axis: "z", speed: 1.0 });

    addHead(root, monster, mats, 2.48, 0.08, 0.92);

    const armGeo = new THREE.CylinderGeometry(0.15 * g.limbThickness, 0.19 * g.limbThickness, 1.04, 6);
    const legGeo = new THREE.CylinderGeometry(0.18 * g.limbThickness, 0.22 * g.limbThickness, 1.04, 6);
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(armGeo, mats.trimMat);
      arm.position.set(s * (0.85 * g.bodyScaleX), 1.54, 0.08);
      arm.rotation.z = s * 0.25;
      root.add(arm);

      const leg = new THREE.Mesh(legGeo, mats.darkMat);
      leg.position.set(s * 0.40, 0.54, 0);
      root.add(leg);
    }

    if (arch === "knight") {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.62, 4), mats.glowMat);
      blade.position.set(1.16, 1.82, 0.50);
      blade.rotation.x = 0.55;
      root.add(blade);
      const shield = new THREE.Mesh(new THREE.OctahedronGeometry(0.50, 0), mats.trimMat);
      shield.position.set(-1.10, 1.52, 0.40);
      shield.scale.set(0.25, 1.1, 0.85);
      root.add(shield);
    }
  }

  addSubdomainAttachments(root, monster, mats, animParts);
  root.userData.animParts = animParts;
  root.userData.monster = monster;
  return root;
}

// Offscreen 3D -> 2D Bayer-dithered sprite baker
class SpriteBaker {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = SPRITE_SIZE;
    this.canvas.height = SPRITE_SIZE;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false, preserveDrawingBuffer: true });
    this.renderer.setSize(SPRITE_SIZE, SPRITE_SIZE, false);
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    // Telephoto camera for flat classic 1999 pre-rendered 3D-to-2D sprite projection!
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    this.camera.position.set(2.1, 2.45, 7.6);
    this.camera.lookAt(0, 1.55, 0);

    this.amb = new THREE.AmbientLight("#6d7da8", 0.95);
    this.key = new THREE.DirectionalLight("#fff6e3", 2.0);
    this.key.position.set(4.5, 8.5, 6.5);
    this.rim = new THREE.DirectionalLight("#00e5ff", 1.25);
    this.rim.position.set(-6, 3.5, -5);
    this.scene.add(this.amb, this.key, this.rim);

    this.cache = new Map();
  }

  bake(monster, dither = true) {
    const key = `${monster.id}|${dither ? "d" : "c"}`;
    if (this.cache.has(key)) return this.cache.get(key);

    this.rim.color = new THREE.Color(monster.realm.accent);
    const mesh = buildCreatureMesh(monster);
    this.scene.add(mesh);

    const ap = mesh.userData.animParts;
    const frames = [];

    for (let f = 0; f < FRAME_COUNT; f++) {
      const phase = (f / FRAME_COUNT) * Math.PI * 2;
      mesh.position.y = (ap.baseY || 0) + Math.sin(phase) * 0.11;
      mesh.rotation.y = -0.32 + Math.sin(phase) * 0.08;
      for (const s of ap.spinners) s.mesh.rotation[s.axis] = phase;
      for (const w of ap.wings) w.mesh.rotation.z = w.baseZ + w.side * Math.sin(phase) * 0.28;
      for (const seg of ap.segments) seg.mesh.position.x = seg.baseX + Math.sin(phase + seg.idx * 0.7) * 0.16;

      this.renderer.render(this.scene, this.camera);

      // Copy WebGL frame onto 2D sprite canvas + apply authentic 1999 Bayer dithering & crisp cutout
      const frameCanvas = document.createElement("canvas");
      frameCanvas.width = SPRITE_SIZE;
      frameCanvas.height = SPRITE_SIZE;
      const ctx = frameCanvas.getContext("2d");
      ctx.drawImage(this.canvas, 0, 0);

      if (dither) {
        const img = ctx.getImageData(0, 0, SPRITE_SIZE, SPRITE_SIZE);
        const d = img.data;
        const levels = 10; // ~1999 256-color GIF feel
        const step = 255 / (levels - 1);
        for (let y = 0; y < SPRITE_SIZE; y++) {
          const bRow = BAYER_4X4[y & 3];
          for (let x = 0; x < SPRITE_SIZE; x++) {
            const idx = (y * SPRITE_SIZE + x) * 4;
            if (d[idx + 3] < 110) {
              d[idx + 3] = 0; // Crisp 1-bit GIF transparency cutout!
              continue;
            }
            d[idx + 3] = 255;
            const threshold = (bRow[x & 3] / 16 - 0.5) * step * 0.85;
            d[idx] = Math.max(0, Math.min(255, Math.round((d[idx] + threshold) / step) * step));
            d[idx + 1] = Math.max(0, Math.min(255, Math.round((d[idx + 1] + threshold) / step) * step));
            d[idx + 2] = Math.max(0, Math.min(255, Math.round((d[idx + 2] + threshold) / step) * step));
          }
        }
        ctx.putImageData(img, 0, 0);
      }
      frames.push(frameCanvas);
    }

    this.scene.remove(mesh);
    if (this.cache.size > 48) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, frames);
    return frames;
  }

  getThumbDataUrl(monster) {
    const frames = this.bake(monster, true);
    return frames[0].toDataURL("image/png");
  }
}

const baker = new SpriteBaker();

export function getCreatureThumb(monster) {
  return baker.getThumbDataUrl(monster);
}

// 2D Retro-Bryce Stage (renders the pre-rendered 2D projected sprites at crisp 8 FPS!)
export class BryceStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.mode = "showcase"; // "showcase" | "battle"
    this.dither = true;
    this.realm = null;
    this.sprites = []; // [{ monster, frames, flip, homeX, lunge, flash }]
    this.fx = [];      // [{ fromX, toX, color, t }]
    this.frameIdx = 0;
    this.lastFrameTime = 0;

    this.resize();
    window.addEventListener("resize", () => this.resize());
    requestAnimationFrame((ts) => this._loop(ts));
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect?.width || 640));
    const h = Math.max(260, Math.floor(rect?.height || 400));
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx.imageSmoothingEnabled = false;
  }

  setDither(enabled) {
    this.dither = Boolean(enabled);
    for (const s of this.sprites) {
      s.frames = baker.bake(s.monster, this.dither);
    }
  }

  exportCurrentPng() {
    if (!this.sprites.length) return null;
    return this.sprites[0].frames[0].toDataURL("image/png");
  }

  showSingle(monster) {
    this.mode = "showcase";
    this.realm = monster.realm;
    this.sprites = [{
      monster,
      frames: baker.bake(monster, this.dither),
      flip: false,
      lunge: 0,
      flash: 0,
    }];
  }

  showBattle(playerMonster, enemyMonster) {
    this.mode = "battle";
    this.realm = enemyMonster.realm;
    this.sprites = [
      { monster: playerMonster, frames: baker.bake(playerMonster, this.dither), flip: true, lunge: 0, flash: 0 },
      { monster: enemyMonster, frames: baker.bake(enemyMonster, this.dither), flip: false, lunge: 0, flash: 0 },
    ];
  }

  triggerAttack(attackerIdx, colorHex = "#38e8ff") {
    if (this.sprites.length < 2) return;
    this.sprites[attackerIdx].lunge = 1.0;
    this.sprites[1 - attackerIdx].flash = 1.0;
    this.fx.push({
      fromIdx: attackerIdx,
      toIdx: 1 - attackerIdx,
      color: colorHex,
      t: 0,
    });
  }

  _drawBryceBackdrop(w, h) {
    const ctx = this.ctx;
    const r = this.realm || { skyTop: "#090f24", skyMid: "#1e3a6e", skyHorizon: "#ff9b42", groundA: "#111a33", groundB: "#2a4173", sunColor: "#ffe28a" };
    const horizonY = Math.floor(h * 0.62);

    // Classic Bryce 3D gradient sky
    const skyG = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyG.addColorStop(0, r.skyTop);
    skyG.addColorStop(0.58, r.skyMid);
    skyG.addColorStop(1, r.skyHorizon);
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, w, horizonY);

    // Bryce Horizon Sun
    const sunR = Math.min(w, h) * 0.11;
    ctx.save();
    ctx.beginPath();
    ctx.arc(w * 0.5, horizonY - sunR * 0.45, sunR, 0, Math.PI * 2);
    ctx.fillStyle = r.sunColor;
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.restore();

    // Classic 2D Perspective Checkerboard Ground Plane
    ctx.fillStyle = r.groundA;
    ctx.fillRect(0, horizonY, w, h - horizonY);
    const rows = 9;
    const cols = 12;
    for (let row = 0; row < rows; row++) {
      const t0 = Math.pow(row / rows, 1.8);
      const t1 = Math.pow((row + 1) / rows, 1.8);
      const y0 = horizonY + t0 * (h - horizonY);
      const y1 = horizonY + t1 * (h - horizonY);
      const spread0 = 0.55 + t0 * 2.4;
      const spread1 = 0.55 + t1 * 2.4;
      for (let col = -cols; col < cols; col++) {
        if ((row + col) % 2 !== 0) continue;
        const x00 = w * 0.5 + (col / cols) * w * spread0;
        const x01 = w * 0.5 + ((col + 1) / cols) * w * spread0;
        const x11 = w * 0.5 + ((col + 1) / cols) * w * spread1;
        const x10 = w * 0.5 + (col / cols) * w * spread1;
        ctx.fillStyle = r.groundB;
        ctx.beginPath();
        ctx.moveTo(x00, y0); ctx.lineTo(x01, y0); ctx.lineTo(x11, y1); ctx.lineTo(x10, y1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Horizon mist line
    const mistG = ctx.createLinearGradient(0, horizonY - 14, 0, horizonY + 26);
    mistG.addColorStop(0, "rgba(0,0,0,0)");
    mistG.addColorStop(0.5, r.skyHorizon + "88");
    mistG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mistG;
    ctx.fillRect(0, horizonY - 14, w, 40);
  }

  _drawSprite(s, cx, cy, drawSize) {
    const ctx = this.ctx;
    const img = s.frames[this.frameIdx % s.frames.length];

    // Grounded elliptical shadow
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + drawSize * 0.40, drawSize * 0.30, drawSize * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(cx, cy);
    if (s.flip) ctx.scale(-1, 1);
    if (s.flash > 0.15) {
      ctx.filter = `brightness(${1 + s.flash * 1.4})`;
    }
    ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    ctx.restore();
  }

  _loop(ts) {
    requestAnimationFrame((t) => this._loop(t));
    // Authentic 8 FPS pre-rendered GIF frame cadence
    if (ts - this.lastFrameTime > 125) {
      this.frameIdx = (this.frameIdx + 1) % FRAME_COUNT;
      this.lastFrameTime = ts;
    }

    const w = this.canvas.width;
    const h = this.canvas.height;
    this._drawBryceBackdrop(w, h);

    if (this.mode === "showcase" && this.sprites.length >= 1) {
      const drawSize = Math.min(w, h) * 0.76;
      this._drawSprite(this.sprites[0], w * 0.5, h * 0.56, drawSize);
    } else if (this.mode === "battle" && this.sprites.length >= 2) {
      const drawSize = Math.min(w * 0.44, h * 0.66);
      const posX = [w * 0.27, w * 0.73];
      const posY = h * 0.58;

      this.sprites.forEach((s, idx) => {
        if (s.lunge > 0) s.lunge = Math.max(0, s.lunge - 0.06);
        if (s.flash > 0) s.flash = Math.max(0, s.flash - 0.055);
        const dir = idx === 0 ? 1 : -1;
        const offset = Math.sin(s.lunge * Math.PI) * (w * 0.14) * dir;
        const shake = s.flash > 0 ? Math.sin(ts * 0.08) * 6 * s.flash : 0;
        this._drawSprite(s, posX[idx] + offset + shake, posY, drawSize);
      });

      // 2D pixel energy projectile bursts
      const ctx = this.ctx;
      for (let i = this.fx.length - 1; i >= 0; i--) {
        const fx = this.fx[i];
        fx.t += 0.075;
        const px = posX[fx.fromIdx] + (posX[fx.toIdx] - posX[fx.fromIdx]) * Math.min(1, fx.t);
        const py = posY - Math.sin(fx.t * Math.PI) * 38;
        ctx.save();
        ctx.fillStyle = fx.color;
        ctx.shadowColor = fx.color;
        ctx.shadowBlur = 14;
        ctx.fillRect(px - 10, py - 10, 20, 20);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(px - 5, py - 5, 10, 10);
        ctx.restore();
        if (fx.t >= 1) this.fx.splice(i, 1);
      }
    }
  }
}
