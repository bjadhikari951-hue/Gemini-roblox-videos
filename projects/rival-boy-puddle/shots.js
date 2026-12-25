// shots.js — "Rival Boy Threw My Last 50 Robux" (9:16 Roblox Short, 38.8s @ 30fps)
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
    const puddleGeo = new THREE.CylinderGeometry(1.15, 1.25, 0.04, 24);
    const puddleMat = new THREE.MeshStandardMaterial({ color: '#5c432e', roughness: 0.25, metalness: 0.12 });
    const puddle = new THREE.Mesh(puddleGeo, puddleMat);
    puddle.position.set(0.0, 0.028, 1.85);
    puddle.scale.set(1.25, 1, 0.82);
    puddle.receiveShadow = true;
    scene.add(puddle);

    // Subtle puddle splash droplets
    const splashDrops = [];
    const dropMat = new THREE.MeshStandardMaterial({ color: '#6b4d34', roughness: 0.3 });
    for (let i = 0; i < 8; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), dropMat);
      d.visible = false;
      scene.add(d);
      splashDrops.push(d);
    }

    // Green R$50 bill prop
    const billMat = new THREE.MeshStandardMaterial({ map: makeRobuxBillTexture(THREE), roughness: 0.6, side: THREE.DoubleSide });
    const bill = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.38), billMat);
    bill.castShadow = true;
    scene.add(bill);

    // Golden Key prop (grand prize!)
    const goldMat = new THREE.MeshStandardMaterial({ color: '#ffd538', roughness: 0.22, metalness: 0.78, emissive: '#593e00', emissiveIntensity: 0.25 });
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
    const spMat = new THREE.MeshBasicMaterial({ color: '#fff3a1' });
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), spMat);
      s.visible = false;
      scene.add(s);
      sparkles.push(s);
    }

    // Main character's backpack prop (carried by Shopkeeper)
    const bagMat = new THREE.MeshStandardMaterial({ color: '#1f232b', roughness: 0.72 });
    const heldBag = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.78, 0.34), bagMat);
    heldBag.visible = false;
    heldBag.castShadow = true;
    scene.add(heldBag);

    // Cast (exact IDs from your 13-character Roblox pack)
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

    // Default speaking animation helper
    const talkAmp = (on) => (on ? 0.35 + Math.abs(Math.sin(t * 15.5)) * 0.65 : 0);

    // Base standing positions
    mc.root.position.set(-1.35, 0, 1.35);
    mc.root.rotation.y = 0.42;
    rival.root.position.set(1.28, 0, 1.35);
    rival.root.rotation.y = -0.52;
    crush.root.position.set(-2.55, 0, 0.35);
    crush.root.rotation.y = 0.68;
    bf.root.position.set(-0.25, 0, -0.55);
    bf.root.rotation.y = 0.08;
    shop.root.position.set(4.8, 0, -0.5);
    shop.root.rotation.y = -1.15;
    shop.root.visible = t >= 16.0;

    // Default poses & expressions
    let mcPose = 'idle', mcExpr = 'worried', mcTalk = 0;
    let rvPose = 'armsCrossed', rvExpr = 'smirk', rvTalk = 0;
    let crPose = 'handsClasped', crExpr = 'shock', crTalk = 0;
    let bfPose = 'shockJump', bfExpr = 'shock', bfTalk = 0;
    let shPose = 'idle', shExpr = 'happy', shTalk = 0;

    // Prop states
    bill.visible = true;
    bill.position.set(0.0, 0.07, 1.85);
    bill.rotation.set(-Math.PI / 2, 0, 0.4);
    keyGroup.visible = false;
    heldBag.visible = false;
    splashDrops.forEach((d) => { d.visible = false; });
    sparkles.forEach((s) => { s.visible = false; });

    // --- 0.0 – 4.9: Hook! Rival Boy laughs & throws R$50 into the muddy puddle ---
    if (t < 4.9) {
      rvPose = t < 1.6 ? 'cheer' : 'point';
      rvExpr = 'joy';
      mcPose = t < 1.6 ? 'shockJump' : 'idle';
      mcExpr = 'shock';
      crExpr = 'worried';
      bfPose = 'idle'; bfExpr = 'shock';

      // Bill flies from Rival's hand into puddle between t=1.2 and t=2.7
      if (t < 1.2) {
        bill.position.set(1.0, 2.0, 1.65);
        bill.rotation.set(0.2, -0.3, Math.sin(t * 6) * 0.2);
      } else if (t < 2.7) {
        const u = smooth((t - 1.2) / 1.5);
        bill.position.set(lerp(1.0, 0.0, u), lerp(2.0, 0.08, u) + Math.sin(u * Math.PI) * 1.4, lerp(1.65, 1.85, u));
        bill.rotation.set(lerp(0.2, -Math.PI / 2, u), u * 2.5, u * 1.6);
      } else if (t < 3.6) {
        const u = (t - 2.7) / 0.9;
        splashDrops.forEach((d, i) => {
          d.visible = true;
          const ang = (i / splashDrops.length) * Math.PI * 2;
          const r = 0.2 + u * 1.2;
          d.position.set(Math.cos(ang) * r, Math.max(0.05, Math.sin(u * Math.PI) * 1.1), 1.85 + Math.sin(ang) * r * 0.7);
        });
      }

      const p = t / 4.9;
      cam.position.set(0.1 - p * 0.35, 2.55 - p * 0.2, 7.6 - p * 1.3);
      cam.lookAt(0.0, 1.55, 1.4);
    }
    // --- 4.9 – 7.0: Right in front of my crush (cut to Crush reaction) ---
    else if (t < 7.0) {
      mcExpr = 'sad';
      crPose = 'handsClasped'; crExpr = 'shock';
      rvPose = 'armsCrossed'; rvExpr = 'smirk';
      const p = (t - 4.9) / 2.1;
      cam.position.set(-1.35 + p * 0.2, 2.35, 4.4 - p * 0.55);
      cam.lookAt(-2.15, 2.05, 0.55);
    }
    // --- 7.0 – 10.6: Rival smirks & talks trash ---
    else if (t < 10.6) {
      rvPose = t < 8.4 ? 'armsCrossed' : 'talkGesture';
      rvExpr = 'smirk';
      rvTalk = t >= 8.5 ? talkAmp(true) : 0;
      mcExpr = 'annoyed';
      const p = (t - 7.0) / 3.6;
      cam.position.set(0.75 + p * 0.15, 2.45, 4.85 - p * 0.6);
      cam.lookAt(1.22, 2.1, 1.35);
    }
    // --- 10.6 – 14.8: Best Friend froze, everyone staring ---
    else if (t < 14.8) {
      bfPose = 'shockJump'; bfExpr = 'scared';
      crExpr = 'worried';
      mcExpr = 'neutral';
      rvPose = 'armsCrossed'; rvExpr = 'happy';
      const p = (t - 10.6) / 4.2;
      cam.position.set(-0.6 + p * 0.8, 2.65, 6.2 - p * 0.8);
      cam.lookAt(-0.4, 2.0, 0.2);
    }
    // --- 14.8 – 18.2: MC stays calm and points behind Rival Boy ---
    else if (t < 18.2) {
      mcPose = t < 16.4 ? 'idle' : 'point';
      mcExpr = 'smirk';
      rvPose = 'idle'; rvExpr = 'neutral';
      if (t >= 16.8) {
        rival.root.rotation.y = lerp(-0.52, -1.9, smooth((t - 16.8) / 0.8));
      }
      const p = (t - 14.8) / 3.4;
      cam.position.set(-0.35 + p * 0.2, 2.4, 5.2 - p * 0.5);
      cam.lookAt(-0.9, 2.05, 1.25);
    }
    // --- 18.2 – 26.8: Shopkeeper steps out with backpack + gleaming GOLDEN KEY ---
    else if (t < 26.8) {
      const walkU = smooth((t - 18.2) / 1.8);
      shop.root.visible = true;
      shop.root.position.set(lerp(4.8, 1.15, walkU), 0, lerp(-0.5, -0.35, walkU));
      shop.root.rotation.y = -0.65;
      shPose = walkU < 1 ? 'walk' : (t < 22.3 ? 'thumbsUp' : 'talkGesture');
      shExpr = 'happy';
      shTalk = t >= 22.4 ? talkAmp(true) : 0;

      // Move Rival aside slightly so Shopkeeper shines
      rival.root.position.set(2.45, 0, 1.4);
      rival.root.rotation.y = -1.25;
      rvPose = 'idle'; rvExpr = 'surprised';
      mcPose = 'cheer'; mcExpr = 'happy';

      // Show backpack & floating golden key
      heldBag.visible = true;
      heldBag.position.set(shop.root.position.x - 0.55, 1.45, shop.root.position.z + 0.55);

      if (t >= 20.0) {
        keyGroup.visible = true;
        const ku = smooth((t - 20.0) / 1.0);
        keyGroup.position.set(lerp(shop.root.position.x, -0.3, ku), 2.3 + Math.sin(t * 4) * 0.14, 0.95);
        keyGroup.rotation.y = t * 2.4;
        sparkles.forEach((s, i) => {
          s.visible = true;
          const ang = t * 2.5 + (i / sparkles.length) * Math.PI * 2;
          s.position.set(keyGroup.position.x + Math.cos(ang) * 0.72, keyGroup.position.y + Math.sin(ang * 1.4) * 0.42, keyGroup.position.z + Math.sin(ang) * 0.35);
          s.rotation.z = t * 4;
        });
      }

      const p = (t - 18.2) / 8.6;
      cam.position.set(0.45 - p * 0.3, 2.55, 6.2 - p * 0.85);
      cam.lookAt(0.35, 2.05, 0.15);
    }
    // --- 26.8 – 29.3: Rival Boy's jaw hits the floor ---
    else if (t < 29.3) {
      rival.root.position.set(1.55, 0, 1.35);
      rival.root.rotation.y = -0.32;
      rvPose = 'shockJump'; rvExpr = 'shock';
      mcExpr = 'smirk';
      shop.root.position.set(1.15, 0, -0.35);
      shExpr = 'happy';
      const p = (t - 26.8) / 2.5;
      cam.position.set(1.15, 2.35, 4.45 - p * 0.65);
      cam.lookAt(1.52, 2.08, 1.35);
    }
    // --- 29.3 – 34.2: Crush walks right over, smiles & talks ---
    else if (t < 34.2) {
      const cu = smooth((t - 29.3) / 1.4);
      crush.root.position.set(lerp(-2.55, -0.45, cu), 0, lerp(0.35, 1.35, cu));
      crush.root.rotation.y = lerp(0.68, -0.5, cu);
      crPose = cu < 1 ? 'walk' : 'handsClasped';
      crExpr = 'wink';
      crTalk = t >= 32.5 ? talkAmp(true) : 0;
      mcPose = 'idle'; mcExpr = 'happy';
      rival.root.position.set(2.1, 0, 1.2);
      rvPose = 'idle'; rvExpr = 'furious';
      const p = (t - 29.3) / 4.9;
      cam.position.set(-0.95 + p * 0.15, 2.32, 4.95 - p * 0.55);
      cam.lookAt(-0.85, 2.02, 1.3);
    }
    // --- 34.2 – 38.8: MC shrugs at Rival Boy — "Nah, I'm taking the VIP ride." ---
    else {
      crush.root.position.set(-0.45, 0, 1.35);
      crush.root.rotation.y = -0.35;
      crPose = 'wave'; crExpr = 'joy';

      mcPose = t < 36.2 ? 'shrug' : 'thumbsUp';
      mcExpr = 'smirk';
      mcTalk = t >= 36.4 ? talkAmp(true) : 0;

      rival.root.position.set(2.1, 0, 1.2);
      rival.root.rotation.y = -0.65;
      rvPose = 'armsCrossed'; rvExpr = 'furious';

      bf.root.position.set(0.35, 0, -0.65);
      bfPose = 'cheer'; bfExpr = 'joy';

      const p = (t - 34.2) / 4.6;
      cam.position.set(-0.3 + p * 0.2, 2.45 - p * 0.12, 6.2 - p * 1.15);
      cam.lookAt(-0.35, 2.02, 1.15);
    }

    // Apply poses + dynamic canvas faces
    ctx.poseCharacter(mc, mcPose, t, mcExpr, mcTalk);
    ctx.poseCharacter(rival, rvPose, t, rvExpr, rvTalk);
    ctx.poseCharacter(crush, crPose, t, crExpr, crTalk);
    ctx.poseCharacter(bf, bfPose, t, bfExpr, bfTalk);
    if (shop.root.visible) ctx.poseCharacter(shop, shPose, t, shExpr, shTalk);
  },
};
