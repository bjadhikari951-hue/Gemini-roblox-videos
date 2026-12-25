// shots.js — "Rival Boy Threw My Last 50 Robux" (v2: polished 9:16 framing & spacing)
// Synced to exact ElevenLabs voiceover pause timings.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
const lerp = (a, b, x) => a + (b - a) * x;

function makeRobuxBillTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#38a85c'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#d4ffe0'; g.lineWidth = 8; g.strokeRect(10, 10, 236, 108);
  g.fillStyle = '#eafff0'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('R$50', 128, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default {
  fps: 30,
  duration: 38.8,

  setup(ctx) {
    const { THREE, scene, WORLDS, createRobloxCharacter } = ctx;
    WORLDS.suburban(scene, { tod: 'day' });

    // Ground muddy puddle right between Rival Boy and Main Character
    const puddle = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.2, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: '#5c432e', roughness: 0.22, metalness: 0.14 })
    );
    puddle.position.set(0.0, 0.028, 2.05);
    puddle.scale.set(1.3, 1, 0.85);
    puddle.receiveShadow = true;
    scene.add(puddle);

    // Subtle puddle splash droplets
    const splashDrops = [];
    const dropMat = new THREE.MeshStandardMaterial({ color: '#6b4d34', roughness: 0.28 });
    for (let i = 0; i < 8; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), dropMat);
      d.visible = false;
      scene.add(d);
      splashDrops.push(d);
    }

    // Green R$50 bill prop
    const bill = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.36),
      new THREE.MeshStandardMaterial({ map: makeRobuxBillTexture(THREE), roughness: 0.58, side: THREE.DoubleSide })
    );
    bill.castShadow = true;
    scene.add(bill);

    // Golden Key prop (grand prize!)
    const goldMat = new THREE.MeshStandardMaterial({ color: '#ffd538', roughness: 0.22, metalness: 0.78, emissive: '#6e4e00', emissiveIntensity: 0.3 });
    const keyGroup = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 10, 20), goldMat);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), goldMat);
    shaft.position.y = -0.52;
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.07), goldMat);
    tooth1.position.set(0.1, -0.78, 0);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.07), goldMat);
    tooth2.position.set(0.08, -0.64, 0);
    keyGroup.add(ring, shaft, tooth1, tooth2);
    keyGroup.visible = false;
    scene.add(keyGroup);

    // Sparkle dots around golden key
    const sparkles = [];
    const spMat = new THREE.MeshBasicMaterial({ color: '#fff4a8' });
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), spMat);
      s.visible = false;
      scene.add(s);
      sparkles.push(s);
    }

    // Detailed backpack prop (body + front pocket + silver zipper + straps)
    const heldBag = new THREE.Group();
    const bagMain = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.86, 0.38),
      new THREE.MeshStandardMaterial({ color: '#272b34', roughness: 0.7 })
    );
    const bagPocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.42, 0.14),
      new THREE.MeshStandardMaterial({ color: '#383e4a', roughness: 0.65 })
    );
    bagPocket.position.set(0, -0.14, 0.22);
    const bagZip = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.05, 0.05),
      new THREE.MeshStandardMaterial({ color: '#d0d7e2', roughness: 0.28, metalness: 0.7 })
    );
    bagZip.position.set(0, 0.05, 0.29);
    const bagHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.035, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.75 })
    );
    bagHandle.position.set(0, 0.43, 0);
    heldBag.add(bagMain, bagPocket, bagZip, bagHandle);
    heldBag.visible = false;
    scene.add(heldBag);

    // Cast
    const mc = createRobloxCharacter('main_char');
    const rival = createRobloxCharacter('rival_boy');
    const crush = createRobloxCharacter('crush');
    const bf = createRobloxCharacter('best_friend');
    const shop = createRobloxCharacter('shopkeeper');
    scene.add(mc.root, rival.root, crush.root, bf.root, shop.root);

    ctx.actors = { mc, rival, crush, bf, shop };
    ctx.props = { puddle, splashDrops, bill, keyGroup, sparkles, heldBag };
  },

  render(t, ctx) {
    const { mc, rival, crush, bf, shop } = ctx.actors;
    const { bill, splashDrops, keyGroup, sparkles, heldBag } = ctx.props;
    const cam = ctx.camera;

    const talkAmp = (on) => (on ? 0.35 + Math.abs(Math.sin(t * 15.5)) * 0.65 : 0);

    // Cleanly spaced base positions so nobody clips or blocks faces on 9:16
    mc.root.position.set(-1.6, 0, 1.35);
    mc.root.rotation.y = 0.26;
    rival.root.position.set(1.6, 0, 1.35);
    rival.root.rotation.y = -0.32;
    crush.root.position.set(-3.45, 0, 0.35);
    crush.root.rotation.y = 0.48;
    bf.root.position.set(0.0, 0, -0.75);
    bf.root.rotation.y = 0.04;
    shop.root.position.set(5.2, 0, -0.55);
    shop.root.rotation.y = -0.75;
    shop.root.visible = t >= 17.5;

    let mcPose = 'idle', mcExpr = 'worried', mcTalk = 0;
    let rvPose = 'armsCrossed', rvExpr = 'smirk', rvTalk = 0;
    let crPose = 'handsClasped', crExpr = 'shock', crTalk = 0;
    let bfPose = 'idle', bfExpr = 'shock', bfTalk = 0;
    let shPose = 'idle', shExpr = 'happy', shTalk = 0;

    bill.visible = true;
    bill.position.set(0.0, 0.075, 2.05);
    bill.rotation.set(-Math.PI / 2, 0, 0.35);
    keyGroup.visible = false;
    heldBag.visible = false;
    splashDrops.forEach((d) => { d.visible = false; });
    sparkles.forEach((s) => { s.visible = false; });

    // --- 0.0 – 4.9: Hook! Wide 9:16 shot — Rival throws R$50 into puddle ---
    if (t < 4.9) {
      rvPose = t < 1.5 ? 'point' : 'wave';
      rvExpr = 'joy';
      mcPose = t < 1.5 ? 'shockJump' : 'idle';
      mcExpr = 'shock';
      crExpr = 'worried';
      bfPose = 'idle'; bfExpr = 'shock';

      if (t < 1.15) {
        bill.position.set(2.35, 1.92, 1.82);
        bill.rotation.set(0.15, -0.35, Math.sin(t * 7) * 0.25);
      } else if (t < 2.65) {
        const u = smooth((t - 1.15) / 1.5);
        bill.position.set(lerp(2.35, 0.0, u), lerp(1.92, 0.08, u) + Math.sin(u * Math.PI) * 1.4, lerp(1.82, 2.05, u));
        bill.rotation.set(lerp(0.15, -Math.PI / 2, u), u * 2.5, u * 1.6);
      } else if (t < 3.6) {
        const u = (t - 2.65) / 0.95;
        splashDrops.forEach((d, i) => {
          d.visible = true;
          const ang = (i / splashDrops.length) * Math.PI * 2;
          const r = 0.25 + u * 1.15;
          d.position.set(Math.cos(ang) * r, Math.max(0.06, Math.sin(u * Math.PI) * 0.95), 2.05 + Math.sin(ang) * r * 0.72);
        });
      }

      const p = t / 4.9;
      cam.position.set(0.0, 2.65 - p * 0.18, 10.6 - p * 1.0);
      cam.lookAt(0.0, 1.65, 1.1);
    }
    // --- 4.9 – 7.0: Right in front of my crush (clean unobstructed shot!) ---
    else if (t < 7.0) {
      mcExpr = 'sad';
      crPose = 'handsClasped'; crExpr = 'shock';
      const p = (t - 4.9) / 2.1;
      cam.position.set(-3.45 + p * 0.12, 2.42, 6.2 - p * 0.5);
      cam.lookAt(-3.45, 1.98, 0.35);
    }
    // --- 7.0 – 10.6: Rival smirks & talks trash ---
    else if (t < 10.6) {
      rvPose = t < 8.4 ? 'armsCrossed' : 'talkGesture';
      rvExpr = 'smirk';
      rvTalk = t >= 8.5 ? talkAmp(true) : 0;
      const p = (t - 7.0) / 3.6;
      cam.position.set(1.65, 2.38, 6.6 - p * 0.55);
      cam.lookAt(1.6, 2.0, 1.35);
    }
    // --- 10.6 – 14.8: Best Friend froze, everyone staring ---
    else if (t < 14.8) {
      bfPose = 'shockJump'; bfExpr = 'scared';
      crExpr = 'worried';
      mcExpr = 'neutral';
      rvPose = 'armsCrossed'; rvExpr = 'happy';
      const p = (t - 10.6) / 4.2;
      cam.position.set(0.0, 2.7, 9.8 - p * 0.8);
      cam.lookAt(0.0, 1.9, 0.2);
    }
    // --- 14.8 – 18.2: MC stays calm and points behind Rival Boy ---
    else if (t < 18.2) {
      mcPose = t < 16.3 ? 'idle' : 'point';
      mcExpr = 'smirk';
      if (t >= 16.8) {
        rival.root.rotation.y = lerp(-0.32, -1.8, smooth((t - 16.8) / 0.8));
      }
      const p = (t - 14.8) / 3.4;
      cam.position.set(-1.55, 2.4, 6.8 - p * 0.45);
      cam.lookAt(-1.6, 2.0, 1.35);
    }
    // --- 18.2 – 26.8: Shopkeeper steps out with backpack + GOLDEN KEY ---
    else if (t < 26.8) {
      const walkU = smooth((t - 18.2) / 1.8);
      shop.root.visible = true;
      shop.root.position.set(lerp(5.2, 1.05, walkU), 0, lerp(-0.55, -0.35, walkU));
      shop.root.rotation.y = -0.35;
      shPose = walkU < 1 ? 'walk' : (t < 22.3 ? 'thumbsUp' : 'talkGesture');
      shExpr = 'happy';
      shTalk = t >= 22.4 ? talkAmp(true) : 0;

      rival.root.position.set(3.2, 0, 1.3);
      rival.root.rotation.y = -0.95;
      rvPose = 'idle'; rvExpr = 'surprised';
      mcPose = 'cheer'; mcExpr = 'happy';
      bf.root.position.set(-1.35, 0, -1.4);

      heldBag.visible = true;
      heldBag.position.set(shop.root.position.x + 0.92, 1.45, shop.root.position.z + 0.45);
      heldBag.rotation.y = -0.35;

      if (t >= 20.0) {
        keyGroup.visible = true;
        const ku = smooth((t - 20.0) / 1.0);
        keyGroup.position.set(lerp(shop.root.position.x, -0.35, ku), 2.35 + Math.sin(t * 4) * 0.14, 0.95);
        keyGroup.rotation.y = t * 2.4;
        sparkles.forEach((s, i) => {
          s.visible = true;
          const ang = t * 2.5 + (i / sparkles.length) * Math.PI * 2;
          s.position.set(keyGroup.position.x + Math.cos(ang) * 0.72, keyGroup.position.y + Math.sin(ang * 1.4) * 0.42, keyGroup.position.z + Math.sin(ang) * 0.35);
          s.rotation.z = t * 4;
        });
      }

      const p = (t - 18.2) / 8.6;
      cam.position.set(0.35, 2.65, 9.6 - p * 0.9);
      cam.lookAt(0.25, 1.95, 0.25);
    }
    // --- 26.8 – 29.3: Rival Boy's jaw hits the floor ---
    else if (t < 29.3) {
      rival.root.position.set(2.0, 0, 1.35);
      rival.root.rotation.y = -0.25;
      rvPose = 'shockJump'; rvExpr = 'shock';
      shop.root.position.set(1.05, 0, -0.35);
      shExpr = 'happy';
      const p = (t - 26.8) / 2.5;
      cam.position.set(2.0, 2.38, 6.2 - p * 0.55);
      cam.lookAt(2.0, 1.98, 1.35);
    }
    // --- 29.3 – 34.2: Crush walks over beside MC (clean spacing, NO overlap!) ---
    else if (t < 34.2) {
      const cu = smooth((t - 29.3) / 1.4);
      mc.root.position.set(-1.35, 0, 1.35);
      mc.root.rotation.y = 0.22;
      crush.root.position.set(lerp(-3.45, 0.15, cu), 0, lerp(0.35, 1.35, cu));
      crush.root.rotation.y = lerp(0.48, -0.25, cu);
      crPose = cu < 1 ? 'walk' : 'handsClasped';
      crExpr = 'wink';
      crTalk = t >= 32.5 ? talkAmp(true) : 0;
      mcPose = 'idle'; mcExpr = 'happy';
      rival.root.position.set(3.2, 0, 1.2);
      const p = (t - 29.3) / 4.9;
      cam.position.set(-0.6, 2.42, 7.6 - p * 0.5);
      cam.lookAt(-0.6, 1.98, 1.35);
    }
    // --- 34.2 – 38.8: Final beat — MC + Crush + Best Friend clean trio ---
    else {
      mc.root.position.set(-1.45, 0, 1.35);
      mc.root.rotation.y = 0.16;
      crush.root.position.set(0.25, 0, 1.35);
      crush.root.rotation.y = -0.18;
      crPose = 'wave'; crExpr = 'joy';

      mcPose = t < 36.2 ? 'shrug' : 'thumbsUp';
      mcExpr = 'smirk';
      mcTalk = t >= 36.4 ? talkAmp(true) : 0;

      rival.root.position.set(3.4, 0, 1.2);
      rvPose = 'armsCrossed'; rvExpr = 'furious';

      bf.root.position.set(-0.55, 0, -1.0);
      bfPose = 'cheer'; bfExpr = 'joy';

      const p = (t - 34.2) / 4.6;
      cam.position.set(-0.55, 2.58, 9.2 - p * 0.8);
      cam.lookAt(-0.55, 1.9, 0.85);
    }

    ctx.poseCharacter(mc, mcPose, t, mcExpr, mcTalk);
    ctx.poseCharacter(rival, rvPose, t, rvExpr, rvTalk);
    ctx.poseCharacter(crush, crPose, t, crExpr, crTalk);
    ctx.poseCharacter(bf, bfPose, t, bfExpr, bfTalk);
    if (shop.root.visible) ctx.poseCharacter(shop, shPose, t, shExpr, shTalk);
  },
};
