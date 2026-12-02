// NetRift 3D — Main Application Controller (Hunter, Subdomain Explorer, 3D Combat, Vault, Fusion)
import { generateMonster, fuseDomains } from "./genetics.js";
import { BryceStage, getCreatureThumb } from "./bryce3d.js";
import { bryceAudio } from "./audio.js";

const BOSSES = [
  { label: "root.arpa (Lv.15 Root Bastion)", url: "root.arpa", level: 15 },
  { label: "archive.org (Lv.25 Aether Keeper)", url: "wayback.archive.org/web", level: 25 },
  { label: "darkspyre.net (Lv.40 Void Sovereign)", url: "shade.darkspyre.net/tower", level: 40 },
  { label: "kernel.org (Lv.55 Apex Core)", url: "git.kernel.org/pub/scm", level: 55 },
];

const stage = new BryceStage(document.getElementById("stageCanvas"));

let currentWild = generateMonster("whitemask.com");
let vault = JSON.parse(localStorage.getItem("netrift3d_vault") || "[]");
let activeVaultIdx = 0;
let battleState = null;

if (vault.length === 0) {
  vault.push({ url: "whitemask.com", level: 8, exp: 0 });
  vault.push({ url: "en.wikipedia.org", level: 8, exp: 0 });
  saveVault();
}

function saveVault() {
  localStorage.setItem("netrift3d_vault", JSON.stringify(vault));
}

function getActiveFighter() {
  const entry = vault[activeVaultIdx] || vault[0] || { url: "whitemask.com", level: 8, exp: 0 };
  const m = generateMonster(entry.url, entry.level);
  m.exp = entry.exp || 0;
  return m;
}

function renderMonsterSummary(m) {
  document.getElementById("hudName").textContent = `${m.name} — Lv.${m.level}`;
  document.getElementById("hudSub").textContent = `${m.realm.name} ${m.archetype.name} • ${m.caste.label}`;
  document.getElementById("hudRarity").textContent = `${m.rarity} • DNA #${m.dnaHash}`;

  document.getElementById("dnaTld").textContent = `.${m.parsed.tld} (${m.realm.name})`;
  document.getElementById("dnaDomain").textContent = `${m.parsed.rootDomain} (${m.archetype.name})`;
  document.getElementById("dnaSub").textContent = m.parsed.subdomain ? `${m.parsed.subdomain}. (${m.caste.label})` : "root (Sovereign)";
  document.getElementById("dnaPath").textContent = m.parsed.path || "/ (Pure Bloodline)";

  document.getElementById("sHp").textContent = m.stats.maxHp;
  document.getElementById("sAtk").textContent = m.stats.atk;
  document.getElementById("sDef").textContent = m.stats.def;
  document.getElementById("sSpd").textContent = m.stats.spd;
  document.getElementById("sMag").textContent = m.stats.mag;

  const skWrap = document.getElementById("hunterSkills");
  skWrap.innerHTML = m.skills.map(s =>
    `<div class="skill-btn" style="cursor:default;"><strong>${s.name}</strong><small>${s.desc}</small></div>`
  ).join("");
}

function scanUrl(rawUrl, silent = false) {
  const input = document.getElementById("urlInput");
  if (rawUrl != null) input.value = rawUrl;
  currentWild = generateMonster(input.value);
  stage.showSingle(currentWild);
  renderMonsterSummary(currentWild);
  if (!silent) bryceAudio.sfxScan();
}

function exploreSubdomain(sub) {
  const root = currentWild.parsed.rootDomain;
  const path = currentWild.parsed.path;
  const next = (sub ? `${sub}.` : "") + root + path;
  scanUrl(next);
}

function captureCurrent() {
  if (!vault.some(v => v.url === currentWild.url)) {
    vault.push({ url: currentWild.url, level: currentWild.level, exp: 0 });
    activeVaultIdx = vault.length - 1;
    saveVault();
    renderVault();
    renderFusionSelectors();
    bryceAudio.sfxCapture();
    setHuntMsg(`Captured ${currentWild.name} (${currentWild.url}) into your 3D Vault!`);
  } else {
    setHuntMsg(`${currentWild.url} is already archived in your 3D Vault.`);
  }
}

function setHuntMsg(msg) {
  document.getElementById("huntMsg").textContent = msg;
}

// === TABS ===
function setTab(tabId) {
  document.querySelectorAll(".tab-pane").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".top-nav .tab-btn").forEach(el => el.classList.remove("active"));
  document.getElementById("tab-" + tabId).classList.add("active");
  document.querySelector(`.top-nav .tab-btn[data-tab="${tabId}"]`)?.classList.add("active");

  if (tabId === "hunter") {
    stage.showSingle(currentWild);
    renderMonsterSummary(currentWild);
  } else if (tabId === "battle") {
    if (!battleState) startBattleWith(currentWild);
    else stage.showBattle(battleState.player, battleState.enemy);
  } else if (tabId === "vault") {
    renderVault();
    const m = getActiveFighter();
    stage.showSingle(m);
    renderMonsterSummary(m);
  } else if (tabId === "fusion") {
    renderFusionSelectors();
    previewFusion();
  }
}

// === 3D BATTLE ARENA ===
function startBattleWith(enemyMonster) {
  const player = getActiveFighter();
  battleState = {
    player,
    enemy: enemyMonster,
    pHp: player.stats.maxHp,
    eHp: enemyMonster.stats.maxHp,
    pDefBoost: 1,
    eDefBoost: 1,
    cd: 0,
    over: false,
    log: [`Battle initiated: ${player.name} (${player.url}) vs ${enemyMonster.name} (${enemyMonster.url})!`],
  };
  stage.showBattle(player, enemyMonster);
  renderBattleUI();
}

function elemMult(atkRealm, defRealm) {
  if (atkRealm.strongAgainst === defRealm.id) return 1.35;
  if (atkRealm.weakAgainst === defRealm.id) return 0.78;
  return 1.0;
}

function renderBattleUI() {
  if (!battleState) return;
  const { player, enemy, pHp, eHp, over, cd, log } = battleState;
  document.getElementById("bPlayerLabel").textContent = `${player.name} (Lv.${player.level} ${player.realm.name})`;
  document.getElementById("bEnemyLabel").textContent = `${enemy.name} (Lv.${enemy.level} ${enemy.realm.name})`;
  document.getElementById("bPlayerHpTxt").textContent = `${pHp} / ${player.stats.maxHp} HP`;
  document.getElementById("bEnemyHpTxt").textContent = `${eHp} / ${enemy.stats.maxHp} HP`;
  document.getElementById("bPlayerHpBar").style.width = `${Math.max(0, (pHp / player.stats.maxHp) * 100)}%`;
  document.getElementById("bEnemyHpBar").style.width = `${Math.max(0, (eHp / enemy.stats.maxHp) * 100)}%`;

  const btns = document.getElementById("battleSkills");
  btns.innerHTML = "";
  player.skills.forEach((sk, idx) => {
    const b = document.createElement("button");
    b.className = "skill-btn";
    const onCd = sk.type === "ultimate" && cd > 0;
    b.disabled = over || onCd;
    b.innerHTML = `<strong>${sk.name}${onCd ? ` (CD ${cd})` : ""}</strong><small>${sk.desc}</small>`;
    b.onclick = () => executeTurn(idx);
    btns.appendChild(b);
  });

  const logEl = document.getElementById("battleLog");
  logEl.textContent = log.join("\n");
  logEl.scrollTop = logEl.scrollHeight;
}

function executeTurn(skillIdx) {
  if (!battleState || battleState.over) return;
  const st = battleState;
  const sk = st.player.skills[skillIdx];

  if (st.cd > 0) st.cd--;
  if (sk.type === "guard") {
    const heal = Math.round(st.player.stats.maxHp * 0.25);
    st.pHp = Math.min(st.player.stats.maxHp, st.pHp + heal);
    st.pDefBoost = 1.35;
    bryceAudio.sfxHeal();
    st.log.push(`${st.player.name} uses ${sk.name}! Restores ${heal} HP & raises Aegis.`);
  } else {
    const isMag = sk.type === "elemental" || sk.type === "ultimate";
    const atkStat = isMag ? st.player.stats.mag : st.player.stats.atk;
    const mult = isMag ? elemMult(st.player.realm, st.enemy.realm) : 1.0;
    const raw = (atkStat * sk.power * mult) - st.enemy.stats.def * st.eDefBoost * 0.35;
    const dmg = Math.max(8, Math.round(raw * (0.9 + Math.random() * 0.2)));
    st.eHp = Math.max(0, st.eHp - dmg);
    st.eDefBoost = 1;
    if (sk.type === "ultimate") st.cd = 2;
    stage.triggerAttack(0, st.player.colors.glow);
    isMag ? bryceAudio.sfxBurst() : bryceAudio.sfxHit();
    const eff = mult > 1.1 ? " (Super Effective!)" : mult < 0.9 ? " (Resisted)" : "";
    st.log.push(`${st.player.name} unleashes ${sk.name} for ${dmg} DMG!${eff}`);
  }

  if (st.eHp <= 0) {
    st.over = true;
    const xpGain = 25 + st.enemy.level * 6;
    const entry = vault[activeVaultIdx];
    if (entry) {
      entry.exp = (entry.exp || 0) + xpGain;
      if (entry.exp >= entry.level * 30) {
        entry.exp = 0;
        entry.level = Math.min(99, entry.level + 1);
        st.log.push(`VICTORY! +${xpGain} XP — ${st.player.name} leveled up to Lv.${entry.level}!`);
      } else {
        st.log.push(`VICTORY! ${st.enemy.name} dissolved. +${xpGain} XP.`);
      }
      saveVault();
      renderVault();
    }
    bryceAudio.sfxCapture();
    renderBattleUI();
    return;
  }

  // Enemy counterattack after brief 3D animation beat
  setTimeout(() => {
    if (!battleState || battleState.over) return;
    const eSk = st.enemy.skills[Math.random() < 0.22 ? 2 : Math.random() < 0.55 ? 1 : 0];
    if (eSk.type === "guard") {
      const heal = Math.round(st.enemy.stats.maxHp * 0.18);
      st.eHp = Math.min(st.enemy.stats.maxHp, st.eHp + heal);
      st.eDefBoost = 1.3;
      bryceAudio.sfxHeal();
      st.log.push(`${st.enemy.name} activates ${eSk.name} (+${heal} HP).`);
    } else {
      const isMag = eSk.type === "elemental";
      const atkStat = isMag ? st.enemy.stats.mag : st.enemy.stats.atk;
      const mult = isMag ? elemMult(st.enemy.realm, st.player.realm) : 1.0;
      const raw = (atkStat * eSk.power * mult) - st.player.stats.def * st.pDefBoost * 0.35;
      const dmg = Math.max(6, Math.round(raw * (0.9 + Math.random() * 0.2)));
      st.pHp = Math.max(0, st.pHp - dmg);
      st.pDefBoost = 1;
      stage.triggerAttack(1, st.enemy.colors.glow);
      bryceAudio.sfxHit();
      st.log.push(`${st.enemy.name} strikes with ${eSk.name} for ${dmg} DMG!`);
    }
    if (st.pHp <= 0) {
      st.over = true;
      st.log.push(`DEFEAT! ${st.player.name} retreated to the Vault.`);
    }
    renderBattleUI();
  }, 420);

  renderBattleUI();
}

// === VAULT ===
function renderVault() {
  const list = document.getElementById("vaultList");
  list.innerHTML = "";
  vault.forEach((entry, idx) => {
    const m = generateMonster(entry.url, entry.level);
    const row = document.createElement("div");
    row.className = "vault-item" + (idx === activeVaultIdx ? " selected" : "");
    const thumb = getCreatureThumb(m);
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;">
        <img src="${thumb}" alt="${m.name}" style="width:44px;height:44px;image-rendering:pixelated;background:#040814;border:1px solid #284b7a;border-radius:6px;">
        <div>
          <strong style="color:#ffd166;">${m.name}</strong> <span style="font-size:0.76rem;color:#38e8ff;">Lv.${m.level} ${m.realm.name} ${m.archetype.name}</span>
          <div style="font-size:0.72rem;color:#8faad0;">${m.url} • ${m.caste.label}</div>
        </div>
      </div>
      <div style="display:flex;gap:5px;">
        <button class="btn" data-act="select">${idx === activeVaultIdx ? "Active" : "Select"}</button>
        <button class="btn danger" data-act="del">×</button>
      </div>
    `;
    row.onclick = (e) => {
      if (e.target.dataset.act === "del") {
        if (vault.length <= 1) return;
        vault.splice(idx, 1);
        activeVaultIdx = Math.min(activeVaultIdx, vault.length - 1);
        saveVault();
        renderVault();
        renderFusionSelectors();
        return;
      }
      activeVaultIdx = idx;
      renderVault();
      stage.showSingle(m);
      renderMonsterSummary(m);
    };
    list.appendChild(row);
  });
}

// === DOMAIN FUSION LAB ===
function renderFusionSelectors() {
  const selA = document.getElementById("fuseA");
  const selB = document.getElementById("fuseB");
  const opts = vault.map((v, i) => {
    const m = generateMonster(v.url, v.level);
    return `<option value="${v.url}">${m.name} (${v.url})</option>`;
  }).join("");
  selA.innerHTML = opts;
  selB.innerHTML = opts;
  if (vault.length > 1) selB.selectedIndex = 1;
}

function previewFusion() {
  const a = document.getElementById("fuseA").value;
  const b = document.getElementById("fuseB").value;
  if (!a || !b) return;
  const fusedUrl = fuseDomains(a, b);
  const m = generateMonster(fusedUrl, Math.max(10, getActiveFighter().level + 2));
  document.getElementById("fusionPreviewTxt").textContent = `Hybrid Domain: ${fusedUrl} → ${m.name} (${m.realm.name} ${m.archetype.name} • ${m.caste.label})`;
  stage.showSingle(m);
  renderMonsterSummary(m);
}

function commitFusion() {
  const a = document.getElementById("fuseA").value;
  const b = document.getElementById("fuseB").value;
  if (!a || !b) return;
  const fusedUrl = fuseDomains(a, b);
  const lv = Math.max(10, getActiveFighter().level + 2);
  if (!vault.some(v => v.url === fusedUrl)) {
    vault.push({ url: fusedUrl, level: lv, exp: 0 });
    activeVaultIdx = vault.length - 1;
    saveVault();
    renderVault();
    renderFusionSelectors();
    bryceAudio.sfxCapture();
    document.getElementById("fusionPreviewTxt").textContent = `Fused & captured ${fusedUrl} into your 3D Vault!`;
  } else {
    document.getElementById("fusionPreviewTxt").textContent = `${fusedUrl} is already in your Vault.`;
  }
}

// === INIT ===
document.querySelectorAll(".top-nav .tab-btn").forEach(btn => {
  btn.addEventListener("click", () => setTab(btn.dataset.tab));
});
document.getElementById("scanBtn").addEventListener("click", () => scanUrl());
document.getElementById("urlInput").addEventListener("keydown", (e) => { if (e.key === "Enter") scanUrl(); });
document.getElementById("captureBtn").addEventListener("click", captureCurrent);
document.getElementById("battleWildBtn").addEventListener("click", () => {
  startBattleWith(currentWild);
  setTab("battle");
});
document.getElementById("ditherBtn").addEventListener("click", (e) => {
  stage.setDither(!stage.dither);
  e.target.textContent = stage.dither ? "Dither: On" : "Dither: Off";
});
document.getElementById("exportPngBtn").addEventListener("click", () => {
  const url = stage.exportCurrentPng();
  if (!url) return;
  const a = document.createElement("a");
  a.href = url;
  a.download = `${currentWild.name.toLowerCase()}-${currentWild.parsed.rootDomain}.png`;
  a.click();
});
document.getElementById("muteBtn").addEventListener("click", (e) => {
  const muted = bryceAudio.toggleMute();
  e.target.textContent = muted ? "Audio: Off" : "Audio: On";
});
document.body.addEventListener("pointerdown", () => bryceAudio.startAmbient(), { once: true });

document.querySelectorAll("[data-sub]").forEach(el => {
  el.addEventListener("click", () => exploreSubdomain(el.dataset.sub));
});
document.querySelectorAll("[data-preset]").forEach(el => {
  el.addEventListener("click", () => scanUrl(el.dataset.preset));
});

const bossSel = document.getElementById("bossSelect");
bossSel.innerHTML = `<option value="wild">Current Scanned Domain</option>` +
  BOSSES.map((b, i) => `<option value="${i}">${b.label}</option>`).join("");
document.getElementById("startBossBtn").addEventListener("click", () => {
  const val = bossSel.value;
  if (val === "wild") startBattleWith(currentWild);
  else {
    const b = BOSSES[Number(val)];
    startBattleWith(generateMonster(b.url, b.level));
  }
});

document.getElementById("fuseA").addEventListener("change", previewFusion);
document.getElementById("fuseB").addEventListener("change", previewFusion);
document.getElementById("fuseBtn").addEventListener("click", commitFusion);

// Boot with whitemask.com!
scanUrl("whitemask.com", true);
renderVault();
renderFusionSelectors();
