// Bundles the React prototype into one self-contained HTML file (dist/medha-town.html).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const res = await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  write: false,
  jsx: 'transform',
  loader: { '.js': 'jsx' },
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'none',
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/styles.css', 'utf8');

const html = `<title>Medha Town App</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
${css}
.boot{height:100%;display:grid;place-items:center;font:600 1.125rem/1.4 var(--ft);color:var(--forest);background:var(--bg)}
</style>
<div id="root"><div class="boot">মেধা টাউন খুলছে…</div></div>
<script>
${js}
</script>
`;
mkdirSync('dist', { recursive: true });
writeFileSync('dist/medha-town.html', html);
console.log('built dist/medha-town.html', (html.length / 1024).toFixed(0) + ' KB');
