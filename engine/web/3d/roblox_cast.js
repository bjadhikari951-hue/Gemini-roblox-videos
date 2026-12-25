// roblox_cast.js (v3) — Upgraded stylized 3D Roblox cast (13 fixed characters)
// Sleek tapered anime-Roblox hair locks, 3D hoodie collars, detailed denim/hoodie/floral textures,
// and expressive high-contrast glossy Roblox faces matched to ref/character_pack_13.png & 7994.png.
import * as THREE from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

export const CAST_SPECS = {
  main_char: {
    name: 'Main Character',
    skin: '#f4c7a0', hairCol: '#181a20', hairStyle: 'spiky',
    top: '#1e2127', topKind: 'hoodie', drawstrings: '#f4f6f9', logo: 'roblox_sq',
    pants: '#28384f', pantsKind: 'cargo', chain: true, shoe: '#1f2228', sole: '#f5f7fa',
    scale: 1.0, build: 1.0, brows: '#14161b', blush: false, lashes: false,
  },
  crush: {
    name: 'His Crush',
    skin: '#f7d2b4', hairCol: '#4a2f21', hairStyle: 'long_wavy', hairClip: '#ff85b5',
    top: '#ff9ec4', topKind: 'cardigan_stripe', inner: '#f8f8fb', bow: '#ff6ea6',
    pants: '#7da9e6', pantsKind: 'hearts', shoe: '#f2f4f8', sole: '#d5dae5',
    scale: 0.96, build: 0.92, brows: '#42281c', blush: true, lashes: true,
  },
  best_friend: {
    name: 'Best Friend',
    skin: '#f2c297', hairCol: '#5d3922', hairStyle: 'spiky_messy',
    top: '#167c3b', topKind: 'hoodie', drawstrings: '#e8f5ec', logo: 'smiley',
    backpack: '#23262c', pants: '#25282e', pantsKind: 'cargo', shoe: '#1e2126', sole: '#f5f7fa',
    scale: 0.99, build: 1.0, brows: '#472a18', blush: false, lashes: false,
  },
  father: {
    name: 'Father',
    skin: '#ecc09a', hairCol: '#29221f', hairStyle: 'swept', beard: 'goatee',
    top: '#1c1e22', topKind: 'shirt', belt: '#101215', buckle: '#cbd2dc',
    pants: '#191b1f', pantsKind: 'slacks', shoe: '#16171a', sole: '#2a2d33',
    scale: 1.08, build: 1.15, brows: '#201a17', blush: false, lashes: false,
  },
  mother: {
    name: 'Mother',
    skin: '#f6cfb2', hairCol: '#472f22', hairStyle: 'long_wavy',
    top: '#9d6bd6', topKind: 'cardigan_dress', inner: '#f7f1f6', floral: '#e8a2c8',
    pants: '#f7f1f6', pantsKind: 'skirt_floral', shoe: '#7f4ec2', sole: '#5f3799',
    scale: 1.0, build: 0.95, brows: '#3e271c', blush: true, lashes: true,
  },
  old_neighbour: {
    name: 'Old Neighbour',
    skin: '#f1c6a0', hairCol: '#d9dde3', hairStyle: 'side_old', hat: 'flatcap', hatCol: '#6f4e37',
    mustache: '#d9dde3', glasses: 'round', glassesCol: '#3d3f45',
    top: '#6e492c', topKind: 'vest', inner: '#f2e8d8',
    pants: '#614a37', pantsKind: 'slacks', shoe: '#453224', sole: '#2e2118', cane: '#7a4b26',
    scale: 0.98, build: 1.04, brows: '#c9cfd8', blush: true, lashes: false,
  },
  grandma: {
    name: 'Grandma Neighbour',
    skin: '#f4cbb0', hairCol: '#aeb4bf', hairStyle: 'bun',
    glasses: 'round', glassesCol: '#3d3f45',
    top: '#9655c4', topKind: 'cardigan_dress', inner: '#f7edf2', floral: '#ec9bc0',
    pants: '#f7edf2', pantsKind: 'skirt_floral', shoe: '#7d44a8', sole: '#5d3180',
    scale: 0.94, build: 1.0, brows: '#9299a6', blush: true, lashes: false,
  },
  rival_boy: {
    name: 'Rival Boy',
    skin: '#f2c297', hairCol: '#17181d', hairStyle: 'spiky_sharp',
    top: '#b31b26', topKind: 'zip_hoodie', stripe: '#1a1b20', logo: 'R',
    pants: '#202227', pantsKind: 'cargo', shoe: '#1e2024', sole: '#f5f7fa',
    scale: 1.01, build: 1.02, brows: '#141519', blush: false, lashes: false,
  },
  younger_sister: {
    name: 'Younger Sister',
    skin: '#f7d2b6', hairCol: '#e8b85a', hairStyle: 'ponytail',
    top: '#2e68b8', topKind: 'denim_jacket', inner: '#f7d6e6', logo: 'star',
    pants: '#f28fc0', pantsKind: 'plain', shoe: '#f2f3f7', sole: '#d8dbe4',
    scale: 0.82, build: 0.9, brows: '#c29038', blush: true, lashes: true,
  },
  teacher: {
    name: 'School Teacher',
    skin: '#f2c49b', hairCol: '#212226', hairStyle: 'parted',
    glasses: 'rect', glassesCol: '#191a1f',
    top: '#6fa8e6', topKind: 'shirt_tie', tie: '#2c5da8', belt: '#181a1f', buckle: '#c4cbd4',
    pants: '#343840', pantsKind: 'slacks', shoe: '#1d1f24', sole: '#343840',
    scale: 1.04, build: 1.02, brows: '#1d1e22', blush: false, lashes: false,
  },
  class_topper: {
    name: 'Class Topper',
    skin: '#f5ccb0', hairCol: '#473022', hairStyle: 'spiky_soft',
    glasses: 'round', glassesCol: '#2b2d33',
    top: '#245aa8', topKind: 'zip_hoodie', inner: '#f4f6f9', logo: 'crest',
    backpack: '#1e4280', pants: '#34373e', pantsKind: 'plain', shoe: '#24272c', sole: '#f2f4f7',
    scale: 0.95, build: 0.95, brows: '#3a261b', blush: false, lashes: false,
  },
  rival_friend: {
    name: "Rival's Best Friend",
    skin: '#f2c297', hairCol: '#694025', hairStyle: 'spiky_tall',
    top: '#1e2024', topKind: 'racing_hoodie', stripe: '#f2c41d', logo: 'bolt',
    pants: '#1c1e22', pantsKind: 'racing', shoe: '#202226', sole: '#f2f4f7',
    scale: 1.0, build: 1.0, brows: '#523019', blush: false, lashes: false,
  },
  shopkeeper: {
    name: 'Shopkeeper',
    skin: '#ecc09a', hairCol: '#1d1e22', hairStyle: 'parted', mustache: '#1c1d21',
    top: '#1d6b38', topKind: 'apron', inner: '#e8dcc3',
    pants: '#573c2a', pantsKind: 'slacks', shoe: '#332419', sole: '#1f1610',
    scale: 1.04, build: 1.12, brows: '#1a1b1f', blush: false, lashes: false,
  },
};

const stdMat = (col, roughness = 0.62, metalness = 0.04, extra = {}) =>
  new THREE.MeshStandardMaterial({ color: col, roughness, metalness, ...extra });

// Subtle shaded torso texture with seams, ribs, logos, floral prints
function makeTorsoTexture(spec) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = spec.top;
  g.fillRect(0, 0, 512, 512);

  // Soft vertical cloth shading gradient (gives rich 3D depth!)
  const grad = g.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.22)');
  grad.addColorStop(0.22, 'rgba(255,255,255,0.06)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.09)');
  grad.addColorStop(0.78, 'rgba(255,255,255,0.04)');
  grad.addColorStop(1, 'rgba(0,0,0,0.24)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  if (spec.topKind === 'hoodie') {
    // Ribbed bottom hem
    g.fillStyle = 'rgba(0,0,0,0.2)';
    g.fillRect(0, 462, 512, 50);
    g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 4;
    for (let x = 16; x < 512; x += 22) { g.beginPath(); g.moveTo(x, 462); g.lineTo(x, 512); g.stroke(); }

    // Kangaroo pocket with stitch rim
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.beginPath(); g.roundRect(96, 304, 320, 146, 30); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 5; g.stroke();

    // Subtle collar V-seam
    g.strokeStyle = 'rgba(0,0,0,0.32)'; g.lineWidth = 10;
    g.beginPath(); g.arc(256, -12, 92, 0.25, Math.PI - 0.25); g.stroke();

    // Drawstrings with metal aglets
    g.strokeStyle = spec.drawstrings || '#f4f6f9'; g.lineWidth = 13; g.lineCap = 'round';
    g.beginPath(); g.moveTo(212, 26); g.quadraticCurveTo(206, 130, 208, 224); g.stroke();
    g.beginPath(); g.moveTo(300, 26); g.quadraticCurveTo(306, 130, 304, 224); g.stroke();
    g.fillStyle = '#c8cfd8';
    g.fillRect(202, 214, 12, 18); g.fillRect(298, 214, 12, 18);

    if (spec.logo === 'roblox_sq') {
      g.save(); g.translate(368, 174); g.rotate(0.24);
      g.fillStyle = '#f4f6f9'; g.fillRect(-34, -34, 68, 68);
      g.fillStyle = spec.top; g.fillRect(-11, -11, 22, 22);
      g.restore();
    } else if (spec.logo === 'smiley') {
      g.fillStyle = '#f4f6f9'; g.beginPath(); g.arc(366, 176, 40, 0, Math.PI * 2); g.fill();
      g.strokeStyle = spec.top; g.lineWidth = 8;
      g.beginPath(); g.arc(366, 180, 22, 0.2, Math.PI - 0.2); g.stroke();
      g.fillStyle = spec.top;
      g.beginPath(); g.arc(352, 166, 5.5, 0, Math.PI * 2); g.arc(380, 166, 5.5, 0, Math.PI * 2); g.fill();
    }
  } else if (spec.topKind === 'zip_hoodie') {
    g.fillStyle = spec.inner || spec.stripe || '#1a1b20';
    g.fillRect(198, 0, 116, 512);
    g.strokeStyle = '#dde2ea'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
    // Side sporty panels
    if (spec.stripe) {
      g.fillStyle = spec.stripe;
      g.fillRect(0, 0, 62, 512); g.fillRect(450, 0, 62, 512);
    }
    if (spec.logo === 'R') {
      g.fillStyle = '#f4f6f9'; g.font = 'bold 108px sans-serif'; g.textAlign = 'center';
      g.fillText('R', 376, 198);
    } else if (spec.logo === 'crest') {
      g.fillStyle = '#f4f6f9'; g.beginPath(); g.roundRect(332, 124, 64, 76, 12); g.fill();
      g.fillStyle = '#245aa8'; g.beginPath(); g.roundRect(344, 136, 40, 52, 8); g.fill();
    }
  } else if (spec.topKind === 'racing_hoodie') {
    g.fillStyle = spec.stripe || '#f2c41d';
    g.fillRect(244, 0, 24, 512);
    g.fillRect(0, 36, 512, 28);
    g.fillStyle = '#f2c41d';
    g.beginPath();
    g.moveTo(376, 112); g.lineTo(332, 188); g.lineTo(368, 188); g.lineTo(344, 260);
    g.lineTo(404, 172); g.lineTo(368, 172); g.closePath(); g.fill();
  } else if (spec.topKind === 'cardigan_stripe') {
    g.fillStyle = '#ffe5f0';
    g.fillRect(0, 0, 512, 92);
    g.fillRect(0, 176, 512, 84);
    g.fillRect(184, 0, 144, 512);
    // Cute cardigan buttons
    g.fillStyle = '#ff77ab';
    for (const by of [280, 355, 430]) { g.beginPath(); g.arc(256, by, 10, 0, Math.PI * 2); g.fill(); }
    // Crisp satin bow
    g.fillStyle = spec.bow || '#ff6ea6';
    g.beginPath(); g.ellipse(220, 176, 40, 24, -0.25, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(292, 176, 40, 24, 0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff9ec4'; g.beginPath(); g.arc(256, 176, 16, 0, Math.PI * 2); g.fill();
  } else if (spec.topKind === 'cardigan_dress') {
    g.fillStyle = spec.inner; g.fillRect(136, 0, 240, 512);
    for (let i = 0; i < 20; i++) {
      const fx = 154 + ((i * 73) % 204);
      const fy = 40 + ((i * 97) % 420);
      g.fillStyle = spec.floral || '#e8a2c8';
      g.beginPath(); g.arc(fx, fy, 14, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(fx, fy, 5, 0, Math.PI * 2); g.fill();
    }
  } else if (spec.topKind === 'denim_jacket') {
    g.fillStyle = spec.inner; g.fillRect(156, 0, 200, 512);
    g.fillStyle = '#ffd54f'; g.font = 'bold 92px sans-serif'; g.textAlign = 'center';
    g.fillText('★', 392, 188);
    g.fillStyle = '#f79ac0'; g.fillText('★', 256, 268);
  } else if (spec.topKind === 'shirt_tie') {
    g.fillStyle = spec.tie || '#2c5da8';
    g.beginPath(); g.moveTo(232, 24); g.lineTo(280, 24); g.lineTo(292, 336);
    g.lineTo(256, 396); g.lineTo(220, 336); g.closePath(); g.fill();
    g.fillStyle = '#204987'; g.beginPath(); g.moveTo(220, 16); g.lineTo(292, 16); g.lineTo(256, 68); g.closePath(); g.fill();
  } else if (spec.topKind === 'vest') {
    g.fillStyle = spec.inner; g.fillRect(184, 0, 144, 260);
    g.fillStyle = spec.top; g.beginPath(); g.moveTo(128, 0); g.lineTo(256, 236); g.lineTo(384, 0); g.fill();
    g.fillStyle = spec.inner; g.beginPath(); g.moveTo(192, 0); g.lineTo(256, 152); g.lineTo(320, 0); g.fill();
  } else if (spec.topKind === 'apron') {
    g.fillStyle = spec.inner; g.fillRect(0, 0, 512, 96);
    g.fillStyle = spec.top; g.fillRect(72, 84, 368, 428);
    g.fillRect(116, 0, 36, 112); g.fillRect(360, 0, 36, 112);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(132, 300, 248, 116);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 4; g.strokeRect(132, 300, 248, 116);
  } else if (spec.topKind === 'shirt') {
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
    g.fillStyle = '#5d6470';
    for (let y = 88; y < 440; y += 88) { g.beginPath(); g.arc(256, y, 9, 0, Math.PI * 2); g.fill(); }
  }

  if (spec.belt) {
    g.fillStyle = spec.belt; g.fillRect(0, 448, 512, 64);
    g.strokeStyle = spec.buckle || '#cbd2dc'; g.lineWidth = 12;
    g.strokeRect(216, 456, 80, 48);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Detailed pants texture (cargo pockets + chain / heart decals)
function makePantsTexture(spec) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = spec.pants;
  g.fillRect(0, 0, 256, 256);

  // Vertical denim sheen gradient
  const gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0.2)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  gr.addColorStop(1, 'rgba(0,0,0,0.2)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);

  if (spec.pantsKind === 'cargo') {
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.beginPath(); g.roundRect(24, 92, 208, 72, 12); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 4; g.stroke();
    if (spec.chain) {
      g.strokeStyle = '#d3dae5'; g.lineWidth = 6; g.setLineDash([8, 6]);
      g.beginPath(); g.moveTo(28, 36); g.quadraticCurveTo(128, 92, 228, 36); g.stroke();
      g.setLineDash([]);
    }
  } else if (spec.pantsKind === 'hearts') {
    g.fillStyle = '#c4daff';
    g.beginPath(); g.arc(110, 126, 20, 0, Math.PI * 2); g.arc(146, 126, 20, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(92, 134); g.lineTo(164, 134); g.lineTo(128, 178); g.closePath(); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// High-resolution glossy anime-Roblox face texture (512x512)
export function drawFaceCanvas(ctx, spec, expr = 'neutral', talk = 0, blink = false) {
  const W = 512, H = 512;
  ctx.clearRect(0, 0, W, H);

  // Soft warm radial skin shading
  ctx.fillStyle = spec.skin;
  ctx.fillRect(0, 0, W, H);
  const sg = ctx.createRadialGradient(256, 220, 60, 256, 270, 310);
  sg.addColorStop(0, 'rgba(255,255,255,0.08)');
  sg.addColorStop(1, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // Blush
  if (spec.blush) {
    ctx.fillStyle = 'rgba(255, 114, 140, 0.30)';
    ctx.beginPath(); ctx.ellipse(108, 304, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(404, 304, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
  }

  const eyeY = 238;
  const drawEye = (cx, side) => {
    ctx.strokeStyle = '#181a20'; ctx.fillStyle = '#181a20'; ctx.lineCap = 'round';
    if (blink || expr === 'happy' || expr === 'joy' || (expr === 'wink' && side === 1)) {
      ctx.lineWidth = 20;
      ctx.beginPath();
      if (expr === 'happy' || expr === 'joy') {
        ctx.arc(cx, eyeY + 18, 38, Math.PI * 1.15, Math.PI * 1.85);
      } else {
        ctx.moveTo(cx - 38, eyeY + 6); ctx.quadraticCurveTo(cx, eyeY + 22, cx + 38, eyeY + 6);
      }
      ctx.stroke();
      return;
    }

    const shock = expr === 'shock' || expr === 'scared' || expr === 'surprised';
    const rx = shock ? 32 : 29;
    const ry = shock ? 46 : 40;
    ctx.beginPath(); ctx.ellipse(cx, eyeY, rx, ry, 0, 0, Math.PI * 2); ctx.fill();

    // Eyelash flick for girls
    if (spec.lashes) {
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx + side * (rx - 4), eyeY - 22);
      ctx.lineTo(cx + side * (rx + 18), eyeY - 38);
      ctx.stroke();
    }

    // Large upper glossy shine + subtle lower bounce light
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx - 9, eyeY - 14, shock ? 11 : 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.arc(cx + 10, eyeY + 14, 5.5, 0, Math.PI * 2); ctx.fill();
  };

  drawEye(164, -1);
  drawEye(348, 1);

  // Expressive thick eyebrows
  ctx.strokeStyle = spec.brows || '#181a20'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  const tilt = (expr === 'angry' || expr === 'furious') ? 32 : (expr === 'worried' || expr === 'sad' || expr === 'cry') ? -24 : (expr === 'smirk' ? 12 : 0);
  const lift = (expr === 'shock' || expr === 'surprised') ? -32 : 0;
  ctx.beginPath(); ctx.moveTo(116, 162 + lift - tilt * 0.35); ctx.quadraticCurveTo(164, 150 + lift, 212, 162 + lift + tilt); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300, 162 + lift + tilt); ctx.quadraticCurveTo(348, 150 + lift, 396, 162 + lift - tilt * 0.35); ctx.stroke();

  // Mustache / beard
  if (spec.mustache) {
    ctx.fillStyle = spec.mustache;
    ctx.beginPath(); ctx.ellipse(220, 326, 48, 22, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(292, 326, 48, 22, 0.15, 0, Math.PI * 2); ctx.fill();
  }
  if (spec.beard === 'goatee') {
    ctx.strokeStyle = '#241d1a'; ctx.lineWidth = 28; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.roundRect(174, 304, 164, 124, 38); ctx.stroke();
  }

  // Expressive Mouths
  ctx.strokeStyle = '#181a20'; ctx.fillStyle = '#4a181e'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  const my = 362;
  if (talk > 0.15) {
    const mh = 18 + talk * 44;
    const mw = 46 + talk * 26;
    ctx.beginPath(); ctx.ellipse(256, my, mw, mh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(256 - mw * 0.58, my - mh + 6, mw * 1.16, 14);
  } else if (expr === 'joy') {
    ctx.beginPath(); ctx.arc(256, my - 12, 62, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff6d82'; ctx.beginPath(); ctx.arc(256, my + 24, 28, Math.PI, 0, true); ctx.fill();
  } else if (expr === 'happy' || expr === 'neutral' || expr === 'wink') {
    ctx.beginPath(); ctx.arc(256, my - 22, expr === 'neutral' ? 44 : 58, 0.25, Math.PI - 0.25); ctx.stroke();
  } else if (expr === 'smirk') {
    ctx.beginPath(); ctx.moveTo(208, my + 4); ctx.quadraticCurveTo(266, my + 20, 318, my - 18); ctx.stroke();
  } else if (expr === 'furious') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(192, my - 24, 128, 48, 12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(192, my); ctx.lineTo(320, my); ctx.stroke();
  } else if (expr === 'angry' || expr === 'sad' || expr === 'worried' || expr === 'cry') {
    ctx.beginPath(); ctx.arc(256, my + 40, 48, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
    if (expr === 'cry') {
      ctx.fillStyle = '#6ec6ff';
      ctx.beginPath(); ctx.ellipse(164, 290, 12, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(348, 290, 12, 28, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (expr === 'shock' || expr === 'scared' || expr === 'surprised') {
    ctx.beginPath(); ctx.ellipse(256, my, 36, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(236, my - 36, 40, 12);
  }
}

// Tapered curved hair lock helper (replaces blocky cube bumps!)
function addHairLock(parent, mat, w, h, pos, rot) {
  const geo = new THREE.ConeGeometry(w, h, 6);
  geo.scale(1.0, 1.0, 0.72);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  parent.add(m);
}

function buildHair(spec, headGroup) {
  const hMat = stdMat(spec.hairCol, 0.48, 0.08);
  // Smooth fitted dome cap
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hMat);
  dome.scale.set(1.0, 0.78, 0.96);
  dome.position.set(0, 0.24, -0.02);
  dome.castShadow = true;
  headGroup.add(dome);

  // Back hair shell
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.58, 0.34, 3, 0.14), hMat);
  back.position.set(0, 0.14, -0.34);
  back.castShadow = true;
  headGroup.add(back);

  if (spec.hairStyle === 'spiky' || spec.hairStyle === 'spiky_messy' || spec.hairStyle === 'spiky_sharp' || spec.hairStyle === 'spiky_tall' || spec.hairStyle === 'spiky_soft') {
    // Sweeping anime-Roblox bangs framing the forehead (NO cube blocks!)
    addHairLock(headGroup, hMat, 0.22, 0.48, [-0.28, 0.24, 0.40], [2.42, 0.0, 0.42]);
    addHairLock(headGroup, hMat, 0.24, 0.52, [0.0, 0.26, 0.42], [2.48, 0.0, -0.08]);
    addHairLock(headGroup, hMat, 0.22, 0.46, [0.28, 0.24, 0.40], [2.42, 0.0, -0.40]);
    // Dynamic fanned top & side spikes sweeping outward
    addHairLock(headGroup, hMat, 0.26, 0.56, [-0.38, 0.46, 0.06], [0.2, 0.2, 0.85]);
    addHairLock(headGroup, hMat, 0.28, 0.62, [0.0, 0.56, -0.02], [-0.32, 0.0, 0.12]);
    addHairLock(headGroup, hMat, 0.26, 0.56, [0.38, 0.46, 0.04], [0.18, -0.2, -0.82]);
    addHairLock(headGroup, hMat, 0.24, 0.48, [-0.46, 0.22, 0.08], [0.35, 0.0, 1.38]);
    addHairLock(headGroup, hMat, 0.24, 0.48, [0.46, 0.22, 0.08], [0.35, 0.0, -1.38]);
  } else if (spec.hairStyle === 'long_wavy') {
    // Flowing layered side & back hair locks
    const longBack = new THREE.Mesh(new RoundedBoxGeometry(1.08, 1.38, 0.38, 4, 0.18), hMat);
    longBack.position.set(0, -0.26, -0.34); longBack.castShadow = true; headGroup.add(longBack);
    for (const sx of [-0.46, 0.46]) {
      const side = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.12, 0.54, 4, 0.11), hMat);
      side.position.set(sx, -0.18, 0.02); side.castShadow = true; headGroup.add(side);
      addHairLock(headGroup, hMat, 0.18, 0.44, [sx * 0.68, 0.26, 0.42], [2.4, 0, sx * -0.45]);
    }
    if (spec.hairClip) {
      const clipL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), stdMat(spec.hairClip, 0.35));
      clipL.scale.set(1.2, 0.7, 0.6); clipL.position.set(-0.46, 0.30, 0.38); headGroup.add(clipL);
      const clipR = clipL.clone(); clipR.position.set(-0.34, 0.33, 0.40); headGroup.add(clipR);
    }
  } else if (spec.hairStyle === 'ponytail') {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.92, 10), hMat);
    tail.position.set(0, 0.06, -0.60); tail.rotation.x = 2.65; tail.castShadow = true; headGroup.add(tail);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 8, 16), stdMat('#ff85b3', 0.35));
    band.position.set(0, 0.40, -0.44); headGroup.add(band);
  } else if (spec.hairStyle === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), hMat);
    bun.position.set(0, 0.62, -0.22); bun.castShadow = true; headGroup.add(bun);
  } else if (spec.hairStyle === 'swept' || spec.hairStyle === 'parted') {
    const wave = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.26, 0.88, 4, 0.12), hMat);
    wave.position.set(0, 0.42, 0.02); wave.rotation.z = -0.06; wave.castShadow = true; headGroup.add(wave);
    addHairLock(headGroup, hMat, 0.22, 0.42, [-0.24, 0.30, 0.40], [2.35, 0, 0.55]);
  } else if (spec.hairStyle === 'side_old') {
    for (const sx of [-0.46, 0.46]) {
      const tuft = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.34, 0.54, 3, 0.08), hMat);
      tuft.position.set(sx, 0.06, -0.04); headGroup.add(tuft);
    }
  }

  if (spec.hat === 'flatcap') {
    const cMat = stdMat(spec.hatCol || '#6f4e37', 0.72);
    const crown = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.26, 1.04, 3, 0.12), cMat);
    crown.position.set(0, 0.45, -0.02); crown.castShadow = true; headGroup.add(crown);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.08, 0.38, 2, 0.03), cMat);
    brim.position.set(0, 0.33, 0.54); headGroup.add(brim);
  }
}

export function createRobloxCharacter(id = 'main_char', opts = {}) {
  const spec = { ...(CAST_SPECS[id] || CAST_SPECS.main_char), ...opts };
  const root = new THREE.Group();
  root.scale.setScalar(spec.scale || 1.0);
  const bw = spec.build || 1.0;

  // Dynamic 512x512 face canvas
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 512; faceCanvas.height = 512;
  const faceCtx = faceCanvas.getContext('2d');
  drawFaceCanvas(faceCtx, spec, opts.expr || 'neutral', 0, false);
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;

  const skinMat = stdMat(spec.skin, 0.54);
  const topTex = makeTorsoTexture(spec);
  const pantsTex = makePantsTexture(spec);
  const torsoFrontMat = stdMat('#ffffff', 0.65, 0.03, { map: topTex });
  const topSideMat = stdMat(spec.top, 0.65);
  const pantFrontMat = stdMat('#ffffff', 0.72, 0.02, { map: pantsTex });
  const pantSideMat = stdMat(spec.pants, 0.72);
  const shoeMat = stdMat(spec.shoe, 0.34, 0.08);
  const soleMat = stdMat(spec.sole, 0.4);

  const body = new THREE.Group();
  body.position.y = 1.1;
  root.add(body);

  // Torso
  const torso = new THREE.Mesh(
    new RoundedBoxGeometry(1.12 * bw, 1.16, 0.62, 4, 0.10),
    [topSideMat, topSideMat, topSideMat, topSideMat, torsoFrontMat, topSideMat]
  );
  torso.position.y = 0.58; torso.castShadow = true; torso.receiveShadow = true;
  body.add(torso);

  // 3D Hoodie collar ring on hoodie characters!
  if (spec.topKind === 'hoodie' || spec.topKind === 'zip_hoodie' || spec.topKind === 'racing_hoodie') {
    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.42 * bw, 0.13, 10, 20), topSideMat);
    hood.rotation.x = Math.PI / 2;
    hood.position.set(0, 1.16, -0.08);
    hood.castShadow = true;
    body.add(hood);
  }

  // Optional backpack
  if (spec.backpack) {
    const bp = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.88, 0.36, 3, 0.10), stdMat(spec.backpack, 0.68));
    bp.position.set(0, 0.6, -0.44); bp.castShadow = true; body.add(bp);
  }

  // Head pivot
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.58;
  body.add(headGroup);

  const head = new THREE.Mesh(
    new RoundedBoxGeometry(0.88, 0.84, 0.84, 5, 0.18),
    [skinMat, skinMat, skinMat, skinMat, stdMat('#ffffff', 0.52, 0.02, { map: faceTex }), skinMat]
  );
  head.castShadow = true; head.receiveShadow = true;
  headGroup.add(head);

  // Glasses
  if (spec.glasses) {
    const gMat = stdMat(spec.glassesCol || '#222', 0.25, 0.3);
    for (const sx of [-0.18, 0.18]) {
      const frame = spec.glasses === 'round'
        ? new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 20), gMat)
        : new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.18, 0.03, 2, 0.02), gMat);
      frame.position.set(sx, 0.02, 0.435);
      headGroup.add(frame);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.022), gMat);
    bridge.position.set(0, 0.04, 0.435); headGroup.add(bridge);
  }

  buildHair(spec, headGroup);

  // Arms tucked snugly to shoulders
  const makeArm = (side) => {
    const piv = new THREE.Group();
    piv.position.set(side * (0.72 * bw), 1.04, 0);
    const sleeve = new THREE.Mesh(new RoundedBoxGeometry(0.41, 0.78, 0.43, 4, 0.10), topSideMat);
    sleeve.position.y = -0.36; sleeve.castShadow = true; piv.add(sleeve);
    const hand = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.32, 0.36, 4, 0.10), skinMat);
    hand.position.y = -0.86; hand.castShadow = true; piv.add(hand);
    body.add(piv);
    return piv;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  if (spec.cane) {
    const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 1.32, 10), stdMat(spec.cane, 0.52));
    cane.position.set(0.02, -1.24, 0.2); cane.rotation.x = 0.12; armR.add(cane);
  }

  // Legs with detailed front texture (cargo pockets/chain/hearts)
  const makeLeg = (side) => {
    const piv = new THREE.Group();
    piv.position.set(side * (0.29 * bw), 1.06, 0);
    const leg = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.88, 0.50, 4, 0.09),
      [pantSideMat, pantSideMat, pantSideMat, pantSideMat, pantFrontMat, pantSideMat]
    );
    leg.position.y = -0.44; leg.castShadow = true; leg.receiveShadow = true; piv.add(leg);
    const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.50, 0.22, 0.62, 4, 0.08), shoeMat);
    shoe.position.set(0, -0.94, 0.06); shoe.castShadow = true; piv.add(shoe);
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.07, 0.64, 2, 0.02), soleMat);
    sole.position.set(0, -1.03, 0.06); piv.add(sole);
    root.add(piv);
    return piv;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);

  return {
    id, spec, root, body, headGroup, armL, armR, legL, legR,
    faceCanvas, faceCtx, faceTex, lastFaceKey: '',
    blinkSeed: Math.abs(id.split('').reduce((a, c) => a + c.charCodeAt(0) * 13, 0)) % 100,
  };
}

export function poseCharacter(rig, pose = 'idle', t = 0, expr = 'neutral', talk = 0) {
  const { body, headGroup, armL, armR, legL, legR, blinkSeed } = rig;
  const blinkCycle = (t + blinkSeed * 0.13) % 3.6;
  const blink = blinkCycle > 3.45;
  const qTalk = Math.round(talk * 8) / 8;
  const key = `${expr}|${qTalk}|${blink ? 1 : 0}`;
  if (rig.lastFaceKey !== key) {
    drawFaceCanvas(rig.faceCtx, rig.spec, expr, qTalk, blink);
    rig.faceTex.needsUpdate = true;
    rig.lastFaceKey = key;
  }

  const bob = Math.sin(t * 2.4 + blinkSeed) * 0.016;
  body.position.set(0, 1.1 + bob, 0);
  body.rotation.set(0, 0, 0);
  headGroup.rotation.set(Math.sin(t * 1.1 + blinkSeed) * 0.03, Math.sin(t * 0.8 + blinkSeed) * 0.04, 0);
  armL.position.z = 0; armR.position.z = 0;
  armL.rotation.set(0, 0, 0.06); armR.rotation.set(0, 0, -0.06);
  legL.position.y = 1.06 + bob; legR.position.y = 1.06 + bob;
  legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);

  if (pose === 'walk' || pose === 'run') {
    const spd = pose === 'run' ? 11.5 : 6.5;
    const amp = pose === 'run' ? 0.85 : 0.48;
    const s = Math.sin(t * spd);
    legL.rotation.x = s * amp; legR.rotation.x = -s * amp;
    armL.rotation.x = -s * amp * 0.9; armR.rotation.x = s * amp * 0.9;
    const bounce = Math.abs(Math.cos(t * spd)) * (pose === 'run' ? 0.11 : 0.05);
    body.position.y = 1.1 + bounce;
    legL.position.y = 1.06 + bounce; legR.position.y = 1.06 + bounce;
    body.rotation.x = pose === 'run' ? 0.16 : 0.04;
  } else if (pose === 'wave') {
    armR.rotation.set(0, 0, -2.52 + Math.sin(t * 10) * 0.22);
  } else if (pose === 'armsCrossed') {
    armL.position.z = 0.26; armR.position.z = 0.26;
    armL.rotation.set(-1.18, 0.12, 0.30); armR.rotation.set(-1.18, -0.12, -0.30);
  } else if (pose === 'thumbsUp') {
    armR.position.z = 0.2;
    armR.rotation.set(-1.32, -0.08, -0.12);
  } else if (pose === 'handsClasped') {
    armL.position.z = 0.24; armR.position.z = 0.24;
    armL.rotation.set(-0.68, 0.08, 0.20); armR.rotation.set(-0.68, -0.08, -0.20);
  } else if (pose === 'point') {
    armR.position.z = 0.18;
    armR.rotation.set(-1.45, -0.1, 0);
  } else if (pose === 'cheer') {
    armL.rotation.set(0, 0, 2.52); armR.rotation.set(0, 0, -2.52);
    const bounce = Math.abs(Math.sin(t * 7)) * 0.14;
    body.position.y = 1.1 + bounce;
    legL.position.y = 1.06 + bounce; legR.position.y = 1.06 + bounce;
  } else if (pose === 'sit') {
    body.position.y = 0.62;
    legL.rotation.x = -1.48; legR.rotation.x = -1.48;
  } else if (pose === 'talkGesture') {
    armL.position.z = 0.14; armR.position.z = 0.14;
    armL.rotation.set(-0.55 + Math.sin(t * 5) * 0.18, 0.16, 0.16);
    armR.rotation.set(-0.65 + Math.cos(t * 5.6) * 0.22, -0.16, -0.16);
  } else if (pose === 'shockJump') {
    const j = 0.10 + Math.abs(Math.sin(t * 11)) * 0.08;
    body.position.y = 1.1 + j;
    legL.position.y = 1.06 + j; legR.position.y = 1.06 + j;
    armL.position.z = 0.14; armR.position.z = 0.14;
    armL.rotation.set(-0.25, 0, 0.52); armR.rotation.set(-0.25, 0, -0.52);
  } else if (pose === 'shrug') {
    armL.rotation.set(-0.4, 0, 0.62); armR.rotation.set(-0.4, 0, -0.62);
    headGroup.rotation.z = 0.1;
  }
}
