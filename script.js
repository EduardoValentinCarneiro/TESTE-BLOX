import * as THREE from 'three';

/* Pirate Legends 3D — jogo original de aventura pirata em um único módulo. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const rand = (min, max) => min + Math.random() * (max - min);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const UI = {
  canvas: $('#game-canvas'), hud: $('#hud'), loadingFill: $('#loading-fill'), loadingLabel: $('#loading-label'),
  healthFill: $('#health-fill'), healthText: $('#health-text'), energyFill: $('#energy-fill'), energyText: $('#energy-text'),
  location: $('#location-name'), locationSub: $('#location-subtitle'), teamBadge: $('#team-badge'), teamName: $('#team-name'),
  questTitle: $('#quest-title'), questDescription: $('#quest-description'), questStatus: $('#quest-status'),
  questFill: $('#quest-progress-fill'), questProgress: $('#quest-progress-text'), interaction: $('#interaction-prompt'),
  interactionLabel: $('#interaction-label'), skills: $('#skills-panel'), hotbar: $('#hotbar'), toast: $('#toast-stack'),
  damageLayer: $('#damage-layer'), fruitGrid: $('#fruit-grid'), fruitLabel: $('#equipped-fruit-label'),
  fruitHotbarName: $('#fruit-hotbar-name'), fruitHotbarIcon: $('#fruit-hotbar-icon'), minimap: $('#minimap'),
  bossBar: $('#boss-bar'), bossFill: $('#boss-fill'), bossName: $('#boss-name'), bossLevel: $('#boss-level'),
  haki: $('#haki-overlay'), flash: $('#flash-overlay'), cinematic: $('#cinematic-bars'), mobileSkills: $('#mobile-skills')
};

const FRUITS = {
  flame: {
    name: 'Chama', icon: '🔥', rarity: 'LENDÁRIA', colors: ['#b9292d', '#2a0c18'], accent: 0xff5b22,
    skills: [
      { key: 'Z', name: 'Punho Flamejante', mastery: 1, damage: 920, cooldown: 4, energy: 260, type: 'fireball' },
      { key: 'X', name: 'Coluna Solar', mastery: 80, damage: 1180, cooldown: 7, energy: 420, type: 'pillar' },
      { key: 'C', name: 'Investida Infernal', mastery: 160, damage: 1350, cooldown: 9, energy: 520, type: 'flameDash' },
      { key: 'V', name: 'Imperador Meteoro', mastery: 280, damage: 1860, cooldown: 15, energy: 880, type: 'meteor' },
      { key: 'F', name: 'Voo Incandescente', mastery: 50, damage: 650, cooldown: 6, energy: 340, type: 'flight' }
    ]
  },
  ice: {
    name: 'Gelo', icon: '❄️', rarity: 'LENDÁRIA', colors: ['#2d9ad1', '#0a2349'], accent: 0x71e5ff,
    skills: [
      { key: 'Z', name: 'Lanças Glaciais', mastery: 1, damage: 860, cooldown: 4, energy: 250, type: 'iceSpears' },
      { key: 'X', name: 'Solo Congelado', mastery: 70, damage: 1050, cooldown: 7, energy: 390, type: 'frozenGround' },
      { key: 'C', name: 'Onda Glacial', mastery: 150, damage: 1320, cooldown: 9, energy: 530, type: 'iceWave' },
      { key: 'V', name: 'Mundo Zero', mastery: 300, damage: 1900, cooldown: 16, energy: 930, type: 'absoluteZero' },
      { key: 'F', name: 'Caminho de Gelo', mastery: 40, damage: 420, cooldown: 5, energy: 280, type: 'icePath' }
    ]
  },
  light: {
    name: 'Luz', icon: '☀️', rarity: 'MÍTICA', colors: ['#d99016', '#392411'], accent: 0xffe45c,
    skills: [
      { key: 'Z', name: 'Raio Luminoso', mastery: 1, damage: 980, cooldown: 4, energy: 280, type: 'lightBeam' },
      { key: 'X', name: 'Chute Relâmpago', mastery: 90, damage: 1220, cooldown: 7, energy: 410, type: 'flashKick' },
      { key: 'C', name: 'Barragem Prisma', mastery: 180, damage: 1420, cooldown: 10, energy: 620, type: 'prismBarrage' },
      { key: 'V', name: 'Julgamento Solar', mastery: 300, damage: 2050, cooldown: 17, energy: 980, type: 'solarJudgment' },
      { key: 'F', name: 'Voo de Luz', mastery: 60, damage: 580, cooldown: 5, energy: 350, type: 'lightFlight' }
    ]
  },
  dragon: {
    name: 'Dragão', icon: '🐉', rarity: 'MÍTICA', colors: ['#6b2db7', '#1b102f'], accent: 0xb45cff,
    skills: [
      { key: 'Z', name: 'Garra Dracônica', mastery: 1, damage: 1040, cooldown: 5, energy: 300, type: 'dragonClaw' },
      { key: 'X', name: 'Sopro Celestial', mastery: 100, damage: 1340, cooldown: 8, energy: 480, type: 'dragonBreath' },
      { key: 'C', name: 'Ascensão do Dragão', mastery: 190, damage: 1510, cooldown: 11, energy: 680, type: 'dragonRise' },
      { key: 'V', name: 'Fúria do Imperador', mastery: 350, damage: 2200, cooldown: 18, energy: 1100, type: 'dragonBurst' },
      { key: 'F', name: 'Asas Místicas', mastery: 70, damage: 640, cooldown: 6, energy: 380, type: 'dragonFlight' }
    ]
  }
};

const EQUIPMENT = {
  combat: {
    category: 'ESTILO DE LUTA', name: 'COMBAT V2', basic: 'Soco Titânico', icon: '✊',
    skills: [
      { key: 'Z', name: 'Impacto Sísmico', mastery: 1, damage: 1050, cooldown: 6, energy: 300, type: 'impactRush' },
      { key: 'X', name: 'Ascensão do Dragão', mastery: 80, damage: 1480, cooldown: 11, energy: 520, type: 'groundBreaker' }
    ]
  },
  gun: {
    category: 'ARMA DE LONGO ALCANCE', name: 'STORMLOCK', basic: 'Tiro Rápido', icon: '✦',
    skills: [
      { key: 'Z', name: 'Disparo Perfurante', mastery: 1, damage: 1150, cooldown: 6, energy: 280, type: 'piercingShot' },
      { key: 'X', name: 'Chuva de Balas', mastery: 120, damage: 1580, cooldown: 12, energy: 600, type: 'bulletRain' }
    ]
  },
  sword: {
    category: 'ESPADA MÍTICA', name: 'TRIPLE DARK BLADE', basic: 'Corte Triplo', icon: '⚔',
    skills: [
      { key: 'Z', name: 'Crescente Tríplice', mastery: 1, damage: 1260, cooldown: 7, energy: 340, type: 'tripleCrescent' },
      { key: 'X', name: 'Ciclone do Abismo', mastery: 150, damage: 1760, cooldown: 13, energy: 700, type: 'abyssCyclone' }
    ]
  }
};

const SAVE_KEY = 'pirate-legends-save-v1';
const defaultSave = { team: null, fruit: 'flame', coins: 25340500, fragments: 8250, sound: true };
let save = { ...defaultSave };
try { save = { ...defaultSave, ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') }; } catch { save = { ...defaultSave }; }
if (!FRUITS[save.fruit]) save.fruit = 'flame';
if (save.team && !['pirate', 'marine'].includes(save.team)) save.team = null;
const persist = () => localStorage.setItem(SAVE_KEY, JSON.stringify(save));
const LOW_POWER = matchMedia('(pointer: coarse)').matches;
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  mode: 'LOADING', paused: false, team: save.team || 'pirate', equipment: 'combat', fruit: save.fruit,
  hp: 14850, maxHp: 14850, energy: 12400, maxEnergy: 12400, velocityY: 0, grounded: false, swimming: false,
  dashTimer: 0, dashCooldown: 0, teleportCooldown: 0, haki: false, hakiTime: 0, hakiCooldown: 0,
  cooldowns: new Map(), combo: 0, comboReset: 0, quest: { active: false, kills: 0, goal: 5, complete: false },
  nearby: null, lastHit: 0, invulnerable: 0, coins: save.coins, fragments: save.fragments,
  mobileMove: new THREE.Vector2(), inputLocked: false, cameraShake: 0, targetBoss: null, flight: null, sessionEpoch: 0
};

class AudioManager {
  constructor() { this.ctx = null; this.enabled = save.sound; }
  unlock() { if (!this.enabled) return; this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); }
  tone(freq = 440, duration = .1, type = 'sine', volume = .05, slide = 0) {
    if (!this.enabled) return; this.unlock(); if (!this.ctx) return;
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now); if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + duration);
    gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(gain).connect(this.ctx.destination); osc.start(now); osc.stop(now + duration);
  }
  hit(heavy = false) { this.tone(heavy ? 90 : 160, heavy ? .22 : .1, 'sawtooth', heavy ? .09 : .05, -50); }
  whoosh() { this.tone(240, .16, 'triangle', .04, 380); }
  magic(color = 'light') { this.tone(color === 'dark' ? 120 : 520, .35, 'sine', .055, color === 'dark' ? -40 : 260); }
  reward() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, .22, 'sine', .045, 60), i * 90)); }
}
const audio = new AudioManager();

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x80c9df, .00235);
const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, .1, 1400);
const renderer = new THREE.WebGLRenderer({ canvas: UI.canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.35 : 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const SHARED = {
  up: new THREE.Vector3(0, 1, 0), v1: new THREE.Vector3(), v2: new THREE.Vector3(), v3: new THREE.Vector3(),
  color: new THREE.Color(), ray: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
};

class World {
  constructor() {
    this.groundMeshes = []; this.colliders = []; this.interactables = []; this.decorations = [];
    this.islands = [{ x: -78, z: 0, type: 'pirate', name: 'ILHA INICIAL PIRATA' }, { x: 78, z: 8, type: 'marine', name: 'ILHA INICIAL MARINHA' }];
    this.waterBase = null; this.water = null; this.marker = null;
    this.buildLights(); this.buildSky(); this.buildOcean();
    this.buildIsland(this.islands[0]); this.buildIsland(this.islands[1]); this.buildSeaDetails();
    this.buildTeleportMarker();
  }
  mat(color, roughness = .78, metalness = 0) { return new THREE.MeshStandardMaterial({ color, roughness, metalness }); }
  addMesh(geometry, material, parent, x, y, z, shadow = true) {
    const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); mesh.castShadow = shadow; mesh.receiveShadow = shadow; parent.add(mesh); return mesh;
  }
  box(parent, size, color, pos, shadow = true, roughness = .8) {
    return this.addMesh(new THREE.BoxGeometry(size[0], size[1], size[2]), this.mat(color, roughness), parent, pos[0], pos[1], pos[2], shadow);
  }
  buildLights() {
    scene.add(new THREE.HemisphereLight(0xdff7ff, 0x40512c, 2.7));
    const sun = new THREE.DirectionalLight(0xffefca, 3.3); sun.position.set(-90, 125, 65); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -155, right: 155, top: 155, bottom: -155, near: .5, far: 400 });
    sun.shadow.bias = -.00025; scene.add(sun);
    const rim = new THREE.DirectionalLight(0x6ec8ff, .8); rim.position.set(100, 45, -120); scene.add(rim);
  }
  buildSky() {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(620, 32, 18), new THREE.ShaderMaterial({
      side: THREE.BackSide, uniforms: { topColor: { value: new THREE.Color(0x278bd0) }, bottomColor: { value: new THREE.Color(0xd6f5ff) }, offset: { value: 28 }, exponent: { value: .72 } },
      vertexShader: 'varying vec3 vWorldPosition; void main(){ vec4 wp=modelMatrix*vec4(position,1.0); vWorldPosition=wp.xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 topColor; uniform vec3 bottomColor; uniform float offset; uniform float exponent; varying vec3 vWorldPosition; void main(){ float h=normalize(vWorldPosition+vec3(0.0,offset,0.0)).y; gl_FragColor=vec4(mix(bottomColor,topColor,max(pow(max(h,0.0),exponent),0.0)),1.0); }'
    })); scene.add(sky);
    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(10, 18, 12), new THREE.MeshBasicMaterial({ color: 0xffe8a0 })); sunDisc.position.set(-220, 95, -360); scene.add(sunDisc);
    for (let i = 0; i < 18; i++) {
      const cloud = new THREE.Group(); const cloudMat = new THREE.MeshLambertMaterial({ color: i % 3 ? 0xffffff : 0xdff3ff, transparent: true, opacity: .78 });
      const count = 3 + (i % 4); for (let j = 0; j < count; j++) { const p = this.addMesh(new THREE.SphereGeometry(rand(6, 12), 9, 6), cloudMat, cloud, j * 8, rand(-2, 3), rand(-3, 3), false); p.scale.y = rand(.55, .85); }
      const angle = (i / 18) * Math.PI * 2; cloud.position.set(Math.cos(angle) * rand(150, 340), rand(55, 115), Math.sin(angle) * rand(150, 340)); cloud.userData.speed = rand(.25, .6); scene.add(cloud); this.decorations.push(cloud);
    }
  }
  buildOcean() {
    const geo = new THREE.PlaneGeometry(1000, 1000, 55, 55); this.waterBase = Float32Array.from(geo.attributes.position.array);
    const mat = new THREE.MeshPhysicalMaterial({ color: 0x087fae, roughness: .22, metalness: .08, clearcoat: .9, transparent: true, opacity: .94, flatShading: true });
    this.water = new THREE.Mesh(geo, mat); this.water.rotation.x = -Math.PI / 2; this.water.position.y = -1.35; this.water.receiveShadow = true; scene.add(this.water);
    const shallow = new THREE.Mesh(new THREE.CircleGeometry(220, 64), new THREE.MeshBasicMaterial({ color: 0x28c8d7, transparent: true, opacity: .1, depthWrite: false }));
    shallow.rotation.x = -Math.PI / 2; shallow.position.y = -1.05; scene.add(shallow);
  }
  buildIsland(data) {
    const group = new THREE.Group(); group.position.set(data.x, 0, data.z); scene.add(group); data.group = group;
    const isPirate = data.type === 'pirate';
    this.addMesh(new THREE.CylinderGeometry(46, 34, 11, 28), this.mat(isPirate ? 0x865d3a : 0x75838d), group, 0, 1, 0);
    const sand = this.addMesh(new THREE.CylinderGeometry(47.5, 44, 3, 28), this.mat(0xe9ca82), group, 0, 6.3, 0);
    const grass = this.addMesh(new THREE.CylinderGeometry(42, 45, 2.1, 28), this.mat(isPirate ? 0x4ca84f : 0x58ad70), group, 0, 8.3, 0);
    this.groundMeshes.push(grass, sand);
    const pathMat = this.mat(isPirate ? 0xc79056 : 0xd9d9cd);
    const path1 = this.addMesh(new THREE.BoxGeometry(51, .18, 6), pathMat, group, 2, 9.4, 0, false); path1.rotation.y = .18;
    const path2 = this.addMesh(new THREE.BoxGeometry(6, .19, 42), pathMat, group, 0, 9.42, 0, false); path2.rotation.y = -.12;
    if (isPirate) this.buildPirateVillage(data); else this.buildMarineFort(data);
    this.buildPalms(data, isPirate ? 11 : 8); this.buildRocks(data); this.buildDock(data); this.buildQuestNPC(data); this.buildFruitPickup(data); this.buildChest(data);
  }
  buildHouse(data, lx, lz, w, d, h, wallColor, roofColor, roofStyle = 'cone') {
    const g = data.group, y = 9.5 + h / 2; this.box(g, [w, h, d], wallColor, [lx, y, lz]);
    if (roofStyle === 'cone') { const roof = this.addMesh(new THREE.ConeGeometry(Math.max(w, d) * .72, 4, 4), this.mat(roofColor), g, lx, 9.5 + h + 2, lz); roof.rotation.y = Math.PI / 4; }
    else this.box(g, [w + 1.2, 1.1, d + 1.2], roofColor, [lx, 9.5 + h + .55, lz]);
    this.box(g, [1.7, 2.8, .25], 0x4b2c1a, [lx, 10.9, lz + d / 2 + .14]);
    for (const sx of [-1, 1]) this.box(g, [1.2, 1.2, .2], 0x8ee4ff, [lx + sx * w * .28, 12.4, lz + d / 2 + .15], false, .2);
    this.colliders.push({ minX: data.x + lx - w / 2 - .5, maxX: data.x + lx + w / 2 + .5, minZ: data.z + lz - d / 2 - .5, maxZ: data.z + lz + d / 2 + .5 });
  }
  buildPirateVillage(data) {
    this.buildHouse(data, -14, -13, 10, 9, 7, 0x8c4c32, 0xc74438); this.buildHouse(data, 7, -17, 11, 8, 6, 0xad623b, 0xdc5a37);
    this.buildHouse(data, -18, 12, 8, 8, 6, 0x965438, 0xbe3933); this.buildHouse(data, 12, 14, 13, 10, 8, 0x7c3f2d, 0xd14d32);
    this.addMesh(new THREE.CylinderGeometry(5, 6, 15, 10), this.mat(0x6d3a2a), data.group, 24, 16.7, -3);
    const roof = this.addMesh(new THREE.ConeGeometry(7.4, 5, 8), this.mat(0xb52f35), data.group, 24, 26.4, -3); roof.rotation.y = .2;
    this.colliders.push({ minX: data.x + 18, maxX: data.x + 30, minZ: data.z - 9, maxZ: data.z + 3 }); this.buildFlag(data.group, 0, 9.5, -27, 0xbe263a, 'pirate');
    const sign = this.box(data.group, [4.8, 1.6, .35], 0x3c2017, [12, 15.6, 19.2]); sign.rotation.z = -.04;
  }
  buildMarineFort(data) {
    const wallColor = 0xe8ece7, trim = 0x2e76ad; this.buildHouse(data, 0, -12, 18, 13, 9, wallColor, trim, 'flat');
    for (const [x, z] of [[-22,-14],[22,-14],[-22,12],[22,12]]) { this.addMesh(new THREE.CylinderGeometry(5.2, 6, 15, 10), this.mat(0xdde4e1), data.group, x, 17, z); this.addMesh(new THREE.CylinderGeometry(6, 6, 1.4, 10), this.mat(trim), data.group, x, 24.8, z); this.colliders.push({ minX: data.x + x - 6, maxX: data.x + x + 6, minZ: data.z + z - 6, maxZ: data.z + z + 6 }); }
    this.box(data.group, [48, 7, 3], wallColor, [0, 13, 20]); this.box(data.group, [48, 1, 4], trim, [0, 17, 20]); this.colliders.push({ minX: data.x - 24, maxX: data.x + 24, minZ: data.z + 18, maxZ: data.z + 22 }); this.buildFlag(data.group, 0, 20, -12, 0x287dc0, 'marine');
    for (let i = -4; i <= 4; i++) this.box(data.group, [3.2, 2.4, 2.8], wallColor, [i * 5.2, 18.7, 20]);
  }
  buildFlag(parent, x, y, z, color, type) {
    this.addMesh(new THREE.CylinderGeometry(.18, .22, 13, 8), this.mat(0x30251f, .5, .25), parent, x, y + 6.5, z);
    const flag = this.addMesh(new THREE.PlaneGeometry(5.5, 3.1, 4, 2), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), parent, x + 2.8, y + 11.5, z, false); flag.rotation.y = Math.PI / 2;
    const mark = this.addMesh(new THREE.CircleGeometry(.62, 16), new THREE.MeshBasicMaterial({ color: type === 'pirate' ? 0xffdf72 : 0xffffff, side: THREE.DoubleSide }), flag, 0, 0, .01, false); mark.position.set(0, 0, .02);
  }
  buildPalms(data, count) {
    for (let i = 0; i < count; i++) { const a = (i / count) * Math.PI * 2 + .32, r = 29 + (i % 3) * 3, g = new THREE.Group(); g.position.set(Math.cos(a) * r, 9.5, Math.sin(a) * r); data.group.add(g); const trunk = this.addMesh(new THREE.CylinderGeometry(.55, .8, 9, 7), this.mat(0x8a5830), g, 0, 4.4, 0); trunk.rotation.z = i % 2 ? .08 : -.06; for (let j = 0; j < 6; j++) { const leaf = this.addMesh(new THREE.ConeGeometry(1.25, 8, 4), this.mat(0x237f43), g, 0, 9, 0); leaf.scale.set(1, .45, .45); leaf.rotation.z = Math.PI / 2.3; leaf.rotation.y = j / 6 * Math.PI * 2; leaf.position.x = Math.cos(leaf.rotation.y) * 3; leaf.position.z = Math.sin(leaf.rotation.y) * 3; } }
  }
  buildRocks(data) { for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + .1, r = 38 + (i % 2) * 4; const rock = this.addMesh(new THREE.DodecahedronGeometry(rand(1.4, 3), 0), this.mat(data.type === 'pirate' ? 0x806247 : 0x71818e), data.group, Math.cos(a) * r, 9.5, Math.sin(a) * r); rock.scale.y = rand(.7, 1.4); rock.rotation.set(rand(0, 1), rand(0, 2), rand(0, 1)); } }
  buildDock(data) {
    const direction = data.type === 'pirate' ? 1 : -1, g = data.group;
    for (let i = 0; i < 7; i++) { const x = direction * (38 + i * 5); this.box(g, [5.2, .8, 8], 0x79502f, [x, 5.7, 0]); for (const z of [-3.2, 3.2]) this.addMesh(new THREE.CylinderGeometry(.35, .45, 8, 7), this.mat(0x4d311f), g, x, 2.2, z); }
    const shipX = direction * 72; this.buildShip(data.x + shipX, data.z, data.type, direction);
    const anchor = new THREE.Group(); anchor.position.set(data.x + direction * 66, 4.3, data.z); scene.add(anchor); const marker = this.addMesh(new THREE.TorusGeometry(3, .22, 8, 32), new THREE.MeshBasicMaterial({ color: 0x35d8ff, transparent: true, opacity: .8 }), anchor, 0, 0, 0, false); marker.rotation.x = Math.PI / 2;
    this.interactables.push({ type: 'travel', group: anchor, team: data.type, label: 'Viajar para a outra ilha', position: anchor.position });
  }
  buildShip(x, z, theme, direction) {
    const ship = new THREE.Group(); ship.position.set(x, -1, z + 7); ship.rotation.y = direction > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(ship);
    const hull = this.addMesh(new THREE.SphereGeometry(7, 12, 8), this.mat(0x4e2d1e), ship, 0, 3, 0); hull.scale.set(1.9, .62, .8); hull.geometry.translate(0, -.6, 0); this.box(ship, [16, .8, 6], 0x81502d, [0, 4.5, 0]);
    for (const mx of [-4, 3]) { this.addMesh(new THREE.CylinderGeometry(.22, .32, 15, 8), this.mat(0x3e281c), ship, mx, 11, 0); const sail = this.addMesh(new THREE.PlaneGeometry(7, 8), new THREE.MeshStandardMaterial({ color: theme === 'pirate' ? 0xf1dfb5 : 0xe8f2f8, side: THREE.DoubleSide, roughness: .9 }), ship, mx + .2, 12, .25); sail.rotation.y = Math.PI / 2; sail.rotation.z = -.05; }
    this.buildFlag(ship, 3, 15, 0, theme === 'pirate' ? 0xb22a39 : 0x287dc0, theme); this.decorations.push(ship); ship.userData.bob = Math.random() * Math.PI * 2;
  }
  buildQuestNPC(data) {
    const local = data.type === 'pirate' ? new THREE.Vector3(-4, 9.5, 22) : new THREE.Vector3(4, 9.5, -28), char = createHumanoid(data.type, true); char.group.position.copy(local).add(new THREE.Vector3(data.x, 0, data.z)); scene.add(char.group);
    this.addMesh(new THREE.CylinderGeometry(.13, .3, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd642, transparent: true, opacity: .42 }), char.group, 0, 11, 0, false); const diamond = this.addMesh(new THREE.OctahedronGeometry(1.1), new THREE.MeshBasicMaterial({ color: 0xffdf57 }), char.group, 0, 16, 0, false);
    this.interactables.push({ type: 'quest', group: char.group, team: data.type, label: 'Falar com Capitão de Missões', position: char.group.position, diamond });
  }
  buildFruitPickup(data) {
    const fruitKeys = data.type === 'pirate' ? ['flame', 'ice'] : ['light', 'dragon'];
    fruitKeys.forEach((key, i) => { const fruit = FRUITS[key], root = new THREE.Group(), lx = i ? 27 : -27, lz = i ? 15 : -7; root.position.set(data.x + lx, 11.2, data.z + lz); scene.add(root); const orb = this.addMesh(new THREE.IcosahedronGeometry(1.55, 1), new THREE.MeshStandardMaterial({ color: fruit.accent, emissive: fruit.accent, emissiveIntensity: .4, roughness: .35 }), root, 0, 0, 0); for (let s = 0; s < 5; s++) { const swirl = this.addMesh(new THREE.TorusGeometry(.38, .09, 6, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }), orb, 0, 0, 0, false); swirl.rotation.set(Math.PI / 2, s, s * .7); swirl.position.set(Math.cos(s * 1.25) * 1.18, Math.sin(s * 1.5) * .8, Math.sin(s * 1.25) * 1.18); } const leaf = this.addMesh(new THREE.ConeGeometry(.55, 1.5, 5), this.mat(0x49c968), root, 0, 1.7, 0); leaf.rotation.z = -.45; this.interactables.push({ type: 'fruit', key, group: root, label: `Comer Fruta da ${fruit.name}`, position: root.position, orb }); });
  }
  buildChest(data) {
    const root = new THREE.Group(); root.position.set(data.x + (data.type === 'pirate' ? 17 : -17), 10.1, data.z + 29); scene.add(root); this.box(root, [3.7, 2, 2.6], 0x7a481f, [0, 1, 0]); const lid = this.addMesh(new THREE.CylinderGeometry(1.32, 1.32, 3.7, 12, 1, false, 0, Math.PI), this.mat(0x9a5b25), root, 0, 2.1, 0); lid.rotation.z = Math.PI / 2; this.box(root, [.45, 2.8, 2.9], 0xf3c84a, [0, 1.55, 0]); this.interactables.push({ type: 'chest', group: root, label: 'Abrir baú do tesouro', position: root.position, opened: false, lid });
  }
  buildSeaDetails() {
    for (let i = 0; i < 18; i++) { const rock = this.addMesh(new THREE.DodecahedronGeometry(rand(1.8, 5), 0), this.mat(0x4b6570), scene, rand(-240, 240), rand(-2, 0), rand(-180, 180)); rock.scale.y = rand(.8, 2); rock.rotation.set(rand(0, 2), rand(0, 2), rand(0, 2)); }
    for (let i = 0; i < 9; i++) { const buoy = this.addMesh(new THREE.ConeGeometry(.7, 1.7, 8), this.mat(i % 2 ? 0xe33f42 : 0xf3d250), scene, rand(-52, 52), -.2, rand(-18, 24)); buoy.userData.bob = i; this.decorations.push(buoy); }
  }
  buildTeleportMarker() { this.marker = new THREE.Group(); const ring = this.addMesh(new THREE.TorusGeometry(1.9, .14, 8, 40), new THREE.MeshBasicMaterial({ color: 0x8a64ff, transparent: true, opacity: .8, depthWrite: false }), this.marker, 0, 0, 0, false); ring.rotation.x = Math.PI / 2; const arrow = this.addMesh(new THREE.ConeGeometry(.5, 1.3, 6), new THREE.MeshBasicMaterial({ color: 0xe3d5ff }), this.marker, 0, 2.1, 0, false); arrow.rotation.z = Math.PI; this.marker.visible = false; scene.add(this.marker); }
  groundHeight(x, z) { for (const island of this.islands) { const d = Math.hypot(x - island.x, z - island.z); if (d < 42.5) return 9.38; if (d < 47.5) return 7.82; const direction = island.type === 'pirate' ? 1 : -1, lx = (x - island.x) * direction; if (lx > 36 && lx < 74 && Math.abs(z - island.z) < 4.3) return 6.15; } return -.4; }
  isBlocked(x, z) { return this.colliders.some((c) => x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ); }
  segmentHit(start, end) {
    const dx = end.x - start.x, dz = end.z - start.z; let nearest = 1;
    for (const c of this.colliders) {
      let low = 0, high = 1;
      for (const [p, q] of [[-dx, start.x - c.minX], [dx, c.maxX - start.x], [-dz, start.z - c.minZ], [dz, c.maxZ - start.z]]) {
        if (Math.abs(p) < 1e-7) { if (q < 0) { low = 2; break; } continue; }
        const t = q / p; if (p < 0) low = Math.max(low, t); else high = Math.min(high, t); if (low > high) break;
      }
      if (low <= high && low >= 0 && low < nearest) nearest = low;
    }
    return nearest < 1 ? nearest : null;
  }
  limitSegment(start, end, padding = .65) {
    const hit = this.segmentHit(start, end); if (hit === null) return end.clone();
    const distance = Math.max(.001, start.distanceTo(end)); return start.clone().lerp(end, Math.max(0, hit - padding / distance));
  }
  nearestIsland(pos) { return this.islands.reduce((a, b) => Math.hypot(pos.x - a.x, pos.z - a.z) < Math.hypot(pos.x - b.x, pos.z - b.z) ? a : b); }
  update(time) {
    const attr = this.water.geometry.attributes.position; for (let i = 0; i < attr.count; i++) { const x = this.waterBase[i * 3], y = this.waterBase[i * 3 + 1]; attr.setZ(i, Math.sin(x * .055 + time * 1.2) * .42 + Math.cos(y * .047 + time * .9) * .3); } attr.needsUpdate = true;
    for (const item of this.interactables) { if (item.diamond) { item.diamond.rotation.y += .022; item.diamond.position.y = 16 + Math.sin(time * 2.2) * .35; } if (item.orb) { item.group.rotation.y += .018; item.group.position.y = 11.2 + Math.sin(time * 2 + item.position.x) * .38; } }
    for (const d of this.decorations) { if (d.userData.speed) d.position.x += d.userData.speed * .012; if (d.position.x > 360) d.position.x = -360; if (d.userData.bob !== undefined) { d.rotation.z = Math.sin(time * 1.1 + d.userData.bob) * .025; d.position.y += Math.sin(time * 1.5 + d.userData.bob) * .0015; } }
    this.marker.rotation.y += .025; if (this.marker.visible) this.marker.scale.setScalar(1 + Math.sin(time * 5) * .08);
  }
}

function createHumanoid(team = 'pirate', npc = false, boss = false) {
  const group = new THREE.Group(), parts = {}, pirate = team === 'pirate', skin = new THREE.MeshStandardMaterial({ color: 0xe9b27c, roughness: .8 }), shirt = new THREE.MeshStandardMaterial({ color: pirate ? (boss ? 0x4b1722 : 0xb52b39) : (boss ? 0x143d73 : 0x2c72b5), roughness: .72 }), dark = new THREE.MeshStandardMaterial({ color: pirate ? 0x24202a : 0xf2f4ef, roughness: .82 }), hair = new THREE.MeshStandardMaterial({ color: pirate ? 0x2a1715 : 0xe8d07d, roughness: .9 }), scale = boss ? 1.2 : 1;
  const make = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  parts.body = make(new THREE.BoxGeometry(3.2 * scale, 3.8 * scale, 1.8 * scale), shirt, 0, 4.1 * scale, 0); parts.head = make(new THREE.BoxGeometry(2.35 * scale, 2.25 * scale, 2.25 * scale), skin, 0, 7.15 * scale, 0); parts.legL = make(new THREE.BoxGeometry(1.2 * scale, 3 * scale, 1.25 * scale), dark, -.82 * scale, 1.5 * scale, 0); parts.legR = make(new THREE.BoxGeometry(1.2 * scale, 3 * scale, 1.25 * scale), dark, .82 * scale, 1.5 * scale, 0); parts.armL = make(new THREE.BoxGeometry(.9 * scale, 3.6 * scale, 1 * scale), skin, -2.05 * scale, 4.15 * scale, 0); parts.armR = make(new THREE.BoxGeometry(.9 * scale, 3.6 * scale, 1 * scale), skin, 2.05 * scale, 4.15 * scale, 0); parts.hair = make(new THREE.BoxGeometry(2.5 * scale, .55 * scale, 2.45 * scale), hair, 0, 8.42 * scale, 0);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 }); parts.eyeL = make(new THREE.BoxGeometry(.24, .24, .1), eyeMat, -.48 * scale, 7.28 * scale, -1.15 * scale); parts.eyeR = make(new THREE.BoxGeometry(.24, .24, .1), eyeMat, .48 * scale, 7.28 * scale, -1.15 * scale);
  if (pirate) make(new THREE.BoxGeometry(3.35 * scale, .45, 1.9 * scale), new THREE.MeshStandardMaterial({ color: 0x382015 }), 0, 2.9 * scale, 0); else { make(new THREE.CylinderGeometry(1.35 * scale, 1.35 * scale, .55, 12), new THREE.MeshStandardMaterial({ color: 0xf4f5ee }), 0, 8.65 * scale, 0); make(new THREE.BoxGeometry(3 * scale, .18, 1.5 * scale), new THREE.MeshStandardMaterial({ color: 0x245f9b }), 0, 8.45 * scale, -.45 * scale); }
  if (!npc) { const cape = make(new THREE.BoxGeometry(3.4, 4.2, .25), new THREE.MeshStandardMaterial({ color: pirate ? 0x701a2e : 0xebf1f5, side: THREE.DoubleSide }), 0, 4.2, 1.05); cape.rotation.x = -.08; parts.cape = cape; }
  return { group, parts, scale };
}

const world = new World();
const playerModel = createHumanoid(state.team, false); scene.add(playerModel.group); const player = playerModel.group; player.position.set(-78, 9.4, 0);

function buildPlayerWeapons() {
  const gun = new THREE.Group(), gunDark = new THREE.MeshStandardMaterial({ color: 0x273443, roughness: .32, metalness: .78 }), gunGold = new THREE.MeshStandardMaterial({ color: 0xf0ba45, roughness: .3, metalness: .7 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 4.7, 10), gunDark); barrel.rotation.x = Math.PI / 2; gun.add(barrel);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(.75, 1.1, 2.4), new THREE.MeshStandardMaterial({ color: 0x6e3e23, roughness: .8 })); stock.position.set(0, -.35, 2.65); gun.add(stock);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.48, .12, 8, 18), gunGold); ring.position.z = -2.15; gun.add(ring); gun.position.set(2.25, 4.6, -1.5); gun.rotation.set(-.18, 0, -.1); player.add(gun);

  const sword = new THREE.Group(), bladeMat = new THREE.MeshStandardMaterial({ color: 0x17131f, emissive: 0x5e20a7, emissiveIntensity: .65, roughness: .25, metalness: .82 }), edgeMat = new THREE.MeshBasicMaterial({ color: 0xb76cff });
  [-.62, 0, .62].forEach((x, i) => { const blade = new THREE.Mesh(new THREE.BoxGeometry(.28, 5.8, .46), bladeMat); blade.position.set(x, .9 + Math.abs(i - 1) * .15, 0); blade.rotation.z = (i - 1) * -.12; sword.add(blade); const edge = new THREE.Mesh(new THREE.BoxGeometry(.06, 5.55, .5), edgeMat); edge.position.set(x - .17, 1, 0); edge.rotation.z = blade.rotation.z; sword.add(edge); const guard = new THREE.Mesh(new THREE.BoxGeometry(1.25, .2, .7), edgeMat); guard.position.set(x, -1.95, 0); guard.rotation.z = blade.rotation.z; sword.add(guard); });
  sword.position.set(2.2, 4.8, -.8); sword.rotation.set(.18, 0, -.15); player.add(sword);
  gun.visible = false; sword.visible = false; return { gun, sword };
}
const playerWeapons = buildPlayerWeapons();
function syncWeaponModels() { playerWeapons.gun.visible = state.equipment === 'gun'; playerWeapons.sword.visible = state.equipment === 'sword'; }

class EnemyManager {
  constructor() { this.enemies = []; this.spawnAll(); }
  spawnAll() { for (const island of world.islands) { const positions = [[-19,-2],[-10,16],[14,-4],[22,12],[-5,-24],[27,-18]]; positions.forEach((p, i) => this.spawn(island.type, island.x + p[0], island.z + p[1], false, i)); this.spawn(island.type, island.x + (island.type === 'pirate' ? 26 : -25), island.z + 26, true, 99); } }
  spawn(team, x, z, boss, index) {
    const model = createHumanoid(team, true, boss), ground = world.groundHeight(x, z); model.group.position.set(x, ground, z); scene.add(model.group);
    const ring = new THREE.Mesh(new THREE.RingGeometry(boss ? 2.8 : 2.1, boss ? 3.15 : 2.4, 28), new THREE.MeshBasicMaterial({ color: team === 'pirate' ? 0xff4860 : 0x4fbaff, transparent: true, opacity: .52, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .06; model.group.add(ring);
    const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(boss ? 5.8 : 4.2, .45), new THREE.MeshBasicMaterial({ color: 0x1b1420, depthTest: false })); hpBg.position.y = boss ? 11.8 : 10; hpBg.renderOrder = 10; model.group.add(hpBg); const hpBar = new THREE.Mesh(new THREE.PlaneGeometry(boss ? 5.5 : 3.9, .28), new THREE.MeshBasicMaterial({ color: 0xff4565, depthTest: false })); hpBar.position.set(0, boss ? 11.8 : 10, .01); hpBar.renderOrder = 11; model.group.add(hpBar);
    const maxHp = boss ? 8200 : 3600; this.enemies.push({ team, boss, index, group: model.group, parts: model.parts, ring, hpBg, hpBar, hp: maxHp, maxHp, spawn: new THREE.Vector3(x, ground, z), alive: true, attackTimer: rand(0, 1), patrolAngle: rand(0, Math.PI * 2), hitFlash: 0, slow: 0, respawn: 0 });
  }
  hostile(enemy) { return enemy.team !== state.team && enemy.alive; }
  activeEnemies() { return this.enemies.filter((e) => this.hostile(e)); }
  nearest(position, max = Infinity, cone = -1) { let best = null, dist = max; const forward = getPlayerForward(); for (const e of this.enemies) { if (!this.hostile(e)) continue; const delta = SHARED.v1.copy(e.group.position).sub(position), d = delta.length(); if (d >= dist || (cone > -1 && delta.normalize().dot(forward) < cone)) continue; best = e; dist = d; } return best; }
  damage(enemy, amount, origin = player.position, knockback = 0, critical = false) {
    if (!enemy || !this.hostile(enemy)) return false; amount = Math.round(amount * rand(.9, 1.1)); enemy.hp = Math.max(0, enemy.hp - amount); enemy.hitFlash = .12; state.lastHit = performance.now(); damageNumber(enemy.group.position.clone().add(new THREE.Vector3(0, enemy.boss ? 12 : 9, 0)), amount, critical); burst(enemy.group.position.clone().add(new THREE.Vector3(0, 4, 0)), critical ? 0xffe35b : 0xff4663, critical ? 15 : 8, critical ? 1.1 : .7); audio.hit(amount > 1200);
    if (knockback) { const dir = SHARED.v2.copy(enemy.group.position).sub(origin).setY(0).normalize(), nx = enemy.group.position.x + dir.x * knockback, nz = enemy.group.position.z + dir.z * knockback; if (!world.isBlocked(nx, nz)) { enemy.group.position.x = nx; enemy.group.position.z = nz; } }
    if (enemy.hp <= 0) this.defeat(enemy); return true;
  }
  defeat(enemy) { enemy.alive = false; enemy.respawn = enemy.boss ? 20 : 12; enemy.group.visible = false; const reward = enemy.boss ? 35000 : 7500; state.coins += reward; save.coins = state.coins; persist(); toast(`${enemy.boss ? 'Capitão derrotado' : 'Inimigo derrotado'} · +$${reward.toLocaleString('pt-BR')}`, 'gold'); if (state.quest.active && !state.quest.complete) { state.quest.kills++; if (state.quest.kills >= state.quest.goal) { state.quest.complete = true; state.coins += 80000; save.coins = state.coins; persist(); audio.reward(); toast('MISSÃO CONCLUÍDA · +$80.000 + 35.000 XP', 'gold'); } updateQuestUI(); } }
  update(dt, time) {
    state.targetBoss = null;
    for (const enemy of this.enemies) {
      if (!enemy.alive) { enemy.respawn -= dt; if (enemy.respawn <= 0) { enemy.alive = true; enemy.hp = enemy.maxHp; enemy.group.position.copy(enemy.spawn); enemy.group.visible = true; } continue; }
      enemy.slow = Math.max(0, enemy.slow - dt); enemy.hitFlash = Math.max(0, enemy.hitFlash - dt); enemy.attackTimer -= dt; const isHostile = this.hostile(enemy), distance = enemy.group.position.distanceTo(player); enemy.ring.material.color.set(isHostile ? 0xff4860 : 0x47e38d); enemy.ring.material.opacity = isHostile ? .52 : .25;
      const ratio = enemy.hp / enemy.maxHp; enemy.hpBar.scale.x = ratio; enemy.hpBar.position.x = -(1 - ratio) * (enemy.boss ? 2.75 : 1.95); enemy.hpBg.lookAt(camera.position); enemy.hpBar.lookAt(camera.position);
      enemy.group.traverse((m) => { if (!m.isMesh || m === enemy.hpBar || m === enemy.hpBg || m === enemy.ring) return; const mat = m.material; if (mat.emissive) { if (enemy.hitFlash > 0) { mat.emissive.set(0xff243e); mat.emissiveIntensity = 1; } else if (state.haki && isHostile && distance < 62) { mat.emissive.set(0x6238ff); mat.emissiveIntensity = .65; } else { mat.emissive.set(0x000000); mat.emissiveIntensity = 0; } } });
      if (enemy.boss && isHostile && distance < 36) state.targetBoss = enemy; if (!isHostile) { enemy.group.rotation.y = Math.sin(time * .3 + enemy.index) * .2; continue; }
      const leash = enemy.group.position.distanceTo(enemy.spawn); let moving = false;
      if (distance < 34 && leash < 46 && state.mode === 'PLAYING') { const dir = SHARED.v1.copy(player.position).sub(enemy.group.position).setY(0), len = dir.length(); dir.normalize(); enemy.group.rotation.y = Math.atan2(dir.x, dir.z); if (len > (enemy.boss ? 5.4 : 4.2)) { const speed = (enemy.boss ? 5.1 : 4.3) * (enemy.slow ? .38 : 1), nx = enemy.group.position.x + dir.x * speed * dt, nz = enemy.group.position.z + dir.z * speed * dt; if (!world.isBlocked(nx, nz)) { enemy.group.position.x = nx; enemy.group.position.z = nz; enemy.group.position.y = world.groundHeight(nx, nz); moving = true; } } else if (enemy.attackTimer <= 0) { enemy.attackTimer = enemy.boss ? 1.15 : 1.7; this.attack(enemy); } }
      else if (leash > 2) { const dir = SHARED.v1.copy(enemy.spawn).sub(enemy.group.position).setY(0).normalize(); enemy.group.position.addScaledVector(dir, dt * 3); enemy.group.position.y = world.groundHeight(enemy.group.position.x, enemy.group.position.z); moving = true; } else { enemy.patrolAngle += dt * .25; enemy.group.rotation.y = enemy.patrolAngle; }
      const swing = moving ? Math.sin(time * 9 + enemy.index) * .55 : 0; enemy.parts.armL.rotation.x = swing; enemy.parts.armR.rotation.x = -swing; enemy.parts.legL.rotation.x = -swing; enemy.parts.legR.rotation.x = swing;
    } updateBossUI();
  }
  attack(enemy) { enemy.parts.armR.rotation.x = -1.4; ringEffect(player.position.clone().setY(player.position.y + .15), enemy.team === 'pirate' ? 0xff4d61 : 0x42b5ff, 1.4, .28); setTimeout(() => { if (!enemy.alive || enemy.group.position.distanceTo(player) > 6 || state.invulnerable > 0 || state.mode !== 'PLAYING' || state.paused) return; damagePlayer(enemy.boss ? 620 : 280); }, 220); }
}
const enemies = new EnemyManager();

const effects = [], projectiles = [];
function registerEffect(object, life, update) { scene.add(object); effects.push({ object, life, max: life, update }); return object; }
function burst(position, color, count = 10, scale = 1) { count = Math.min(count, LOW_POWER ? 8 : 22); for (let i = 0; i < count; i++) { const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(.08, .23) * scale, 0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })); mesh.position.copy(position); const velocity = new THREE.Vector3(rand(-1, 1), rand(.1, 1.3), rand(-1, 1)).normalize().multiplyScalar(rand(5, 13) * scale); registerEffect(mesh, rand(.35, .7), (fx, dt) => { fx.object.position.addScaledVector(velocity, dt); velocity.y -= 10 * dt; fx.object.material.opacity = fx.life / fx.max; }); } }
function ringEffect(position, color, endScale = 5, life = .45) { const mesh = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 8, 42), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9, depthWrite: false })); mesh.position.copy(position); mesh.rotation.x = Math.PI / 2; return registerEffect(mesh, life, (fx) => { const t = 1 - fx.life / fx.max; fx.object.scale.setScalar(lerp(.5, endScale, t)); fx.object.material.opacity = 1 - t; }); }
function slashEffect(position, direction, color, size = 5) { const mesh = new THREE.Mesh(new THREE.RingGeometry(size * .35, size, 34, 1, -.8, 1.6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: false })); mesh.position.copy(position).add(new THREE.Vector3(0, 3, 0)); mesh.lookAt(position.clone().add(direction)); mesh.rotation.z = rand(-.45, .45); registerEffect(mesh, .32, (fx) => { const t = 1 - fx.life / fx.max; fx.object.scale.setScalar(.6 + t * .8); fx.object.material.opacity = 1 - t; }); }
function beamEffect(from, to, color, radius = .3, life = .22) { const dir = to.clone().sub(from), len = dir.length(), mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * .65, len, 10), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9 })); mesh.position.copy(from).add(to).multiplyScalar(.5); mesh.quaternion.setFromUnitVectors(SHARED.up, dir.clone().normalize()); return registerEffect(mesh, life, (fx) => { fx.object.material.opacity = fx.life / fx.max; fx.object.scale.x = fx.object.scale.z = .65 + fx.life / fx.max * .35; }); }
function spawnProjectile({ position, direction, color, speed = 38, damage = 800, radius = 1, life = 2, aoe = 0, pierce = 0, slow = 0 }) { const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, transparent: true, opacity: .95 })); mesh.position.copy(position); scene.add(mesh); projectiles.push({ mesh, velocity: direction.clone().normalize().multiplyScalar(speed), damage, radius, life, aoe, pierce, slow, hit: new Set(), trailTime: 0 }); return mesh; }
function areaDamage(position, radius, damage, color, knockback = 2, slow = 0) { ringEffect(position.clone().setY(position.y + .15), color, radius, .55); burst(position.clone().add(new THREE.Vector3(0, 1, 0)), color, Math.min(26, Math.ceil(radius * 2)), 1.1); for (const enemy of enemies.activeEnemies()) { if (enemy.group.position.distanceTo(position) <= radius + (enemy.boss ? 2 : 0)) { enemies.damage(enemy, damage, position, knockback, Math.random() < .18); if (slow) enemy.slow = Math.max(enemy.slow, slow); } } }
function lineDamage(direction, range, width, damage, color, pierce = 1) { const from = player.position.clone().add(new THREE.Vector3(0, 4.5, 0)), requested = from.clone().add(direction.clone().multiplyScalar(range)), to = world.limitSegment(from, requested, .25), actualRange = from.distanceTo(to); beamEffect(from, to, color, width * .15, .26); const hits = enemies.activeEnemies().filter((e) => { const rel = e.group.position.clone().add(new THREE.Vector3(0, 4, 0)).sub(from), along = rel.dot(direction); if (along < 0 || along > actualRange) return false; return rel.addScaledVector(direction, -along).length() < width + (e.boss ? 2 : 1); }).sort((a, b) => a.group.position.distanceTo(from) - b.group.position.distanceTo(from)).slice(0, pierce); hits.forEach((e, i) => enemies.damage(e, damage * (1 - i * .12), from, 2, i === 0 && Math.random() < .3)); }

const pointer = new THREE.Vector2(0, 0); let cameraYaw = 0, cameraPitch = .28, cameraDistance = 18, pointerDown = null, lookTouch = null;
const keys = new Set(), desiredVelocity = new THREE.Vector3(), currentVelocity = new THREE.Vector3();
function getPlayerForward() { return new THREE.Vector3(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y)).normalize(); }
function getCameraForward() { return new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)).normalize(); }
function getAimPoint(maxRange = 48) { SHARED.ray.setFromCamera(pointer, camera); const hits = SHARED.ray.intersectObjects(world.groundMeshes, false); let point; if (hits.length) point = hits[0].point.clone(); else { SHARED.plane.constant = .4; point = new THREE.Vector3(); if (!SHARED.ray.ray.intersectPlane(SHARED.plane, point)) point = player.position.clone().add(getCameraForward().multiplyScalar(maxRange)); } const delta = point.clone().sub(player.position); if (delta.length() > maxRange) point.copy(player.position).add(delta.normalize().multiplyScalar(maxRange)); point.y = world.groundHeight(point.x, point.z); return point; }
function aimDirection() { return getAimPoint(80).sub(player.position.clone().add(new THREE.Vector3(0, 2.5, 0))).normalize(); }

function toast(message, type = '') { const el = document.createElement('div'); el.className = `toast ${type}`; el.textContent = message; UI.toast.append(el); while (UI.toast.children.length > 3) UI.toast.firstChild.remove(); setTimeout(() => el.remove(), 2900); }
function damageNumber(worldPos, amount, critical) { const pos = worldPos.clone().project(camera); if (pos.z > 1) return; const el = document.createElement('span'); el.className = `damage-number${critical ? ' critical' : ''}`; el.textContent = critical ? `${amount}!` : amount; el.style.left = `${(pos.x * .5 + .5) * innerWidth}px`; el.style.top = `${(-pos.y * .5 + .5) * innerHeight}px`; UI.damageLayer.append(el); setTimeout(() => el.remove(), 850); }
function flash(color = '#fff') { if (REDUCED_MOTION) return; UI.flash.style.background = color; UI.flash.classList.remove('flash'); void UI.flash.offsetWidth; UI.flash.classList.add('flash'); }
function shake(amount = .35) { if (!REDUCED_MOTION) state.cameraShake = Math.max(state.cameraShake, amount); }
function damagePlayer(amount) { if (state.invulnerable > 0 || state.mode !== 'PLAYING') return; state.hp = Math.max(0, state.hp - amount); state.invulnerable = .35; flash('#ff263f'); shake(.42); audio.hit(true); updateStats(); if (state.hp <= 0) respawnPlayer(); }
async function respawnPlayer() { state.sessionEpoch++; state.mode = 'DEAD'; state.inputLocked = true; state.flight = null; playerModel.parts.armL.rotation.z = 0; playerModel.parts.armR.rotation.z = 0; UI.cinematic.classList.add('active'); toast('Você foi derrotado. Retornando ao ponto inicial...', 'danger'); await wait(1400); const spawn = state.team === 'pirate' ? new THREE.Vector3(-78, 9.4, 0) : new THREE.Vector3(78, 9.4, 8); player.position.copy(spawn); state.hp = state.maxHp; state.energy = state.maxEnergy; state.haki = false; UI.haki.classList.add('hidden'); state.mode = 'PLAYING'; state.inputLocked = false; UI.cinematic.classList.remove('active'); updateStats(); }

function cooldownId(key) { return `${state.equipment}:${state.equipment === 'fruit' ? state.fruit : ''}:${key}`; }
function currentSkills() { return state.equipment === 'fruit' ? FRUITS[state.fruit].skills : EQUIPMENT[state.equipment].skills; }
function currentBasicName() { return state.equipment === 'fruit' ? 'Pulso Elemental' : EQUIPMENT[state.equipment].basic; }
function canAct() { return state.mode === 'PLAYING' && !state.paused && !state.inputLocked && !$('.overlay-modal:not(.hidden)'); }
function startCooldown(key, seconds) { state.cooldowns.set(cooldownId(key), { remaining: seconds, total: seconds }); }
function spendEnergy(cost) { if (state.energy < cost) { toast('Energia insuficiente', 'danger'); audio.tone(95, .15, 'square', .03, -20); return false; } state.energy -= cost; updateStats(); return true; }

function basicAttack() {
  if (!canAct()) return; const cd = state.cooldowns.get(cooldownId('M1')); if (cd?.remaining > 0) return; const dir = getPlayerForward(); state.combo = performance.now() < state.comboReset ? (state.combo + 1) % (state.equipment === 'combat' ? 4 : 3) : 0; state.comboReset = performance.now() + 900;
  if (state.equipment === 'combat') { startCooldown('M1', .32); playerModel.parts.armR.rotation.x = -1.55; slashEffect(player.position, dir, 0xffffff, 3.4); const target = enemies.nearest(player.position, 6, .25); if (target) enemies.damage(target, 300 + state.combo * 55, player.position, state.combo === 3 ? 4 : 1, state.combo === 3); audio.whoosh(); }
  else if (state.equipment === 'gun') { startCooldown('M1', .48); lineDamage(aimDirection(), 85, 1.1, 420, 0xffdb67, 1); burst(player.position.clone().add(new THREE.Vector3(0, 4.2, 0)).add(dir.multiplyScalar(2)), 0xffdf72, 5, .5); audio.tone(130, .12, 'square', .07, -60); shake(.12); }
  else if (state.equipment === 'sword') { startCooldown('M1', .42); slashEffect(player.position, dir, 0xb966ff, 5); const target = enemies.nearest(player.position, 8, .1); if (target) enemies.damage(target, 390 + state.combo * 65, player.position, state.combo === 2 ? 4 : 1, state.combo === 2); audio.whoosh(); }
  else { startCooldown('M1', .6); const fruit = FRUITS[state.fruit]; spawnProjectile({ position: player.position.clone().add(new THREE.Vector3(0, 4.5, 0)), direction: aimDirection(), color: fruit.accent, speed: 45, damage: 430, radius: .55, life: 1.7 }); audio.magic(); }
}

function useAbility(key) { if (!canAct()) return; key = key.toUpperCase(); const skill = currentSkills().find((s) => s.key === key); if (!skill) return; const cd = state.cooldowns.get(cooldownId(key)); if (cd?.remaining > 0) { toast(`${skill.name}: ${cd.remaining.toFixed(1)}s`, 'danger'); return; } if (!spendEnergy(skill.energy)) return; startCooldown(key, skill.cooldown); performSkill(skill); renderSkills(); }
function gameDelay(callback, milliseconds, onCancel = null) { setTimeout(() => { if (state.mode === 'PLAYING' && !state.paused) callback(); else onCancel?.(); }, milliseconds); }
function startFlight(direction, duration, speed, color) {
  direction = direction.clone().normalize(); direction.y = Math.max(.06, direction.y); direction.normalize();
  state.flight = { direction, time: duration, speed, color, trail: 0 }; state.grounded = false; state.velocityY = Math.max(state.velocityY, 5); player.position.y = Math.max(player.position.y, world.groundHeight(player.position.x, player.position.z) + 3.2); burst(player.position.clone().add(new THREE.Vector3(0, 2.5, 0)), color, 16, .9); state.dashTimer = duration;
}
function performSkill(skill) {
  const dir = getPlayerForward(), aim = aimDirection(), point = getAimPoint(skill.type.includes('Judgment') ? 48 : 38), color = state.equipment === 'fruit' ? FRUITS[state.fruit].accent : state.equipment === 'sword' ? 0x8d39ff : state.equipment === 'gun' ? 0xffd75c : 0x39d7ff; audio.magic(state.equipment === 'sword' ? 'dark' : 'light');
  switch (skill.type) {
    case 'impactRush': { state.inputLocked = true; const start = player.position.clone(); ringEffect(start, color, 3, .3); for (let i = 1; i <= 5; i++) gameDelay(() => { const next = world.limitSegment(player.position, start.clone().add(dir.clone().multiplyScalar(i * 2.5)), .7); if (!world.isBlocked(next.x, next.z)) { player.position.x = next.x; player.position.z = next.z; player.position.y = world.groundHeight(next.x, next.z); } slashEffect(player.position, dir, color, 3 + i * .35); const target = enemies.nearest(player.position, 5, -.1); if (target) enemies.damage(target, skill.damage / 5, player.position, i === 5 ? 7 : 1, i === 5); if (i === 5) { state.inputLocked = false; shake(.45); } }, i * 75, () => { state.inputLocked = false; }); break; }
    case 'groundBreaker': playerModel.parts.armR.rotation.x = -2; gameDelay(() => { areaDamage(player.position, 11, skill.damage, color, 8); shake(.8); flash('#bcefff'); }, 230); break;
    case 'piercingShot': lineDamage(aim, 110, 1.6, skill.damage, 0xffef87, 3); shake(.32); flash('#fff7c2'); break;
    case 'bulletRain': for (let i = 0; i < 10; i++) gameDelay(() => { const p = point.clone().add(new THREE.Vector3(rand(-7, 7), 18, rand(-7, 7))), target = point.clone().add(new THREE.Vector3(rand(-5, 5), 0, rand(-5, 5))); beamEffect(p, target, 0xffd65e, .1, .16); areaDamage(target, 2.3, skill.damage / 10, 0xffd65e, .4); }, i * 95); break;
    case 'tripleCrescent': [-.18, 0, .18].forEach((angle, i) => { const d = aim.clone().applyAxisAngle(SHARED.up, angle); gameDelay(() => { slashEffect(player.position, d, 0x9b48ff, 8); spawnProjectile({ position: player.position.clone().add(new THREE.Vector3(0, 3, 0)), direction: d, color: 0x8d39ff, speed: 34, damage: skill.damage / 2, radius: 1.2, life: 2.2, pierce: 1 }); }, i * 90); }); break;
    case 'abyssCyclone': state.inputLocked = true; for (let i = 0; i < 8; i++) gameDelay(() => { slashEffect(player.position, dir.clone().applyAxisAngle(SHARED.up, i * .8), 0x9c4dff, 7); areaDamage(player.position, 9, skill.damage / 8, 0x6f2adb, i === 7 ? 8 : -1); player.rotation.y += .8; if (i === 7) { state.inputLocked = false; shake(.7); } }, i * 85, () => { state.inputLocked = false; }); break;
    case 'fireball': spawnProjectile({ position: player.position.clone().add(new THREE.Vector3(0, 4, 0)), direction: aim, color, speed: 42, damage: skill.damage, radius: 1.25, life: 2.2, aoe: 5 }); break;
    case 'pillar': { const top = point.clone().add(new THREE.Vector3(0, 24, 0)); beamEffect(point, top, color, 3, .75); gameDelay(() => { areaDamage(point, 7, skill.damage, color, 5); shake(.45); }, 180); break; }
    case 'flameDash': { const start = player.position.clone(); dashMove(dir, 22); for (let i = 0; i < 6; i++) { const p = start.clone().lerp(player.position, i / 5); gameDelay(() => areaDamage(p, 3.5, skill.damage / 4, color, 1), i * 70); } break; }
    case 'meteor': for (let i = 0; i < 7; i++) gameDelay(() => { const target = point.clone().add(new THREE.Vector3(rand(-8, 8), 0, rand(-8, 8))), from = target.clone().add(new THREE.Vector3(rand(-8, 8), 26, rand(-4, 4))); spawnProjectile({ position: from, direction: target.clone().sub(from).normalize(), color, speed: 42, damage: skill.damage / 3, radius: 1.6, life: 1.2, aoe: 4 }); }, i * 160); break;
    case 'flight': startFlight(aim.setY(.16), 1.8, 27, color); break;
    case 'iceSpears': [-.12, -.04, .04, .12].forEach((a) => spawnProjectile({ position: player.position.clone().add(new THREE.Vector3(0, 3, 0)), direction: aim.clone().applyAxisAngle(SHARED.up, a), color, speed: 40, damage: skill.damage / 2, radius: .65, life: 2, slow: 2 })); break;
    case 'frozenGround': areaDamage(point, 10, skill.damage, color, 1, 4); for (let i = 0; i < 9; i++) { const shard = new THREE.Mesh(new THREE.ConeGeometry(rand(.2,.5), rand(2,5), 5), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .35, transparent: true })); shard.position.copy(point).add(new THREE.Vector3(rand(-8,8),1,rand(-8,8))); registerEffect(shard, 3.5, (fx) => { fx.object.material.opacity = Math.min(1, fx.life); }); } break;
    case 'iceWave': spawnProjectile({ position: player.position.clone().add(new THREE.Vector3(0, 2, 0)), direction: aim.setY(0), color, speed: 30, damage: skill.damage, radius: 2.4, life: 2.5, pierce: 5, slow: 3 }); break;
    case 'absoluteZero': flash('#c9fbff'); gameDelay(() => { areaDamage(player.position, 18, skill.damage, color, 9, 5); shake(1); }, 420); ringEffect(player.position, 0xffffff, 19, .9); break;
    case 'icePath': dashMove(dir, 26); for (let i = 0; i < 7; i++) { const tile = new THREE.Mesh(new THREE.BoxGeometry(4, .3, 4), new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: .7, roughness: .12 })); tile.position.copy(player.position).add(dir.clone().multiplyScalar(-i * 3)); tile.position.y = world.groundHeight(tile.position.x, tile.position.z) + .1; registerEffect(tile, 3, (fx) => { fx.object.material.opacity = Math.min(.7, fx.life); }); } break;
    case 'lightBeam': lineDamage(aim, 115, 1.2, skill.damage, color, 2); flash('#fffbd2'); break;
    case 'flashKick': { const target = enemies.nearest(player.position, 35, -.2); if (target) { const behind = target.group.position.clone().sub(aim.clone().setY(0).normalize().multiplyScalar(3)); teleportTo(behind, color); gameDelay(() => { enemies.damage(target, skill.damage, player.position, 8, true); slashEffect(player.position, aim, color, 7); }, 90); } else dashMove(aim.setY(0), 24); break; }
    case 'prismBarrage': for (let i = 0; i < 9; i++) gameDelay(() => spawnProjectile({ position: player.position.clone().add(new THREE.Vector3(rand(-2,2), rand(3,7), rand(-2,2))), direction: aim.clone().applyAxisAngle(SHARED.up, rand(-.12,.12)), color, speed: 55, damage: skill.damage / 3.5, radius: .45, life: 1.8 }), i * 70); break;
    case 'solarJudgment': { const from = point.clone().add(new THREE.Vector3(0, 42, 0)); beamEffect(from, point, color, 4.5, .8); gameDelay(() => { areaDamage(point, 11, skill.damage, color, 8); flash('#fff8b0'); shake(.8); }, 320); break; }
    case 'lightFlight': startFlight(aim.setY(.1), 1.45, 44, color); break;
    case 'dragonClaw': slashEffect(player.position, dir, color, 9); enemies.activeEnemies().filter((e) => e.group.position.distanceTo(player) < 10 && e.group.position.clone().sub(player.position).normalize().dot(dir) > -.1).forEach((e) => enemies.damage(e, skill.damage, player.position, 5, true)); break;
    case 'dragonBreath': for (let i = 0; i < 7; i++) gameDelay(() => { const d = aim.clone().applyAxisAngle(SHARED.up, rand(-.18,.18)); spawnProjectile({ position: player.position.clone().add(new THREE.Vector3(0,5,0)), direction: d, color, speed: 30, damage: skill.damage / 4, radius: 1.1, life: 1.5, aoe: 2.5 }); }, i * 70); break;
    case 'dragonRise': state.velocityY = 21; state.grounded = false; gameDelay(() => { areaDamage(player.position, 12, skill.damage, color, 9); ringEffect(player.position, color, 13, .7); shake(.8); }, 520); break;
    case 'dragonBurst': flash('#dcbaff'); for (let i = 0; i < 4; i++) gameDelay(() => { ringEffect(player.position, i % 2 ? 0xff6b45 : color, 20 + i * 3, .8); areaDamage(player.position, 19, skill.damage / 2, color, 5); shake(.9); }, i * 220); break;
    case 'dragonFlight': startFlight(aim.setY(.24), 1.75, 32, color); for (let i = 0; i < 3; i++) slashEffect(player.position, aim.clone().applyAxisAngle(SHARED.up, (i-1)*.28), color, 8); break;
  }
}

function dashMove(direction, distance) { direction = direction.clone().setY(0).normalize(); const start = player.position.clone(), steps = 12; for (let i = 1; i <= steps; i++) { const x = start.x + direction.x * distance * i / steps, z = start.z + direction.z * distance * i / steps; if (world.isBlocked(x, z)) break; player.position.x = x; player.position.z = z; } player.position.y = world.groundHeight(player.position.x, player.position.z); ringEffect(start, 0x59dfff, 3.5, .25); burst(player.position.clone().add(new THREE.Vector3(0,2,0)), 0x72eaff, 9, .6); shake(.2); }
function useDash() { if (!canAct() || state.dashCooldown > 0) return; if (!spendEnergy(220)) return; state.dashCooldown = 1.25; state.dashTimer = .22; state.invulnerable = .12; const dir = currentVelocity.lengthSq() > .1 ? currentVelocity.clone().normalize() : getPlayerForward(); dashMove(dir, 12); audio.whoosh(); }
function toggleHaki() { if (!canAct() || (!state.haki && state.hakiCooldown > 0)) return; state.haki = !state.haki; state.hakiTime = state.haki ? 12 : 0; if (!state.haki) state.hakiCooldown = 6; UI.haki.classList.toggle('hidden', !state.haki); toast(state.haki ? 'Haki da Observação ativado' : 'Haki desativado'); audio.magic('dark'); }
function teleport() { if (!canAct() || state.teleportCooldown > 0) return; if (!spendEnergy(360)) return; const requested = getAimPoint(32), point = world.limitSegment(player.position, requested, 1); point.y = world.groundHeight(point.x, point.z); if (player.position.distanceTo(point) < 1.5 || world.isBlocked(point.x, point.z)) { toast('Destino bloqueado', 'danger'); state.energy += 360; return; } state.teleportCooldown = 5; world.marker.position.copy(point).setY(point.y + .15); world.marker.visible = true; setTimeout(() => world.marker.visible = false, 500); teleportTo(point, 0x9c6cff); }
function teleportTo(point, color) { const origin = player.position.clone(); burst(origin.clone().add(new THREE.Vector3(0,3,0)), color, 20, 1); beamEffect(origin, point.clone().setY(point.y + 2), color, .7, .28); player.position.copy(point); player.position.y = world.groundHeight(point.x, point.z); burst(player.position.clone().add(new THREE.Vector3(0,3,0)), color, 20, 1); flash('#bda5ff'); shake(.32); audio.magic('dark'); }

function interact() {
  if (!canAct() || !state.nearby) return; const item = state.nearby;
  if (item.type === 'quest') { if (!state.quest.active || state.quest.complete) { state.quest = { active: true, kills: 0, goal: 5, complete: false }; toast(`Missão aceita: derrote 5 ${state.team === 'pirate' ? 'marinheiros' : 'piratas'}`, 'gold'); audio.reward(); updateQuestUI(); } else toast('Missão em andamento. Continue lutando!'); }
  else if (item.type === 'fruit') { equipFruit(item.key); toast(`Nova fruta equipada: ${FRUITS[item.key].name}`, 'gold'); burst(item.group.position, FRUITS[item.key].accent, 22, 1.2); }
  else if (item.type === 'chest') { if (item.opened) { toast('Este baú já foi aberto'); return; } item.opened = true; state.coins += 25000; state.fragments += 150; save.coins = state.coins; save.fragments = state.fragments; persist(); item.lid.rotation.x = -1.1; audio.reward(); toast('Tesouro encontrado · +$25.000 · +150 fragmentos', 'gold'); updateProfile(); }
  else if (item.type === 'travel') travelToOtherIsland(item.team);
}
async function travelToOtherIsland(fromTeam) { const epoch = state.sessionEpoch; state.inputLocked = true; state.invulnerable = 1.3; UI.cinematic.classList.add('active'); toast('Navegando pelo Mar da Aurora...'); audio.tone(120, .8, 'sine', .04, 80); await wait(650); if (epoch !== state.sessionEpoch || state.mode !== 'PLAYING') return; const target = fromTeam === 'pirate' ? world.islands[1] : world.islands[0]; player.position.set(target.x + (target.type === 'pirate' ? 32 : -32), 9.4, target.z); cameraYaw += Math.PI; await wait(450); if (epoch !== state.sessionEpoch || state.mode !== 'PLAYING') return; UI.cinematic.classList.remove('active'); state.inputLocked = false; announceLocation(target); }

function equip(type) { if (!['combat','fruit','gun','sword'].includes(type)) return; state.equipment = type; $$('.hotbar-slot').forEach((s) => s.classList.toggle('active', s.dataset.slot === type)); syncWeaponModels(); renderSkills(); audio.tone(340, .08, 'square', .025, 80); }
function equipFruit(key) { if (!FRUITS[key]) return; state.fruit = key; save.fruit = key; persist(); UI.fruitLabel.textContent = FRUITS[key].name; UI.fruitHotbarName.textContent = FRUITS[key].name; UI.fruitHotbarIcon.textContent = FRUITS[key].icon; buildFruitCards(); if (state.equipment === 'fruit') renderSkills(); }
function renderSkills() {
  const data = state.equipment === 'fruit' ? { category: 'FRUTA DO PODER', name: FRUITS[state.fruit].name.toUpperCase(), skills: FRUITS[state.fruit].skills } : EQUIPMENT[state.equipment];
  UI.skills.innerHTML = `<div class="skills-title"><span>${data.category}</span><strong>${data.name}</strong></div><button class="skill-row" data-key="M1"><kbd>M1</kbd><span><strong>${currentBasicName()}</strong><small>ATAQUE BÁSICO</small></span><i class="cooldown-mask"></i></button>${data.skills.map((s) => `<button class="skill-row" data-key="${s.key}"><kbd>${s.key}</kbd><span><strong>${s.name}</strong><small>MAESTRIA ${s.mastery}</small></span><i class="cooldown-mask"></i></button>`).join('')}`;
  $$('.skill-row', UI.skills).forEach((row) => row.addEventListener('click', () => row.dataset.key === 'M1' ? basicAttack() : useAbility(row.dataset.key)));
  UI.mobileSkills.innerHTML = data.skills.map((s) => `<button class="mobile-skill" data-key="${s.key}" aria-label="${s.key}: ${s.name}">${s.key}<i></i></button>`).join(''); $$('.mobile-skill', UI.mobileSkills).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); useAbility(b.dataset.key); }));
}
function buildFruitCards() { UI.fruitGrid.innerHTML = Object.entries(FRUITS).map(([key, fruit]) => `<button class="fruit-card ${state.fruit === key ? 'equipped' : ''}" data-fruit="${key}" style="--fruit-a:${fruit.colors[0]};--fruit-b:${fruit.colors[1]}"><span class="equip-tag">${state.fruit === key ? 'EQUIPADA' : 'EQUIPAR'}</span><span class="fruit-orb">${fruit.icon}</span><span class="rarity">✦ ${fruit.rarity}</span><h3>${fruit.name}</h3><ul>${fruit.skills.map((s) => `<li><b>${s.key}</b> · ${s.name}</li>`).join('')}</ul></button>`).join(''); $$('.fruit-card', UI.fruitGrid).forEach((card) => card.addEventListener('click', () => { equipFruit(card.dataset.fruit); equip('fruit'); toast(`Fruta ${FRUITS[card.dataset.fruit].name} equipada`, 'gold'); })); }
function updateStats() { UI.healthFill.style.transform = `scaleX(${state.hp / state.maxHp})`; UI.healthText.textContent = `${Math.ceil(state.hp).toLocaleString('pt-BR')} / ${state.maxHp.toLocaleString('pt-BR')}`; UI.energyFill.style.transform = `scaleX(${state.energy / state.maxEnergy})`; UI.energyText.textContent = `${Math.ceil(state.energy).toLocaleString('pt-BR')} / ${state.maxEnergy.toLocaleString('pt-BR')}`; }
function updateProfile() { $('#currency-line').textContent = `$ ${state.coins.toLocaleString('pt-BR')} · ✦ ${state.fragments.toLocaleString('pt-BR')}`; }
function updateQuestUI() { if (!state.quest.active) { UI.questStatus.textContent = 'DISPONÍVEL'; UI.questTitle.textContent = 'O chamado da ilha'; UI.questDescription.textContent = 'Fale com o Capitão de Missões.'; UI.questProgress.textContent = 'Aproxime-se do marcador amarelo'; UI.questFill.style.width = '0%'; return; } UI.questStatus.textContent = state.quest.complete ? 'CONCLUÍDA' : 'ATIVA'; UI.questTitle.textContent = 'Confronto no Sea 1'; UI.questDescription.textContent = `Derrote ${state.quest.goal} ${state.team === 'pirate' ? 'marinheiros' : 'piratas'} inimigos.`; UI.questProgress.textContent = state.quest.complete ? 'Recompensa recebida · fale novamente para repetir' : `${state.quest.kills} / ${state.quest.goal} derrotados`; UI.questFill.style.width = `${Math.min(100, state.quest.kills / state.quest.goal * 100)}%`; }
function updateBossUI() { const boss = state.targetBoss; UI.bossBar.classList.toggle('hidden', !boss); if (!boss) return; UI.bossName.textContent = boss.team === 'pirate' ? 'CAPITÃO CORSÁRIO' : 'COMODORO DA MARINHA'; UI.bossLevel.textContent = 'Lv. 2.850'; UI.bossFill.style.width = `${boss.hp / boss.maxHp * 100}%`; }
function announceLocation(island) { UI.location.textContent = island.name; UI.locationSub.textContent = 'Mar da Aurora · Sea 1'; toast(island.name, island.type === 'pirate' ? 'danger' : ''); }
function updateNearby() { let best = null, distance = 8; for (const item of world.interactables) { if (item.type === 'chest' && item.opened) continue; const d = item.position.distanceTo(player.position); if (d < distance) { distance = d; best = item; } } state.nearby = best; UI.interaction.classList.toggle('hidden', !best); $('#mobile-interact').classList.toggle('hidden', !best); if (best) UI.interactionLabel.textContent = best.label; }

function updateMovement(dt, time) {
  if (!canAct()) { currentVelocity.multiplyScalar(Math.exp(-10 * dt)); return; }
  const forward = getCameraForward(), right = new THREE.Vector3(-forward.z, 0, forward.x), move = new THREE.Vector3();
  if (keys.has('KeyW')) move.add(forward); if (keys.has('KeyS')) move.sub(forward); if (keys.has('KeyD')) move.add(right); if (keys.has('KeyA')) move.sub(right); if (state.mobileMove.lengthSq() > .02) move.addScaledVector(forward, -state.mobileMove.y).addScaledVector(right, state.mobileMove.x);
  if (state.flight) {
    const flight = state.flight; flight.time -= dt; flight.trail -= dt;
    if (move.lengthSq() > .02) { move.normalize(); const steer = new THREE.Vector3(move.x, flight.direction.y, move.z).normalize(); flight.direction.lerp(steer, 1 - Math.exp(-7 * dt)).normalize(); }
    const requested = player.position.clone().addScaledVector(flight.direction, flight.speed * dt), next = world.limitSegment(player.position, requested, .8), ground = world.groundHeight(next.x, next.z);
    player.position.x = next.x; player.position.z = next.z; player.position.y = Math.max(player.position.y + flight.direction.y * flight.speed * dt, ground + 4.5 + Math.sin(time * 7) * .2); player.rotation.y = Math.atan2(flight.direction.x, flight.direction.z);
    playerModel.parts.armL.rotation.z = -.9; playerModel.parts.armR.rotation.z = .9; playerModel.parts.legL.rotation.x = -.2; playerModel.parts.legR.rotation.x = .2;
    if (flight.trail <= 0) { flight.trail = LOW_POWER ? .14 : .08; burst(player.position.clone().addScaledVector(flight.direction, -2).add(new THREE.Vector3(0, 2.2, 0)), flight.color, LOW_POWER ? 2 : 4, .45); }
    if (flight.time <= 0) { state.flight = null; state.grounded = false; state.velocityY = -2; playerModel.parts.armL.rotation.z = 0; playerModel.parts.armR.rotation.z = 0; }
    return;
  }
  const inWater = world.groundHeight(player.position.x, player.position.z) < 0, speed = inWater ? 8.2 : 15; if (move.lengthSq() > 0) { move.normalize(); desiredVelocity.copy(move).multiplyScalar(speed); player.rotation.y = Math.atan2(move.x, move.z); } else desiredVelocity.set(0, 0, 0); currentVelocity.lerp(desiredVelocity, 1 - Math.exp(-12 * dt)); const nx = player.position.x + currentVelocity.x * dt, nz = player.position.z + currentVelocity.z * dt; if (!world.isBlocked(nx, player.position.z)) player.position.x = nx; else currentVelocity.x = 0; if (!world.isBlocked(player.position.x, nz)) player.position.z = nz; else currentVelocity.z = 0;
  const ground = world.groundHeight(player.position.x, player.position.z); state.swimming = ground < 0; if (!state.grounded) { state.velocityY -= 35 * dt; player.position.y += state.velocityY * dt; } if (player.position.y <= ground) { player.position.y = ground + (state.swimming ? Math.sin(time * 3) * .13 : 0); state.velocityY = 0; state.grounded = true; }
  const running = currentVelocity.length() > 1, swing = running ? Math.sin(time * (state.swimming ? 6 : 10)) * .65 : Math.sin(time * 2) * .04; playerModel.parts.armL.rotation.x = swing; playerModel.parts.armR.rotation.x = -swing; playerModel.parts.legL.rotation.x = -swing; playerModel.parts.legR.rotation.x = swing; if (playerModel.parts.cape) playerModel.parts.cape.rotation.x = -.08 - currentVelocity.length() * .018;
}
function jump() { if (!canAct() || !state.grounded) return; state.velocityY = state.swimming ? 10 : 15.5; state.grounded = false; audio.tone(180, .12, 'triangle', .03, 170); }
function updateCamera(dt) { const target = player.position.clone().add(new THREE.Vector3(0, 5, 0)), offset = new THREE.Vector3(Math.sin(cameraYaw) * Math.cos(cameraPitch) * cameraDistance, Math.sin(cameraPitch) * cameraDistance + 3.7, Math.cos(cameraYaw) * Math.cos(cameraPitch) * cameraDistance); let desired = target.clone().add(offset); desired = world.limitSegment(target, desired, 1.2); desired.y = Math.max(desired.y, world.groundHeight(desired.x, desired.z) + 2.4); if (state.cameraShake > .01) { desired.x += rand(-1,1) * state.cameraShake; desired.y += rand(-1,1) * state.cameraShake; desired.z += rand(-1,1) * state.cameraShake; state.cameraShake *= .84; } camera.position.lerp(desired, 1 - Math.exp(-8 * dt)); camera.lookAt(target); camera.fov = lerp(camera.fov, state.dashTimer > 0 || state.flight ? 72 : 64, .08); camera.updateProjectionMatrix(); }
function updateCooldowns(dt) {
  for (const [id, cd] of state.cooldowns) { cd.remaining -= dt; if (cd.remaining <= 0) state.cooldowns.delete(id); } state.dashCooldown = Math.max(0, state.dashCooldown - dt); state.dashTimer = Math.max(0, state.dashTimer - dt); state.teleportCooldown = Math.max(0, state.teleportCooldown - dt); state.hakiCooldown = Math.max(0, state.hakiCooldown - dt); state.invulnerable = Math.max(0, state.invulnerable - dt);
  if (state.haki) { state.hakiTime -= dt; state.energy = Math.max(0, state.energy - 42 * dt); if (state.hakiTime <= 0 || state.energy <= 0) { state.haki = false; state.hakiCooldown = 6; UI.haki.classList.add('hidden'); toast('Haki da Observação esgotado'); } } state.energy = Math.min(state.maxEnergy, state.energy + (state.haki ? 10 : 115) * dt);
  $$('.skill-row').forEach((row) => { const cd = state.cooldowns.get(cooldownId(row.dataset.key)), mask = $('.cooldown-mask', row); if (mask) mask.style.height = cd ? `${cd.remaining / cd.total * 100}%` : '0%'; row.classList.toggle('on-cooldown', !!cd); });
  $$('.mobile-skill').forEach((button) => { const cd = state.cooldowns.get(cooldownId(button.dataset.key)), mask = $('i', button); if (mask) mask.style.height = cd ? `${cd.remaining / cd.total * 100}%` : '0%'; button.classList.toggle('on-cooldown', !!cd); button.disabled = !!cd; });
  $$('.utility-ability').forEach((button) => { const action = button.dataset.action, value = action === 'dash' ? state.dashCooldown / 1.25 : action === 'teleport' ? state.teleportCooldown / 5 : (!state.haki ? state.hakiCooldown / 6 : state.hakiTime / 12), mask = $('i', button); if (mask) mask.style.height = `${clamp(value,0,1)*100}%`; button.classList.toggle('active', action === 'haki' && state.haki); });
}
function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) { const fx = effects[i]; fx.life -= dt; fx.update?.(fx, dt); if (fx.life <= 0) { scene.remove(fx.object); fx.object.geometry?.dispose(); if (Array.isArray(fx.object.material)) fx.object.material.forEach((m) => m.dispose()); else fx.object.material?.dispose(); effects.splice(i, 1); } }
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i], previous = p.mesh.position.clone(); p.life -= dt; p.mesh.position.addScaledVector(p.velocity, dt); p.mesh.rotation.x += dt * 6; p.mesh.rotation.y += dt * 8; p.trailTime -= dt;
    let remove = p.life <= 0; const obstacle = world.segmentHit(previous, p.mesh.position);
    if (obstacle !== null) { p.mesh.position.copy(world.limitSegment(previous, p.mesh.position, .08)); if (p.aoe) areaDamage(p.mesh.position, p.aoe, p.damage * .55, p.mesh.material.color.getHex(), 3, p.slow); remove = true; }
    if (!remove && p.trailTime <= 0) { p.trailTime = LOW_POWER ? .09 : .05; const trail = new THREE.Mesh(new THREE.SphereGeometry(p.radius * .55, 6, 5), new THREE.MeshBasicMaterial({ color: p.mesh.material.color, transparent: true, opacity: .55 })); trail.position.copy(p.mesh.position); registerEffect(trail, .22, (fx) => { fx.object.material.opacity = fx.life / fx.max * .55; fx.object.scale.setScalar(1 + (1 - fx.life / fx.max) * 1.8); }); }
    if (!remove) for (const enemy of enemies.activeEnemies()) { if (p.hit.has(enemy) || enemy.group.position.clone().add(new THREE.Vector3(0,4,0)).distanceTo(p.mesh.position) > p.radius + (enemy.boss ? 3 : 2.1)) continue; p.hit.add(enemy); enemies.damage(enemy, p.damage, p.mesh.position, 2, Math.random() < .15); if (p.slow) enemy.slow = p.slow; if (p.aoe) areaDamage(p.mesh.position, p.aoe, p.damage * .55, p.mesh.material.color.getHex(), 3, p.slow); if (p.pierce > 0) p.pierce--; else remove = true; break; }
    if (!remove && p.mesh.position.y < world.groundHeight(p.mesh.position.x, p.mesh.position.z) + .15 && p.velocity.y < 0) { if (p.aoe) areaDamage(p.mesh.position, p.aoe, p.damage * .55, p.mesh.material.color.getHex(), 3, p.slow); remove = true; }
    if (remove) { burst(p.mesh.position, p.mesh.material.color.getHex(), 8, p.radius); scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); projectiles.splice(i, 1); }
  }
}

const mapCtx = UI.minimap.getContext('2d'); let mapTimer = 0;
function drawMinimap(dt) { mapTimer -= dt; if (mapTimer > 0) return; mapTimer = .09; const c = mapCtx, w = UI.minimap.width, h = UI.minimap.height, scale = .55, cx = w/2, cy = h/2; c.clearRect(0,0,w,h); c.fillStyle='#0c6689'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(255,255,255,.08)'; c.lineWidth=1; for(let i=0;i<w;i+=24){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}for(let i=0;i<h;i+=24){c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke()} const mapPoint=(x,z)=>[cx+x*scale,cy+z*scale]; for(const island of world.islands){const [x,y]=mapPoint(island.x,island.z);c.beginPath();c.arc(x,y,24,0,Math.PI*2);c.fillStyle='#e1c078';c.fill();c.beginPath();c.arc(x,y,19,0,Math.PI*2);c.fillStyle=island.type==='pirate'?'#4b9d4d':'#63aa76';c.fill();c.fillStyle='#fff';c.font='bold 9px Inter';c.textAlign='center';c.fillText(island.type==='pirate'?'PIRATA':'MARINHA',x,y+3)} for(const e of enemies.enemies){if(!e.alive)continue;const [x,y]=mapPoint(e.group.position.x,e.group.position.z);c.fillStyle=e.team===state.team?'#56e39b':'#ff5268';c.beginPath();c.arc(x,y,e.boss?3.5:2,0,Math.PI*2);c.fill()} for(const item of world.interactables){if(item.type!=='quest')continue;const [x,y]=mapPoint(item.position.x,item.position.z);c.fillStyle='#ffd84b';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill()} const [px,py]=mapPoint(player.position.x,player.position.z);c.save();c.translate(px,py);c.rotate(-player.rotation.y);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-7);c.lineTo(5,6);c.lineTo(0,3);c.lineTo(-5,6);c.closePath();c.fill();c.restore(); }
function updateLocation() { const island = world.nearestIsland(player.position), d = Math.hypot(player.position.x-island.x,player.position.z-island.z), name = d < 49 ? island.name : 'MAR DA AURORA'; if (UI.location.textContent !== name) { UI.location.textContent = name; UI.locationSub.textContent = d < 49 ? 'Zona segura · Sea 1' : 'Águas abertas · Sea 1'; } }

const clock = new THREE.Clock(); let elapsed = 0, statsTimer = 0;
function loop() { requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), .045); elapsed += dt; if (state.mode === 'PLAYING' && !state.paused) { updateMovement(dt, elapsed); updateCooldowns(dt); enemies.update(dt, elapsed); updateEffects(dt); updateNearby(); drawMinimap(dt); updateLocation(); statsTimer -= dt; if (statsTimer <= 0) { statsTimer = .12; updateStats(); updateProfile(); } } world.update(elapsed); updateCamera(dt); renderer.render(scene, camera); }

function setTeam(team) {
  state.sessionEpoch++; state.team = team; save.team = team; persist(); state.hp = state.maxHp; state.energy = state.maxEnergy; state.flight = null; state.inputLocked = false; state.quest = { active: false, kills: 0, goal: 5, complete: false }; UI.cinematic.classList.remove('active'); $$('.overlay-modal').forEach((modal) => modal.classList.add('hidden')); const spawn = team === 'pirate' ? new THREE.Vector3(-78, 9.4, 0) : new THREE.Vector3(78, 9.4, 8); player.position.copy(spawn);
  playerModel.parts.body.material.color.set(team === 'pirate' ? 0xb52b39 : 0x2c72b5); if (playerModel.parts.cape) playerModel.parts.cape.material.color.set(team === 'pirate' ? 0x701a2e : 0xebf1f5); UI.teamBadge.textContent = team === 'pirate' ? '☠' : '⚓'; UI.teamName.textContent = team === 'pirate' ? 'PIRATA' : 'MARINHA'; UI.teamBadge.style.background = team === 'pirate' ? 'linear-gradient(145deg,#d84c40,#6f1631)' : 'linear-gradient(145deg,#39a7e7,#173b73)'; state.mode = 'PLAYING'; state.paused = false; UI.hud.classList.remove('hidden'); $$('.screen').forEach((s) => s.classList.remove('active')); updateQuestUI(); updateProfile(); renderSkills(); announceLocation(world.islands[team === 'pirate' ? 0 : 1]); setTimeout(() => toast('WASD para mover · Espaço para pular'), 350); setTimeout(() => toast('Clique para atacar · Q para dash'), 1300); setTimeout(() => toast('1–4 troca seu equipamento · B abre as frutas'), 2250);
}
function showScreen(id) { $$('.screen').forEach((s) => s.classList.remove('active')); $(id).classList.add('active'); }
let lastFocusedElement = null;
const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function visibleModal() { return $('.overlay-modal:not(.hidden)'); }
function modalFocusable(modal) { return $$(focusableSelector, modal).filter((element) => !element.hidden && element.getClientRects().length); }
function syncPauseState() { const modalOpen = !!visibleModal(); state.paused = state.mode === 'PLAYING' && modalOpen; UI.hud.inert = modalOpen; }
function openModal(id) { if (state.mode !== 'PLAYING') return; const current = visibleModal(); if (!current) lastFocusedElement = document.activeElement; $$('.overlay-modal').forEach((modal) => modal.classList.add('hidden')); const modal = $(id); modal.classList.remove('hidden'); syncPauseState(); requestAnimationFrame(() => modalFocusable(modal)[0]?.focus()); }
function closeModal(id) { $(id).classList.add('hidden'); syncPauseState(); if (!visibleModal()) { const restoreTarget = lastFocusedElement; lastFocusedElement = null; if (restoreTarget?.isConnected && restoreTarget.focus) restoreTarget.focus(); } }
function setupUI() {
  buildFruitCards(); equipFruit(state.fruit); renderSkills(); updateStats(); updateQuestUI(); updateProfile(); $('#play-button').addEventListener('click', () => { audio.unlock(); showScreen('#team-screen'); }); $('#back-to-start').addEventListener('click', () => showScreen('#start-screen'));
  $$('.team-card').forEach((card) => { if (card.dataset.team === save.team) card.classList.add('last-team'); card.addEventListener('click', () => setTeam(card.dataset.team)); }); $$('.hotbar-slot').forEach((slot) => slot.addEventListener('click', () => equip(slot.dataset.slot)));
  $('#inventory-button').addEventListener('click', () => openModal('#fruit-modal')); $('#help-button').addEventListener('click', () => openModal('#help-modal')); $('#menu-button').addEventListener('click', pauseGame); $$('.close-modal').forEach((button) => button.addEventListener('click', () => closeModal(`#${button.dataset.close}`))); $('#resume-button').addEventListener('click', pauseGame); $('#restart-button').addEventListener('click', () => { closeModal('#pause-modal'); respawnPlayer(); }); $('#leave-button').addEventListener('click', () => { closeModal('#pause-modal'); state.sessionEpoch++; state.mode = 'TITLE'; state.flight = null; state.inputLocked = false; UI.cinematic.classList.remove('active'); UI.hud.classList.add('hidden'); showScreen('#start-screen'); });
  const soundButton = $('#sound-toggle'); const syncSoundButton = () => { soundButton.textContent = audio.enabled ? '♪' : '×'; soundButton.setAttribute('aria-pressed', String(audio.enabled)); soundButton.setAttribute('aria-label', audio.enabled ? 'Desativar som' : 'Ativar som'); }; syncSoundButton(); soundButton.addEventListener('click', () => { audio.enabled = !audio.enabled; save.sound = audio.enabled; persist(); syncSoundButton(); if (audio.enabled) audio.unlock(); }); $$('.utility-ability').forEach((b) => b.addEventListener('click', () => b.dataset.action === 'dash' ? useDash() : b.dataset.action === 'haki' ? toggleHaki() : teleport())); $$('.mobile-action').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); const a = b.dataset.mobile; if (a === 'attack') basicAttack(); else if (a === 'jump') jump(); else if (a === 'haki') toggleHaki(); else if (a === 'teleport') teleport(); else if (a === 'interact') interact(); else useDash(); }));
}
function pauseGame() { if (state.mode !== 'PLAYING') return; const modal = visibleModal(); if (modal) closeModal(`#${modal.id}`); else openModal('#pause-modal'); }

addEventListener('keydown', (e) => {
  const modal = visibleModal();
  if (modal) {
    if (e.code === 'Tab') {
      const focusable = modalFocusable(modal);
      if (!focusable.length) { e.preventDefault(); return; }
      const first = focusable[0], last = focusable.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.code === 'Escape' || (e.code === 'KeyB' && modal.id === 'fruit-modal') || (e.code === 'KeyH' && modal.id === 'help-modal')) { e.preventDefault(); closeModal(`#${modal.id}`); }
    else if (e.code === 'KeyB') { e.preventDefault(); openModal('#fruit-modal'); }
    else if (e.code === 'KeyH') { e.preventDefault(); openModal('#help-modal'); }
    return;
  }
  if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat && ['KeyQ','KeyE','KeyR','KeyT'].includes(e.code)) return;
  keys.add(e.code);
  if (e.code === 'Space') jump();
  else if (e.code === 'KeyQ') useDash();
  else if (e.code === 'KeyE') toggleHaki();
  else if (e.code === 'KeyR') teleport();
  else if (e.code === 'KeyT') interact();
  else if (e.code === 'Digit1') equip('combat');
  else if (e.code === 'Digit2') equip('fruit');
  else if (e.code === 'Digit3') equip('gun');
  else if (e.code === 'Digit4') equip('sword');
  else if (['KeyZ','KeyX','KeyC','KeyV','KeyF'].includes(e.code)) useAbility(e.code.slice(3));
  else if (e.code === 'KeyB') openModal('#fruit-modal');
  else if (e.code === 'KeyH') openModal('#help-modal');
  else if (e.code === 'Escape') pauseGame();
});
addEventListener('keyup', (e) => keys.delete(e.code)); UI.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
UI.canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; pointerDown = { x: e.clientX, y: e.clientY, button: e.button, moved: false }; UI.canvas.setPointerCapture(e.pointerId); });
UI.canvas.addEventListener('pointermove', (e) => { const rect = UI.canvas.getBoundingClientRect(); pointer.set((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1); if (pointerDown) { if (Math.hypot(e.clientX-pointerDown.x,e.clientY-pointerDown.y)>4) pointerDown.moved=true; if (pointerDown.moved || pointerDown.button===2) { cameraYaw -= e.movementX * .005; cameraPitch = clamp(cameraPitch - e.movementY * .0035, -.08, .76); } } });
UI.canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch' && pointerDown && pointerDown.button === 0 && !pointerDown.moved) basicAttack(); pointerDown = null; }); UI.canvas.addEventListener('wheel', (e) => { cameraDistance = clamp(cameraDistance + Math.sign(e.deltaY) * 1.5, 11, 25); }, { passive: true });

function setupMobileControls() {
  const joystick = $('#joystick'), knob = $('#joystick-knob'), look = $('#look-zone'); let joyId = null, joyOrigin = null; joystick.addEventListener('pointerdown', (e) => { joyId = e.pointerId; joyOrigin = { x:e.clientX,y:e.clientY }; joystick.setPointerCapture(e.pointerId); }); joystick.addEventListener('pointermove', (e) => { if(e.pointerId!==joyId)return; const dx=e.clientX-joyOrigin.x,dy=e.clientY-joyOrigin.y,len=Math.hypot(dx,dy),max=38,k=Math.min(1,max/(len||1));state.mobileMove.set(dx*k/max,dy*k/max);knob.style.transform=`translate(${dx*k}px,${dy*k}px)`; }); const endJoy=(e)=>{if(e.pointerId!==joyId)return;joyId=null;state.mobileMove.set(0,0);knob.style.transform=''}; joystick.addEventListener('pointerup',endJoy);joystick.addEventListener('pointercancel',endJoy); look.addEventListener('pointerdown',(e)=>{lookTouch={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};look.setPointerCapture(e.pointerId)});look.addEventListener('pointermove',(e)=>{if(!lookTouch||e.pointerId!==lookTouch.id)return;const dx=e.clientX-lookTouch.x,dy=e.clientY-lookTouch.y;cameraYaw-=dx*.007;cameraPitch=clamp(cameraPitch-dy*.005,-.08,.76);lookTouch.x=e.clientX;lookTouch.y=e.clientY});look.addEventListener('pointerup',(e)=>{if(lookTouch&&e.pointerId===lookTouch.id){if(Math.hypot(e.clientX-lookTouch.startX,e.clientY-lookTouch.startY)<8)basicAttack();lookTouch=null}});
}

addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.35 : 1.8)); renderer.setSize(innerWidth, innerHeight); }); addEventListener('blur', () => { keys.clear(); state.mobileMove.set(0, 0); }); document.addEventListener('visibilitychange', () => { keys.clear(); state.mobileMove.set(0, 0); if (document.hidden && state.mode === 'PLAYING' && !state.paused) pauseGame(); clock.getDelta(); });

async function boot() { setupUI(); setupMobileControls(); loop(); const stages = [['Criando o oceano...',18],['Erguendo as ilhas...',38],['Treinando os inimigos...',62],['Despertando as frutas...',82],['Preparando sua aventura...',100]]; for (const [label,value] of stages) { UI.loadingLabel.textContent=label; UI.loadingFill.style.width=`${value}%`; await wait(260); } state.mode='TITLE'; await wait(180); showScreen('#start-screen'); }
boot();
