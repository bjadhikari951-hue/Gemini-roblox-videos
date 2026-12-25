// roblox_worlds.js — Modular soft-lit 3D Roblox environments
import * as THREE from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const std = (col, r = 0.78, m = 0.02) => new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: m });

function addLights(scene, tod = 'day') {
  const skyCol = tod === 'night' ? '#1a2540' : tod === 'golden' ? '#ffcca1' : '#8ed0ff';
  scene.background = new THREE.Color(skyCol);
  scene.fog = new THREE.Fog(skyCol, 22, 62);
  const hemi = new THREE.HemisphereLight(tod === 'night' ? '#5870a8' : '#e6f4ff', '#6c8a5e', tod === 'night' ? 0.55 : 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(tod === 'golden' ? '#ffd9a8' : '#fff8ee', tod === 'night' ? 0.6 : 1.35);
  sun.position.set(10, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2; sun.shadow.camera.far = 48;
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
  scene.add(sun);
  return { hemi, sun };
}

function makeTree(x, z, s = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 2.2, 8), std('#7a5233', 0.85));
  trunk.position.y = 1.1; trunk.castShadow = true; g.add(trunk);
  const leafMat = std('#4d9c4b', 0.8);
  const leafTop = std('#63b859', 0.8);
  const c1 = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.5, 2.2, 3, 0.55), leafMat);
  c1.position.y = 2.7; c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.1, 1.5, 3, 0.45), leafTop);
  c2.position.set(0.2, 3.6, 0.1); c2.castShadow = true; g.add(c2);
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}

function makeHouse(x, z, wallCol = '#d8cbb8', trimCol = '#474c54', rotY = 0) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(6.8, 4.8, 5.2, 2, 0.12), std(wallCol, 0.82));
  body.position.y = 2.4; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const roof = new THREE.Mesh(new RoundedBoxGeometry(7.3, 0.55, 5.7, 2, 0.08), std(trimCol, 0.72));
  roof.position.y = 5.0; roof.castShadow = true; g.add(roof);
  const door = new THREE.Mesh(new RoundedBoxGeometry(1.15, 2.1, 0.15, 2, 0.03), std('#5e3f28', 0.65));
  door.position.set(0, 1.05, 2.62); g.add(door);
  const winMat = new THREE.MeshStandardMaterial({ color: '#9ed2f5', roughness: 0.18, metalness: 0.2 });
  for (const [wx, wy] of [[-2.0, 3.3], [2.0, 3.3], [-2.0, 1.5], [2.0, 1.5]]) {
    const win = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.05, 0.14, 2, 0.03), winMat);
    win.position.set(wx, wy, 2.62); g.add(win);
  }
  g.position.set(x, 0, z); g.rotation.y = rotY;
  return g;
}

export function buildSuburbanStreet(scene, opts = {}) {
  addLights(scene, opts.tod || 'day');
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std('#6fb057', 0.92));
  lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 6.4), std('#4b5059', 0.88));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.015, 5.2); road.receiveShadow = true; scene.add(road);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(80, 2.4), std('#cfd4dc', 0.85));
  walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.025, 0.8); walk.receiveShadow = true; scene.add(walk);
  scene.add(makeHouse(-8, -7, '#ded4c3', '#494e59', 0.05));
  scene.add(makeHouse(1, -8, '#cfd6db', '#3d4552', -0.02));
  scene.add(makeHouse(10, -7, '#d9c5b4', '#50423b', -0.04));
  for (const [tx, tz, ts] of [[-12, -2, 1.05], [-3.8, -3.5, 0.85], [5.8, -3.2, 0.95], [14, -1.5, 1.1]]) {
    scene.add(makeTree(tx, tz, ts));
  }
}

export function buildLivingRoom(scene, opts = {}) {
  addLights(scene, opts.tod || 'day');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), std('#b98c63', 0.72));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const rug = new THREE.Mesh(new RoundedBoxGeometry(6.2, 0.04, 4.0, 2, 0.02), std('#dce3ec', 0.92));
  rug.position.set(0, 0.02, 0); rug.receiveShadow = true; scene.add(rug);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 0.4), std(opts.wallCol || '#e6e0d6', 0.88));
  backWall.position.set(0, 3.5, -5.2); backWall.receiveShadow = true; scene.add(backWall);
  const sofa = new THREE.Mesh(new RoundedBoxGeometry(4.2, 1.1, 1.5, 3, 0.14), std('#52688a', 0.82));
  sofa.position.set(0, 0.55, -3.2); sofa.castShadow = true; scene.add(sofa);
  const sofaBack = new THREE.Mesh(new RoundedBoxGeometry(4.2, 1.25, 0.42, 3, 0.12), std('#455978', 0.82));
  sofaBack.position.set(0, 1.25, -3.8); sofaBack.castShadow = true; scene.add(sofaBack);
  const table = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.58, 1.25, 2, 0.06), std('#7c5538', 0.55));
  table.position.set(0, 0.29, -1.1); table.castShadow = true; scene.add(table);
}

export function buildClassroom(scene, opts = {}) {
  addLights(scene, opts.tod || 'day');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), std('#c7cbd2', 0.78));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 0.4), std('#e8edf2', 0.86));
  backWall.position.set(0, 3.5, -5.5); backWall.receiveShadow = true; scene.add(backWall);
  const board = new THREE.Mesh(new RoundedBoxGeometry(6.8, 2.4, 0.14, 2, 0.04), std('#2c5e46', 0.72));
  board.position.set(0, 3.0, -5.22); scene.add(board);
  const tDesk = new THREE.Mesh(new RoundedBoxGeometry(3.2, 1.0, 1.4, 2, 0.06), std('#8f633e', 0.65));
  tDesk.position.set(0, 0.5, -3.2); tDesk.castShadow = true; scene.add(tDesk);
  for (const dx of [-3.2, 0, 3.2]) {
    const d = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.82, 1.0, 2, 0.05), std('#c29468', 0.6));
    d.position.set(dx, 0.41, 1.8); d.castShadow = true; scene.add(d);
  }
}

export function buildCornerShop(scene, opts = {}) {
  addLights(scene, opts.tod || 'day');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), std('#d5d0c7', 0.76));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 7, 0.4), std('#e5d7bf', 0.85));
  backWall.position.set(0, 3.5, -4.8); backWall.receiveShadow = true; scene.add(backWall);
  const counter = new THREE.Mesh(new RoundedBoxGeometry(6.2, 1.25, 1.2, 2, 0.08), std('#5e3f28', 0.62));
  counter.position.set(0, 0.625, -1.6); counter.castShadow = true; scene.add(counter);
  const cols = ['#e05353', '#49a85d', '#f2b830', '#4f86d6', '#e6853c'];
  for (let r = 0; r < 3; r++) {
    const shelf = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.16, 0.6, 1, 0.02), std('#876244', 0.7));
    shelf.position.set(0, 1.4 + r * 1.1, -4.2); scene.add(shelf);
    for (let i = 0; i < 6; i++) {
      const box = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.56, 0.4, 2, 0.04), std(cols[(i + r) % cols.length], 0.5));
      box.position.set(-2.2 + i * 0.88, 1.76 + r * 1.1, -4.18); scene.add(box);
    }
  }
}

export const WORLDS = {
  suburban: buildSuburbanStreet,
  living_room: buildLivingRoom,
  classroom: buildClassroom,
  shop: buildCornerShop,
};
