// Constrói a demonstração estática para a Vercel em demo-dist/ (ver demo/runtime.js).
import fs from 'node:fs';
import path from 'node:path';

await import('./build.mjs');
const out = 'demo-dist';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'demo'), { recursive: true });

// Worker do Atlas como script clássico (os service workers clássicos não aceitam `export`).
const worker = fs.readFileSync('dist/server/index.js', 'utf8');
const exported = worker.lastIndexOf('export default {');
if (exported < 0) throw new Error('export default não encontrado em dist/server/index.js');
fs.writeFileSync(
  path.join(out, 'demo/worker.js'),
  worker.slice(0, exported) + 'self.AtlasWorker = {' + worker.slice(exported + 'export default {'.length),
);

const migrations = fs.readdirSync('drizzle').filter((n) => n.endsWith('.sql')).sort()
  .map((n) => [n, fs.readFileSync(path.join('drizzle', n), 'utf8')]);
fs.writeFileSync(path.join(out, 'demo/migrations.js'), `self.ATLAS_MIGRATIONS = ${JSON.stringify(migrations)};\n`);

for (const f of ['sql-wasm.js', 'sql-wasm.wasm']) fs.copyFileSync(path.join('node_modules/sql.js/dist', f), path.join(out, 'demo', f));
fs.copyFileSync('demo/runtime.js', path.join(out, 'sw.js'));
fs.copyFileSync('demo/boot.html', path.join(out, 'index.html'));
fs.copyFileSync('public/app-icon.svg', path.join(out, 'demo/app-icon.svg'));

console.log('Demonstração pronta em', out);
