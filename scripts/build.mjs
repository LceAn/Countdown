import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const load = path => readFileSync(join(root, path), 'utf8');
const html = load('index.html')
    .replace('<link rel="stylesheet" href="css/styles.css">', () => `<style>${load('css/styles.css')}</style>`)
    .replace(/<script src="(js\/[\w-]+\.js)"><\/script>/g,
        (_, path) => `<script>${load(path).replace(/<\/script/gi, '<\\/script')}</script>`);
if (/<script src=|<link rel="stylesheet"/i.test(html)) throw new Error('Unbundled assets');
const dest = join(root, 'dist', 'countdown.html');
mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, html);
console.log('Built dist/countdown.html');
