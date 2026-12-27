import fs from 'node:fs/promises';
const source = await fs.readFile('scripts/test-f04-integration.mjs', 'utf8');
const prefix = source.slice(0, source.indexOf('const a=await new Page().init()'))
  .replace("const production=process.argv.includes('--production');", 'const production=false;')
  .replace("process.env.F04_SITE_URL??'http://localhost:3000'", "process.env.F04_SITE_URL??'http://127.0.0.1:3111'")
  .replace("const base=production?'/Chiks-web':'';", "const base='/Chiks-web';")
  .replace("path.resolve('docs/f04-final')", "path.resolve('docs/g22/05-cierre')")
  .replace("base+route.split('#')[0]", "base+route.split(/[?#]/)[0]");
export const { Page, pause, origin, base } = await import('data:text/javascript;base64,' + Buffer.from(prefix + '\nexport { Page, pause, origin, base };').toString('base64'));
export function fixture(count) {
  return { version: 1, items: [
    { id: 'tazas', name: 'Tazas', path: '/productos/ficha/tazas', quantity: 30, notes: 'Datos sintéticos de auditoría' },
    { id: 'gorras', name: 'Gorras', path: '/productos/ficha/gorras', quantity: 10, notes: '' },
  ].slice(0, count) };
}
