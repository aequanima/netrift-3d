// NetRift 3D — Deterministic Hierarchical URL Genetics Engine
// TLD -> Elemental Realm & Bryce Sky
// Root Domain -> Species Bloodline, 3D Body Plan & Proportions
// Subdomain -> Caste, Evolutionary Attachments & Silhouette Mutations
// Path/Query -> Individual Specimen Stats, Hue Shift, Rarity & Moveset

export function hash32(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const REALMS = [
  {
    id: "solar", name: "Solar",
    skyTop: "#120826", skyMid: "#7d2948", skyHorizon: "#ff9b42",
    fog: "#4a1c38", groundA: "#2a1220", groundB: "#6e2c3e",
    primary: "#ff9436", secondary: "#ffd166", accent: "#ff3b5c",
    sunColor: "#ffe28a", strongAgainst: "aether", weakAgainst: "tide",
    material: "chrome-gold"
  },
  {
    id: "aether", name: "Aether",
    skyTop: "#051923", skyMid: "#0d4a4d", skyHorizon: "#6fffe9",
    fog: "#0b353c", groundA: "#082026", groundB: "#175e5a",
    primary: "#2ee6a6", secondary: "#80ffea", accent: "#c7ff66",
    sunColor: "#b8fff4", strongAgainst: "tide", weakAgainst: "solar",
    material: "jade-glass"
  },
  {
    id: "lumen", name: "Lumen",
    skyTop: "#1b2848", skyMid: "#5b79b8", skyHorizon: "#fff1c1",
    fog: "#3f5785", groundA: "#26324d", groundB: "#788cb8",
    primary: "#f2f6ff", secondary: "#ffd97d", accent: "#78d5ff",
    sunColor: "#ffffff", strongAgainst: "void", weakAgainst: "bastion",
    material: "marble-pearl"
  },
  {
    id: "bastion", name: "Bastion",
    skyTop: "#090d16", skyMid: "#1e2f4d", skyHorizon: "#6384b3",
    fog: "#17243b", groundA: "#111824", groundB: "#314666",
    primary: "#7a93b8", secondary: "#c7d8f0", accent: "#38b6ff",
    sunColor: "#a8c7ff", strongAgainst: "lumen", weakAgainst: "ember",
    material: "titanium"
  },
  {
    id: "cyber", name: "Cyber",
    skyTop: "#07041c", skyMid: "#241059", skyHorizon: "#00f0ff",
    fog: "#180d40", groundA: "#0b0824", groundB: "#1b2861",
    primary: "#00e5ff", secondary: "#ff2fd6", accent: "#b7ff2a",
    sunColor: "#7df9ff", strongAgainst: "bastion", weakAgainst: "void",
    material: "holo-chrome"
  },
  {
    id: "void", name: "Void",
    skyTop: "#05020d", skyMid: "#2b0c4f", skyHorizon: "#a84dff",
    fog: "#1d0936", groundA: "#0e051c", groundB: "#34145c",
    primary: "#9d4edd", secondary: "#e0aaff", accent: "#ff4791",
    sunColor: "#d99bff", strongAgainst: "cyber", weakAgainst: "lumen",
    material: "obsidian-glass"
  },
  {
    id: "tide", name: "Tide",
    skyTop: "#031026", skyMid: "#0d3b66", skyHorizon: "#56cfe1",
    fog: "#0b2e52", groundA: "#061b33", groundB: "#185a82",
    primary: "#38b6ff", secondary: "#90e0ef", accent: "#72efdd",
    sunColor: "#caf0f8", strongAgainst: "solar", weakAgainst: "aether",
    material: "aqua-chrome"
  },
  {
    id: "ember", name: "Ember",
    skyTop: "#140507", skyMid: "#5c1414", skyHorizon: "#ff5400",
    fog: "#3b0e0e", groundA: "#1c0909", groundB: "#591d14",
    primary: "#ff5400", secondary: "#ffbd00", accent: "#ff0054",
    sunColor: "#ff9e00", strongAgainst: "bastion", weakAgainst: "tide",
    material: "molten-bronze"
  },
];

const TLD_REALM_MAP = {
  com: 0, tv: 0, biz: 0, store: 0, shop: 0,
  org: 1, eco: 1, green: 1, museum: 1, int: 1,
  edu: 2, ac: 2, info: 2, wiki: 2,
  gov: 3, mil: 3, law: 3, bank: 3, arpa: 3,
  io: 4, ai: 4, dev: 4, app: 4, tech: 4, codes: 4,
  net: 5, xyz: 5, dark: 5, onion: 5, space: 5,
  jp: 6, uk: 6, ca: 6, au: 6, co: 6, me: 6, gg: 6,
  fusion: 7, red: 7, fire: 7, de: 7, ru: 7,
};

export const ARCHETYPES = [
  { id: "mech", name: "Biped Mech", statBias: { hp: 1.05, atk: 1.15, def: 1.15, spd: 0.85, mag: 0.85 } },
  { id: "wyvern", name: "Winged Wyvern", statBias: { hp: 1.05, atk: 1.15, def: 0.95, spd: 1.10, mag: 1.00 } },
  { id: "ocular", name: "Ocular Orb", statBias: { hp: 0.90, atk: 0.85, def: 0.90, spd: 1.15, mag: 1.30 } },
  { id: "arachnid", name: "Arachnid Strider", statBias: { hp: 0.95, atk: 1.10, def: 1.05, spd: 1.20, mag: 0.85 } },
  { id: "quadruped", name: "Quadruped Fang", statBias: { hp: 1.05, atk: 1.20, def: 0.95, spd: 1.15, mag: 0.80 } },
  { id: "golem", name: "Monolith Golem", statBias: { hp: 1.30, atk: 1.10, def: 1.30, spd: 0.65, mag: 0.85 } },
  { id: "serpent", name: "Serpent Leviathan", statBias: { hp: 1.10, atk: 1.00, def: 0.95, spd: 1.15, mag: 1.05 } },
  { id: "wraith", name: "Phantom Wraith", statBias: { hp: 0.85, atk: 0.95, def: 0.85, spd: 1.20, mag: 1.30 } },
  { id: "metaball", name: "Metaball Cluster", statBias: { hp: 1.25, atk: 0.90, def: 1.10, spd: 0.85, mag: 1.10 } },
  { id: "sentinel", name: "Crowned Sentinel", statBias: { hp: 1.05, atk: 1.05, def: 1.15, spd: 0.95, mag: 1.05 } },
  { id: "raptor", name: "Solar Raptor", statBias: { hp: 0.90, atk: 1.15, def: 0.85, spd: 1.30, mag: 0.95 } },
  { id: "knight", name: "Prism Knight", statBias: { hp: 1.10, atk: 1.15, def: 1.15, spd: 0.95, mag: 0.95 } },
];

export const SUBDOMAIN_CASTES = [
  { id: "apex", label: "Root Sovereign", attachment: "none", bonus: "Balanced Core" },
  { id: "halo", label: "Relay Halo", attachment: "halo", bonus: "+12% Mag" },
  { id: "shards", label: "Archive Shards", attachment: "shards", bonus: "+12% Def" },
  { id: "wings", label: "Courier Wings", attachment: "wings", bonus: "+14% Spd" },
  { id: "crown", label: "Citadel Crown", attachment: "crown", bonus: "+12% HP" },
  { id: "spikes", label: "Firewall Spines", attachment: "spikes", bonus: "+14% Atk" },
  { id: "satellites", label: "Proxy Satellites", attachment: "satellites", bonus: "+8% Mag / +8% Spd" },
  { id: "pauldrons", label: "Bastion Pauldrons", attachment: "pauldrons", bonus: "+10% Def / +8% Atk" },
];

const SUBDOMAIN_HINT_MAP = {
  api: 1, gateway: 1, edge: 1, cdn: 1,
  docs: 2, wiki: 2, en: 2, archive: 2, library: 2,
  mail: 3, smtp: 3, chat: 3, news: 3, blog: 3,
  admin: 4, root: 4, auth: 4, login: 4, gov: 4,
  dev: 5, git: 5, code: 5, test: 5, staging: 5, beta: 5,
  m: 6, mobile: 6, app: 6, cloud: 6, sync: 6,
  shop: 7, store: 7, pay: 7, bank: 7, vault: 7,
};

const SYLLABLES_A = ["Zy", "Xe", "Ka", "Vo", "Or", "Lu", "Ny", "Th", "Ra", "Cy", "Ae", "Dr", "Qu", "Ve", "So", "Kr", "My", "Ph", "Al", "Ix"];
const SYLLABLES_B = ["ra", "lo", "vi", "ne", "th", "ka", "zu", "mi", "ro", "sa", "xi", "do", "fe", "gu", "pa", "te", "li", "no", "wa", "cy"];
const SYLLABLES_C = ["x", "n", "r", "s", "th", "v", "k", "on", "is", "ar", "el", "os", "um", "ia", "ex", "or"];

const SKILL_PREFIXES = ["Hyper", "Prism", "Chrome", "Phase", "Pulse", "Nova", "Null", "Vortex", "Aegis", "Vector", "Echo", "Fractal"];
const SKILL_NOUNS = {
  solar: ["Flare", "Corona", "Lance", "Helios"],
  aether: ["Bloom", "Prism", "Lattice", "Resonance"],
  lumen: ["Ray", "Halo", "Choir", "Beacon"],
  bastion: ["Bulwark", "Anvil", "Citadel", "Hammer"],
  cyber: ["Packet", "Overflow", "Cipher", "Laser"],
  void: ["Rift", "Eclipse", "Siphon", "Singularity"],
  tide: ["Surge", "Vortex", "Tempest", "Cascade"],
  ember: ["Cinder", "Magma", "Furnace", "Shatter"],
};

export function parseDomainUrl(input) {
  let raw = (input || "").trim();
  if (!raw) raw = "whitemask.com";
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(raw)) {
    raw = "https://" + raw;
  }
  let host = "whitemask.com";
  let path = "/";
  try {
    const u = new URL(raw);
    host = (u.hostname || "whitemask.com").toLowerCase().replace(/\.$/, "");
    path = (u.pathname || "/") + (u.search || "");
  } catch {
    host = raw.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase() || "whitemask.com";
    path = "/";
  }

  const labels = host.split(".").filter(Boolean);
  let tld = "net";
  let rootDomain = host;
  let subdomain = "";

  if (labels.length === 1) {
    tld = "local";
    rootDomain = labels[0];
  } else if (labels.length === 2) {
    tld = labels[1];
    rootDomain = `${labels[0]}.${labels[1]}`;
  } else {
    // Handle common 2-part ccTLDs like co.uk, co.jp, com.au
    const last2 = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
    const isTwoPart = /^(co|com|org|gov|edu|ac)\.(uk|jp|au|nz|kr|br)$/.test(last2);
    if (isTwoPart && labels.length >= 3) {
      tld = labels[labels.length - 1];
      rootDomain = labels.slice(-3).join(".");
      subdomain = labels.slice(0, -3).join(".");
    } else {
      tld = labels[labels.length - 1];
      rootDomain = labels.slice(-2).join(".");
      subdomain = labels.slice(0, -2).join(".");
    }
  }

  // Treat bare "www" as root sovereign (no mutation), any other subdomain mutates caste!
  const effectiveSub = subdomain === "www" ? "" : subdomain;
  const cleanPath = path === "/" ? "" : path;
  const normalized = `${effectiveSub ? effectiveSub + "." : ""}${rootDomain}${cleanPath}`;

  return { raw, host, tld, rootDomain, subdomain: effectiveSub, path: cleanPath, normalized };
}

function hslShiftHex(hex, hueDelta, satMult = 1, lightDelta = 0) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  h = (h + hueDelta + 10) % 1;
  s = Math.max(0.15, Math.min(1, s * satMult));
  l = Math.max(0.18, Math.min(0.85, l + lightDelta));

  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const rr = Math.round(hue2rgb(p, q, h + 1 / 3) * 255);
  const gg = Math.round(hue2rgb(p, q, h) * 255);
  const bb = Math.round(hue2rgb(p, q, h - 1 / 3) * 255);
  return "#" + [rr, gg, bb].map(v => v.toString(16).padStart(2, "0")).join("");
}

export function generateMonster(inputUrl, levelOverride = null) {
  const parsed = parseDomainUrl(inputUrl);

  // 4 independent hierarchical PRNG streams!
  const tldSeed = hash32("TLD:" + parsed.tld);
  const domainSeed = hash32("DOM:" + parsed.rootDomain);
  const subSeed = hash32("SUB:" + parsed.rootDomain + ":" + (parsed.subdomain || "ROOT"));
  const pathSeed = hash32("PATH:" + parsed.normalized);

  const rDom = mulberry32(domainSeed);
  const rSub = mulberry32(subSeed);
  const rPath = mulberry32(pathSeed);

  // 1. TLD -> Elemental Realm & Bryce Sky
  const realmIdx = Object.prototype.hasOwnProperty.call(TLD_REALM_MAP, parsed.tld)
    ? TLD_REALM_MAP[parsed.tld]
    : (tldSeed % REALMS.length);
  const realm = REALMS[realmIdx];

  // 2. Root Domain -> Archetype & Core 3D Body Proportions
  const archIdx = Math.floor(rDom() * ARCHETYPES.length);
  const archetype = ARCHETYPES[archIdx];

  // Procedural True Name (domain defines root name, subdomain adds title)
  const sylCount = 2 + Math.floor(rDom() * 2);
  let name = SYLLABLES_A[Math.floor(rDom() * SYLLABLES_A.length)];
  for (let i = 1; i < sylCount; i++) {
    name += SYLLABLES_B[Math.floor(rDom() * SYLLABLES_B.length)];
  }
  if (rDom() > 0.35) name += SYLLABLES_C[Math.floor(rDom() * SYLLABLES_C.length)];

  // 3. Subdomain -> Caste & Attachment Mutations
  let casteIdx = 0;
  if (parsed.subdomain) {
    const firstPart = parsed.subdomain.split(".")[0];
    if (Object.prototype.hasOwnProperty.call(SUBDOMAIN_HINT_MAP, firstPart)) {
      casteIdx = SUBDOMAIN_HINT_MAP[firstPart];
    } else {
      casteIdx = 1 + (subSeed % (SUBDOMAIN_CASTES.length - 1));
    }
  }
  const caste = SUBDOMAIN_CASTES[casteIdx];

  // 4. 3D Bryce Geometry Genome (domain sets silhouette, subdomain mutates attachments/scale, path tints)
  const hueShift = (rDom() - 0.5) * 0.22 + (parsed.subdomain ? (rSub() - 0.5) * 0.14 : 0) + (parsed.path ? (rPath() - 0.5) * 0.10 : 0);
  const isIridescent = rPath() < 0.08; // 8% Shiny Bryce Chrome specimen!

  const colors = {
    body: isIridescent ? "#e8f7ff" : hslShiftHex(realm.primary, hueShift, 1.05, (rDom() - 0.5) * 0.12),
    trim: hslShiftHex(realm.secondary, hueShift * 0.6, 1.1, 0.05),
    glow: hslShiftHex(realm.accent, (rSub() - 0.5) * 0.18, 1.2, 0.06),
  };

  const genome = {
    bodyScaleX: 0.78 + rDom() * 0.52,
    bodyScaleY: 0.80 + rDom() * 0.55,
    bodyScaleZ: 0.78 + rDom() * 0.52,
    headStyle: Math.floor(rDom() * 5),     // 0: sphere, 1: icosahedron, 2: octahedron, 3: visor-box, 4: cone-helm
    torsoStyle: Math.floor(rDom() * 5),    // 0: dodecahedron, 1: tapered-cylinder, 2: lathe-egg, 3: crystal-octa, 4: twin-sphere
    eyeCount: [1, 2, 2, 2, 3, 4][Math.floor(rDom() * 6)],
    hornStyle: Math.floor(rDom() * 5),     // 0: none, 1: twin-curved, 2: central-spire, 3: antennae, 4: crest-fin
    tailStyle: Math.floor(rDom() * 4),     // 0: none, 1: segmented, 2: crystal-blade, 3: twin-ribbon
    wingSpan: 0.75 + rDom() * 0.75,
    limbThickness: 0.75 + rDom() * 0.55,
    floatHeight: 0.15 + rDom() * 0.45,
    spinSpeed: 0.35 + rSub() * 0.65,
    roughness: isIridescent ? 0.06 : (0.12 + rDom() * 0.28),
    metalness: isIridescent ? 0.95 : (0.45 + rDom() * 0.45),
    flatShading: rDom() > 0.35,
    subAttachment: caste.attachment,
    subCount: 2 + Math.floor(rSub() * 4),
    isIridescent,
  };

  // Level & Stats (domain base + subdomain caste bonus + path variance)
  const level = levelOverride != null
    ? Math.max(1, Math.min(99, levelOverride))
    : Math.max(1, Math.min(60, 5 + (parsed.subdomain ? 4 : 0) + Math.min(20, parsed.path.length) + Math.floor(rPath() * 10)));

  const b = archetype.statBias;
  const scale = 1 + (level - 1) * 0.14;
  const stats = {
    maxHp: Math.round((72 + rDom() * 26 + rPath() * 14) * b.hp * scale * (caste.id === "crown" ? 1.12 : 1)),
    atk: Math.round((16 + rDom() * 10 + rPath() * 6) * b.atk * scale * (caste.id === "spikes" ? 1.14 : caste.id === "pauldrons" ? 1.08 : 1)),
    def: Math.round((14 + rDom() * 10 + rPath() * 6) * b.def * scale * (caste.id === "shards" ? 1.12 : caste.id === "pauldrons" ? 1.10 : 1)),
    spd: Math.round((15 + rDom() * 10 + rPath() * 6) * b.spd * scale * (caste.id === "wings" ? 1.14 : caste.id === "satellites" ? 1.08 : 1)),
    mag: Math.round((16 + rDom() * 10 + rPath() * 6) * b.mag * scale * (caste.id === "halo" ? 1.12 : caste.id === "satellites" ? 1.08 : 1)),
  };

  // 4 Deterministic Skills
  const nouns = SKILL_NOUNS[realm.id];
  const p1 = SKILL_PREFIXES[Math.floor(rDom() * SKILL_PREFIXES.length)];
  const p2 = SKILL_PREFIXES[Math.floor(rSub() * SKILL_PREFIXES.length)];
  const p3 = SKILL_PREFIXES[Math.floor(rPath() * SKILL_PREFIXES.length)];
  const skills = [
    { name: `${p1} Strike`, type: "physical", power: 1.05, desc: "Direct kinetic impact." },
    { name: `${realm.name} ${nouns[Math.floor(rDom() * nouns.length)]}`, type: "elemental", power: 1.32, desc: `Channels ${realm.name} energy.` },
    { name: `${p2} Aegis`, type: "guard", power: 0.35, desc: "Boosts defense & restores 25% HP." },
    { name: `${p3} ${nouns[Math.floor(rPath() * nouns.length)]}`, type: "ultimate", power: 1.65, cooldown: 2, desc: `Signature ${parsed.rootDomain} domain burst.` },
  ];

  const rarity = isIridescent ? "Iridescent Chrome" : (parsed.subdomain && parsed.path ? "Mutated Specimen" : parsed.subdomain ? "Subdomain Caste" : "Root Bloodline");

  return {
    id: `${parsed.normalized}@${level}`,
    url: parsed.normalized,
    parsed,
    name,
    title: parsed.subdomain ? `${name} of ${parsed.subdomain}` : name,
    level,
    exp: 0,
    realm,
    archetype,
    caste,
    rarity,
    colors,
    genome,
    stats,
    skills,
    dnaHash: (domainSeed ^ subSeed ^ pathSeed).toString(16).toUpperCase().padStart(8, "0"),
  };
}

export function fuseDomains(urlA, urlB) {
  const a = parseDomainUrl(urlA);
  const b = parseDomainUrl(urlB);
  const stemA = a.rootDomain.split(".")[0].slice(0, 8);
  const stemB = b.rootDomain.split(".")[0].slice(0, 8);
  const sub = a.subdomain || b.subdomain || "hybrid";
  return `${sub}.${stemA}-x-${stemB}.fusion`;
}
