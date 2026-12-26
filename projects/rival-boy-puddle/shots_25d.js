// shots_25d.js — "Rival Boy Threw My Last 50 Robux" (2.5D High-Detail Cutout Animation)
// Uses exact Blender-grade transparent character cutouts + rich suburban street background.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
const lerp = (a, b, x) => a + (b - a) * x;

function drawBg(ctx, img, W, H, zoom = 1.0, panX = 0, panY = 0) {
  const sw = img.width / zoom;
  const sh = img.height / zoom;
  const sx = clamp((img.width - sw) / 2 + panX * img.width, 0, img.width - sw);
  const sy = clamp((img.height - sh) / 2 + panY * img.height, 0, img.height - sh);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
}

function drawChar(ctx, img, cx, bottomY, heightPx, opts = {}) {
  const {
    bob = 0, tilt = 0, flip = false, alpha = 1,
    shadow = true, scaleX = 1, scaleY = 1,
  } = opts;
  const ch = heightPx * scaleY;
  const cw = img.width * (heightPx / img.height) * scaleX;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (shadow) {
    const shW = cw * 0.62;
    const shH = Math.max(18, ch * 0.045);
    const gr = ctx.createRadialGradient(cx, bottomY, shW * 0.08, cx, bottomY, shW * 0.55);
    gr.addColorStop(0, 'rgba(0,0,0,0.42)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.ellipse(cx, bottomY, shW * 0.55, shH, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(cx, bottomY - bob);
  ctx.rotate(tilt);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -cw / 2, -ch, cw, ch);
  ctx.restore();
}

function drawRobuxBill(ctx, x, y, w, angle = 0) {
  const h = w * 0.52;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#2fa857';
  ctx.beginPath(); ctx.roundRect(-w/2, -h/2, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#d4ffe1'; ctx.lineWidth = 6; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(h * 0.52)}px 'Poppins', sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('R$50', 0, 2);
  ctx.restore();
}

function drawGoldenKey(ctx, x, y, scale = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft glowing aura
  const gr = ctx.createRadialGradient(0, 0, 12, 0, 0, 145);
  gr.addColorStop(0, 'rgba(255, 224, 70, 0.72)');
  gr.addColorStop(0.5, 'rgba(255, 210, 40, 0.22)');
  gr.addColorStop(1, 'rgba(255, 210, 40, 0)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.fill();

  // Rotating sparkle rays
  ctx.save();
  ctx.rotate(t * 0.9);
  ctx.strokeStyle = 'rgba(255, 245, 160, 0.65)';
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(85, 0); ctx.lineTo(128, 0); ctx.stroke();
  }
  ctx.restore();

  // Crisp golden key shape
  ctx.rotate(Math.sin(t * 3.2) * 0.14 - 0.35);
  ctx.fillStyle = '#ffd633';
  ctx.strokeStyle = '#9c6c00';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, -48, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#755000';
  ctx.beginPath(); ctx.arc(0, -48, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd633';
  ctx.beginPath(); ctx.roundRect(-11, -16, 22, 108, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(10, 44, 28, 16, 4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(10, 70, 34, 16, 4); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawSplash(ctx, cx, cy, u) {
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI + (i / 9) * Math.PI;
    const dist = 35 + u * 220;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist * 0.65 - Math.sin(u * Math.PI) * 90 + u * 80;
    const r = (1 - u * 0.6) * (14 + (i % 3) * 6);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 92, 54, 0.92)' : 'rgba(168, 128, 82, 0.85)';
    ctx.beginPath(); ctx.arc(px, py, Math.max(2, r), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export default {
  fps: 30,
  duration: 38.8,
  assets: {
    bg: './assets/bg_street.jpg',
    mc: './assets/main_char.png',
    rival: './assets/rival_boy.png',
    crush: './assets/crush.png',
    bf: './assets/best_friend.png',
    shop: './assets/shopkeeper.png',
  },

  render(t, { ctx, W, H, images }) {
    const { bg, mc, rival, crush, bf, shop } = images;
    const idleBob = (seed) => Math.sin(t * 2.8 + seed) * 7;
    const talkBounce = (on) => (on ? Math.abs(Math.sin(t * 14)) * 18 : 0);

    // 0.0 – 4.9: Hook — Rival laughs & throws R$50 into the muddy puddle
    if (t < 4.9) {
      const p = t / 4.9;
      drawBg(ctx, bg, W, H, 1.0 + p * 0.08, 0, -0.01);
      drawChar(ctx, bf, 540, 1455, 835, { bob: idleBob(1) });
      drawChar(ctx, mc, 260, 1525, 910, { bob: t < 1.6 ? Math.abs(Math.sin(t * 12)) * 28 : idleBob(2), tilt: t < 1.6 ? -0.04 : 0 });
      drawChar(ctx, rival, 820, 1535, 935, { bob: t < 1.4 ? Math.abs(Math.sin(t * 11)) * 24 : idleBob(3), tilt: Math.sin(t * 6) * 0.04 });

      // Flying R$50 bill into puddle (lower center curb puddle at ~520, 1690)
      if (t < 1.1) {
        drawRobuxBill(ctx, 725, 1180 + Math.sin(t * 7) * 14, 150, -0.25 + Math.sin(t * 5) * 0.15);
      } else if (t < 2.65) {
        const u = smooth((t - 1.1) / 1.55);
        const bx = lerp(725, 515, u);
        const by = lerp(1180, 1705, u) - Math.sin(u * Math.PI) * 280;
        drawRobuxBill(ctx, bx, by, lerp(150, 115, u), u * 6.4);
      } else {
        drawRobuxBill(ctx, 515, 1705, 112, -0.18);
        if (t < 3.6) drawSplash(ctx, 515, 1690, (t - 2.65) / 0.95);
      }
    }
    // 4.9 – 7.0: Right in front of my crush (solo punch-in!)
    else if (t < 7.0) {
      const p = (t - 4.9) / 2.1;
      drawBg(ctx, bg, W, H, 1.24 + p * 0.08, -0.05, -0.02);
      drawChar(ctx, crush, 540, 1610, 1190, { bob: idleBob(4), tilt: Math.sin(t * 3) * 0.025 });
    }
    // 7.0 – 10.6: Rival Boy smirks & talks trash
    else if (t < 10.6) {
      const p = (t - 7.0) / 3.6;
      drawBg(ctx, bg, W, H, 1.22 + p * 0.07, 0.06, -0.02);
      drawChar(ctx, rival, 540, 1615, 1210, {
        bob: idleBob(3) + talkBounce(t >= 8.5),
        tilt: Math.sin(t * 4.5) * 0.03,
      });
    }
    // 10.6 – 14.8: Best friend froze, everyone staring
    else if (t < 14.8) {
      const p = (t - 10.6) / 4.2;
      drawBg(ctx, bg, W, H, 1.16 + p * 0.08, 0, -0.01);
      drawChar(ctx, mc, 235, 1525, 860, { bob: idleBob(2) });
      drawChar(ctx, rival, 845, 1530, 880, { bob: idleBob(3) });
      drawChar(ctx, bf, 540, 1575, 1080, { bob: t < 12.2 ? Math.abs(Math.sin(t * 14)) * 22 : 0, tilt: Math.sin(t * 10) * 0.02 });
    }
    // 14.8 – 18.2: Main Character stays cool & smirks
    else if (t < 18.2) {
      const p = (t - 14.8) / 3.4;
      drawBg(ctx, bg, W, H, 1.22 + p * 0.08, -0.04, -0.02);
      drawChar(ctx, mc, 540, 1615, 1210, { bob: idleBob(2), tilt: -0.02 + p * 0.04 });
    }
    // 18.2 – 26.8: Shopkeeper steps in with gleaming GOLDEN KEY!
    else if (t < 26.8) {
      const p = (t - 18.2) / 8.6;
      const enter = smooth((t - 18.2) / 1.1);
      drawBg(ctx, bg, W, H, 1.04 + p * 0.07, 0.02, -0.01);
      drawChar(ctx, mc, 275, 1535, 935, { bob: idleBob(2) + (t > 20.5 ? Math.abs(Math.sin(t * 6)) * 12 : 0) });
      drawChar(ctx, shop, lerp(1160, 790, enter), 1545, 985, { bob: idleBob(5) + talkBounce(t >= 22.4) });
      if (t >= 20.0) {
        const ku = smooth((t - 20.0) / 0.7);
        drawGoldenKey(ctx, 540, 960 + Math.sin(t * 3.5) * 18, lerp(0.1, 1.18, ku), t);
      }
      drawRobuxBill(ctx, 515, 1705, 108, -0.18);
    }
    // 26.8 – 29.3: Rival Boy's jaw hits the floor!
    else if (t < 29.3) {
      const p = (t - 26.8) / 2.5;
      drawBg(ctx, bg, W, H, 1.28 + p * 0.10, 0.07, -0.03);
      drawChar(ctx, rival, 540, 1620, 1230, {
        bob: Math.abs(Math.sin(t * 16)) * 22,
        tilt: Math.sin(t * 18) * 0.03,
        scaleX: 1.02 + Math.sin(t * 16) * 0.02,
        scaleY: 0.98 + Math.cos(t * 16) * 0.02,
      });
    }
    // 29.3 – 34.2: Crush walks right over beside MC
    else if (t < 34.2) {
      const p = (t - 29.3) / 4.9;
      const walk = smooth((t - 29.3) / 1.2);
      drawBg(ctx, bg, W, H, 1.12 + p * 0.07, -0.02, -0.02);
      drawChar(ctx, mc, 320, 1560, 1040, { bob: idleBob(2) });
      drawChar(ctx, crush, lerp(1120, 745, walk), 1565, 990, { bob: idleBob(4) + talkBounce(t >= 32.5) });
      drawRobuxBill(ctx, 515, 1705, 108, -0.18);
    }
    // 34.2 – 38.8: Final VIP payoff — MC & Crush with Golden Key glow
    else {
      const p = (t - 34.2) / 4.6;
      drawBg(ctx, bg, W, H, 1.14 + p * 0.08, 0, -0.02);
      drawChar(ctx, bf, 540, 1455, 810, { bob: Math.abs(Math.sin(t * 7)) * 18, alpha: 0.95 });
      drawChar(ctx, mc, 285, 1565, 1045, { bob: idleBob(2) + talkBounce(t >= 36.4) });
      drawChar(ctx, crush, 770, 1565, 995, { bob: idleBob(4), tilt: Math.sin(t * 3.5) * 0.025 });
      drawGoldenKey(ctx, 540, 820 + Math.sin(t * 3.5) * 14, 0.72, t);
      drawRobuxBill(ctx, 515, 1705, 108, -0.18);
    }
  },
};
