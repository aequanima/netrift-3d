# NetRift 3D

A spiritual sequel to late-1990s web-hunting monster RPGs: **every domain, subdomain, and URL path deterministically generates a unique low-poly 3D creature** rendered in a real-time **Bryce 3D-inspired** WebGL horizon.

**Play Live:** https://aequanima.github.io/netrift-3d/

---

## Hierarchical URL Genetics

Every URL is decomposed into four deterministic genetic tiers (`js/genetics.js`):

1. **TLD (`.com`, `.org`, `.edu`, `.gov`, `.io`, `.net`, `.jp`, `.fusion`, …) → Elemental Realm & Bryce Sky**
   - Controls the 8 Elemental Realms (`Solar`, `Aether`, `Lumen`, `Bastion`, `Cyber`, `Void`, `Tide`, `Ember`), reflective checkerboard horizon palette, sky gradient dome, and elemental battle advantages.
2. **Root Domain (`whitemask.com`, `wikipedia.org`, `nasa.gov`, `github.com`, …) → Bloodline & 3D Body Plan**
   - Deterministically selects one of 12 procedural low-poly Bryce 3D body rigs (`Biped Mech`, `Winged Wyvern`, `Ocular Orb`, `Arachnid Strider`, `Quadruped Fang`, `Monolith Golem`, `Serpent Leviathan`, `Phantom Wraith`, `Metaball Cluster`, `Crowned Sentinel`, `Solar Raptor`, `Prism Knight`), proportions, head/horn/eye geometry, and procedural True Name.
3. **Subdomain (`api.`, `docs.`, `dev.`, `mail.`, `shop.`, `en.`, …) → Evolutionary Caste & Attachments**
   - Sibling subdomains share the root domain's bloodline silhouette while mutating with distinct 3D caste attachments (`Relay Halo`, `Archive Shards`, `Courier Wings`, `Citadel Crown`, `Firewall Spines`, `Proxy Satellites`, `Bastion Pauldrons`).
4. **Path / Query (`/wiki/Dragon`, `/pub/scm`, …) → Individual Specimen & Rarity**
   - Modulates individual stats, hue tint, signature skill, and rolls for rare **Iridescent Chrome** specimens.

## Features
- **Real-Time Procedural Bryce 3D Engine (`js/bryce3d.js`):** Three.js WebGL specular-Phong low-poly creatures on an infinite reflective checkerboard horizon with drag-to-orbit, scroll-to-zoom, and 3D battle lunge/projectile animations.
- **Subdomain Explorer:** Mutate any domain across subdomains (`root`, `api.`, `docs.`, `dev.`, `mail.`, `shop.`, `archive.`) in one click.
- **3D Turn-Based Battle Arena:** Battle any scanned URL or curated Apex Domain Bosses (`root.arpa`, `archive.org`, `darkspyre.net`, `kernel.org`) with XP & level-up progression.
- **Domain Fusion Lab:** Splice any two captured domains into a deterministic `.fusion` hybrid creature.
- **Zero-Dependency WebAudio Synth (`js/audio.js`):** Procedural late-1990s ambient arpeggio synth and combat SFX.

## Local Run
```powershell
python -m http.server 8770
```
Open `http://127.0.0.1:8770/`.
