/* A real Rubik's Cube model: 26 pieces, every move is a true layer turn. */
const HEX = { w: '#ffffff', y: '#ffd21f', r: '#c4122f', o: '#ff5a00', b: '#0046ad', g: '#00853d', k: '#111111' };
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
// face letter -> [axis, layer, clockwise direction]
const FACE = { R: [0, 1, -1], L: [0, -1, 1], U: [1, 1, -1], D: [1, -1, 1], F: [2, 1, -1], B: [2, -1, 1] };

const parseMoves = s => s.trim().split(/\s+/).map(name => {
  const [axis, layer, dir] = FACE[name[0]];
  return { axis, layer, turns: dir * (name[1] === '2' ? 2 : name[1] === "'" ? -1 : 1), name };
});
const invertMoves = ms => ms.slice().reverse().map(m => ({
  ...m, turns: -m.turns, name: m.name && (m.name[1] === '2' ? m.name : m.name[1] ? m.name[0] : m.name + "'"),
}));
function randomMoves(n) {
  const out = []; let last = -1;
  while (out.length < n) {
    const f = 'RLUDFB'[Math.random() * 6 | 0], ax = FACE[f][0];
    if (ax === last) continue;
    last = ax; out.push(f + ['', "'", '2'][Math.random() * 3 | 0]);
  }
  return parseMoves(out.join(' '));
}

const Parts = (() => {
  // rounded box: the grid lines are bunched up at the edges, then pushed onto a rounded surface
  const k = 4, n = 2 * k + 1, h = .492, r = .085;
  const body = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = body.attributes.position, N = body.attributes.normal;
  const at = v => { const i = Math.round((v + .5) * n); return i <= k ? -h + r * i / k : h - r * (n - i) / k; };
  const v = new THREE.Vector3(), c = new THREE.Vector3(), lim = h - r;
  for (let i = 0; i < p.count; i++) {
    v.set(at(p.getX(i)), at(p.getY(i)), at(p.getZ(i)));
    c.copy(v).clampScalar(-lim, lim); v.sub(c).normalize();
    N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  const s = .395, q = .12, sh = new THREE.Shape();
  sh.moveTo(-s + q, -s); sh.lineTo(s - q, -s); sh.absarc(s - q, -s + q, q, -Math.PI / 2, 0);
  sh.lineTo(s, s - q); sh.absarc(s - q, s - q, q, 0, Math.PI / 2);
  sh.lineTo(-s + q, s); sh.absarc(-s + q, s - q, q, Math.PI / 2, Math.PI);
  sh.lineTo(-s, -s + q); sh.absarc(-s + q, -s + q, q, Math.PI, Math.PI * 1.5);
  const sticker = new THREE.ExtrudeGeometry(sh, { depth: .008, bevelThickness: .012, bevelSize: .014, bevelSegments: 3, curveSegments: 8 });
  const mat = {};
  for (const key in HEX) mat[key] = new THREE.MeshStandardMaterial({ color: HEX[key], roughness: key === 'k' ? .42 : .4, metalness: 0, envMapIntensity: key === 'k' ? .45 : .66 });
  return { body, sticker, mat };
})();

class Cube {
  constructor(scheme = { U: 'w', D: 'y', F: 'g', B: 'b', R: 'r', L: 'o' }) {
    this.scene = new THREE.Scene();
    this.group = new THREE.Group();
    this.scene.add(this.group);
    const key = new THREE.DirectionalLight(0xffffff, 1.35); key.position.set(-3, 6, 7); this.scene.add(key);
    this.cubies = []; this.queue = []; this.active = null; this.spread = 0;
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
      if (!x && !y && !z) continue;
      const obj = new THREE.Group(), pos = new THREE.Vector3(x, y, z), stickers = [];
      obj.add(new THREE.Mesh(Parts.body, Parts.mat.k));
      for (const f in FACE) {
        const [axis, layer] = FACE[f];
        if (pos.getComponent(axis) !== layer) continue;
        const nrm = AXES[axis].clone().multiplyScalar(layer), m = new THREE.Mesh(Parts.sticker, Parts.mat[scheme[f]]);
        m.position.copy(nrm).multiplyScalar(.488);
        m.quaternion.setFromUnitVectors(AXES[2], nrm);
        obj.add(m); stickers.push({ nrm, col: scheme[f] });
      }
      this.group.add(obj);
      this.cubies.push({ obj, pos, quat: new THREE.Quaternion(), stickers, away: 0, spin: new THREE.Vector3().randomDirection() });
    }
    this.place();
  }
  /* commit a finished turn to the model */
  apply({ axis, layer, turns }) {
    const q = new THREE.Quaternion().setFromAxisAngle(AXES[axis], turns * Math.PI / 2);
    for (const c of this.cubies) if (c.pos.getComponent(axis) === layer) {
      c.pos.applyQuaternion(q).round(); c.quat.premultiply(q).normalize();
    }
  }
  applyAll(ms) { ms.forEach(m => this.apply(m)); return this; }
  /* move the meshes to match the model plus any half-finished turn */
  place() {
    const a = this.active, q = new THREE.Quaternion(), s = new THREE.Quaternion();
    if (a) q.setFromAxisAngle(AXES[a.axis], a.angle);
    for (const c of this.cubies) {
      c.obj.position.copy(c.pos).multiplyScalar(1 + this.spread + c.away);
      c.obj.quaternion.copy(c.quat);
      if (c.away) c.obj.quaternion.premultiply(s.setFromAxisAngle(c.spin, c.away));
      if (a && c.pos.getComponent(a.axis) === a.layer) { c.obj.position.applyQuaternion(q); c.obj.quaternion.premultiply(q); }
    }
  }
  /* play a list of turns; dur may be a number or (index, total) => seconds */
  play(ms, dur, onMove) {
    return new Promise(done => {
      if (!ms.length) return done();
      ms.forEach((m, i) => this.queue.push({ m, t: 0, i, from: m.from || 0, dur: typeof dur === 'function' ? dur(i, ms.length) : dur, onMove, done: i === ms.length - 1 ? done : null }));
    });
  }
  get busy() { return this.queue.length > 0; }
  tick(dt) {
    while (dt > 0 && this.queue.length) {
      const j = this.queue[0], end = j.m.turns * Math.PI / 2;
      if (!j.t && j.onMove) j.onMove(j.i);
      const use = Math.min(dt, j.dur - j.t); j.t += use; dt -= use;
      const p = Math.min(1, j.t / j.dur), e = p * p * (3 - 2 * p);
      this.active = { axis: j.m.axis, layer: j.m.layer, angle: j.from + (end - j.from) * e };
      if (p >= 1 - 1e-6) { this.apply(j.m); this.active = null; this.queue.shift(); if (j.done) j.done(); }
      else break;
    }
    this.place();
  }
  /* colour shown on each side: { 'x,y,z': [ {pos,col}... ] } */
  sides() {
    const out = {}, v = new THREE.Vector3();
    for (const c of this.cubies) for (const s of c.stickers) {
      v.copy(s.nrm).applyQuaternion(c.quat).round();
      const id = [v.x + 0, v.y + 0, v.z + 0].join(); (out[id] = out[id] || []).push({ pos: c.pos.clone(), col: s.col });
    }
    return out;
  }
  get solved() { return Object.values(this.sides()).every(l => l.every(s => s.col === l[0].col)); }
}

/* One WebGL context draws every cube; each result is copied to that cube's own 2D canvas. */
class Studio {
  constructor() {
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(1); this.r.setClearColor(0, 0); this.r.setScissorTest(true);
    this.w = this.h = 0;
    const room = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
    const add = (lum, sx, sy, sz, x, y, z, side) => {
      const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(lum, lum, lum), side: side || THREE.FrontSide }));
      m.scale.set(sx, sy, sz); m.position.set(x, y, z); room.add(m);
    };
    add(.9, 20, 20, 20, 0, 0, 0, THREE.BackSide);
    add(4.2, 9, .2, 6, -1, 9, 2); add(4, .2, 8, 5, -9, 2, 3); add(3, .2, 8, 3, 9, 1, 2); add(3, 5, 3, .2, 3, 5, 9.5);
    const pm = new THREE.PMREMGenerator(this.r);
    this.env = pm.fromScene(room, .03).texture;
  }
  draw(view) {
    const { canvas, cube, camera } = view, w = canvas.width, h = canvas.height;
    if (!w || !h) return;
    if (w > this.w || h > this.h) this.r.setSize(this.w = Math.max(w, this.w), this.h = Math.max(h, this.h), false);
    cube.scene.environment = this.env;
    this.r.setViewport(0, 0, w, h); this.r.setScissor(0, 0, w, h);
    this.r.render(cube.scene, camera);
    const c = view.ctx || (view.ctx = canvas.getContext('2d'));
    c.clearRect(0, 0, w, h);
    c.drawImage(this.r.domElement, 0, this.h - h, w, h, 0, 0, w, h);
  }
}
