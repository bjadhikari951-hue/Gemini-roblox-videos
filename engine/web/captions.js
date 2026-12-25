// captions.js — Word-synced popping captions ONLY for mode === 'short' (9:16)
// Automatically disabled for mode === 'long' (16:9).
export function drawCaptions(ctx, W, H, t, words, mode = 'short') {
  if (mode !== 'short' || !Array.isArray(words) || words.length === 0) return;

  // Find active word index
  let active = -1;
  for (let i = 0; i < words.length; i++) {
    if (t >= words[i].s && t <= words[i].e + 0.18) { active = i; break; }
  }
  if (active === -1) return;

  const groupSize = 3;
  const start = Math.floor(active / groupSize) * groupSize;
  const chunk = words.slice(start, start + groupSize);

  ctx.save();
  const y = H * 0.77;
  const fontSize = Math.round(W * 0.072);
  ctx.font = `900 ${fontSize}px 'Poppins', 'Archivo Black', sans-serif`;
  ctx.textBaseline = 'middle';

  const gap = fontSize * 0.34;
  const widths = chunk.map(w => ctx.measureText(w.w.toUpperCase()).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (chunk.length - 1);
  let x = (W - totalW) / 2;

  for (let i = 0; i < chunk.length; i++) {
    const isNow = (start + i) === active;
    const text = chunk[i].w.toUpperCase();
    const cw = widths[i];
    const age = t - chunk[i].s;
    const pop = isNow ? 1 + Math.max(0, 0.16 * Math.exp(-age * 16)) : 1.0;

    ctx.save();
    ctx.translate(x + cw / 2, y);
    ctx.scale(pop, pop);
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.round(fontSize * 0.18);
    ctx.strokeStyle = 'rgba(12, 14, 20, 0.96)';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = isNow ? '#ffd83d' : '#ffffff';
    ctx.fillText(text, 0, 0);
    ctx.restore();
    x += cw + gap;
  }
  ctx.restore();
}
