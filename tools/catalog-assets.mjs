// Bilder für den Katalog (docs/katalog/checkliste.md): Icon, Cover und Screenshots als WebP.
// Screenshots stammen aus dem Browser-Durchlauf: erst node test/e2e/prolog.e2e.mjs --shots
// Aufruf: node tools/catalog-assets.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
const out = root + 'docs/katalog/';
const shots = root + 'test/e2e/out/';
// Auswahl: Bruchlandung, Funk, Hof, Bergstation, Haus 7
const PICK = ['intro', 'auswahl', 'hof', 'bergstation', 'haus7'];

const browser = await chromium.launch();
const page = await browser.newPage();
// PNG oder SVG im Browser auf eine Fläche zeichnen und als WebP ausgeben
async function webp(html, w, h, file, quality = 0.8) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });
  const data = await page.evaluate(async ([b64, w, h, q]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/webp', q).split(',')[1];
  }, [png.toString('base64'), w, h, quality]);
  fs.writeFileSync(out + file, Buffer.from(data, 'base64'));
  console.log(`${file}: ${w}×${h}, ${Math.round(fs.statSync(out + file).size / 1024)} KB`);
}
const b64 = f => fs.readFileSync(f).toString('base64');
const font = `@font-face { font-family: Caveat; src: url(data:font/woff2;base64,${b64(root + 'public/fonts/caveat-500.woff2')}); }`;
const page0 = 'html,body{margin:0;overflow:hidden}';

await webp(`<style>${page0}</style><img src="data:image/svg+xml;base64,${b64(root + 'public/icon.svg')}" width="512" height="512">`, 512, 512, 'icon-512.webp');

await webp(`<style>${page0}${font}
  .t{position:absolute;left:0;right:0;top:70px;text-align:center;font:500 150px/1 Caveat;color:#f7f0de;text-shadow:5px 6px 0 rgba(38,48,43,.55)}
  .s{position:absolute;left:0;right:0;top:235px;text-align:center;font:500 46px/1 Caveat;color:#f7f0de;text-shadow:3px 4px 0 rgba(38,48,43,.55)}
  .v{position:absolute;inset:0;background:linear-gradient(rgba(38,48,43,.55),rgba(38,48,43,0) 55%)}</style>
  <img src="data:image/svg+xml;base64,${b64(root + 'public/art/hof.svg')}" width="1280" height="720"><div class="v"></div>
  <div class="t">Gewächshaus 7</div><div class="s">Was heute wächst, löst morgen ein Rätsel</div>`, 1280, 720, 'cover.webp', 0.78);

const files = fs.readdirSync(shots).filter(f => f.endsWith('.png') && !f.includes('mobil'));
for (const [i, name] of PICK.entries()) {
  const f = files.filter(x => x.replace(/^\d+-/, '') === `${name}.png`).sort().at(-1);
  if (!f) throw new Error(`Screenshot ${name} fehlt: erst node test/e2e/prolog.e2e.mjs --shots`);
  await webp(`<style>${page0}</style><img src="data:image/png;base64,${b64(shots + f)}" width="1280" height="720">`, 1280, 720, `${i + 1}.webp`);
}
await browser.close();
