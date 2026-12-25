// Usage:
//   MODE=short node render.mjs <outdir> <frames: "a-b" or "1,2,3" or "all"> [step] [qual]
//   MODE=short node render.mjs --meta
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const mode = process.env.MODE === 'long' ? 'long' : 'short';
const root = path.resolve(process.env.WEB || 'web');
const mime = { js: 'text/javascript', mjs: 'text/javascript', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf', json: 'application/json', html: 'text/html' };

const srv = http.createServer((q, s) => {
  const rel = decodeURIComponent(q.url.split('?')[0]);
  const p = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': mime[p.split('.').pop()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise(r => srv.on('listening', r));

const W = mode === 'short' ? 1080 : 1920;
const H = mode === 'short' ? 1920 : 1080;
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('console', m => { if (m.type() === 'error') console.error('PAGE ERR', m.text()); });
page.on('pageerror', e => console.error('ERR', e.message));

await page.goto(`http://localhost:${srv.address().port}/index.html?mode=${mode}`);
await page.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const err = await page.evaluate(() => window.err);
if (err) { console.error(err); await browser.close(); srv.close(); process.exit(1); }

const meta = await page.evaluate(() => window.META);
if (args[0] === '--meta') {
  console.log(JSON.stringify(meta));
  await browser.close(); srv.close(); process.exit(0);
}

const [outdir, spec = 'all', stepStr = '1', qualStr = '0.94'] = args;
const step = +stepStr;
const qual = +qualStr;
fs.mkdirSync(outdir, { recursive: true });

let frames = [];
if (spec === 'all') {
  for (let f = 0; f < meta.totalFrames; f += step) frames.push(f);
} else {
  for (const part of spec.split(',')) {
    if (part.includes('-')) {
      const [a, b] = part.split('-').map(Number);
      for (let f = a; f <= Math.min(b, meta.totalFrames - 1); f += step) frames.push(f);
    } else {
      const n = +part;
      if (n >= 0 && n < meta.totalFrames) frames.push(n);
    }
  }
}

const t0 = Date.now();
for (const f of frames) {
  const out = path.join(outdir, `f${String(f).padStart(5, '0')}.jpg`);
  if (process.env.RESUME && fs.existsSync(out)) continue;
  const dataUrl = await page.evaluate(([idx, q]) => {
    window.renderFrame(idx);
    return document.getElementById('c').toDataURL('image/jpeg', q);
  }, [f, qual]);
  fs.writeFileSync(out, Buffer.from(dataUrl.split(',')[1], 'base64'));
}
console.log(`done ${frames.length} frames (${mode} ${W}x${H}), ${((Date.now() - t0) / Math.max(1, frames.length) / 1000).toFixed(2)} s/frame`);
await browser.close();
srv.close();
