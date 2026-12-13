/* Stamps docs/index.html with the build id of the freshly built bundle and writes
   docs/version.json, so an old cached page can notice it is out of date and reload. */
import fs from 'node:fs';
import path from 'node:path';

const docs = path.resolve('docs');
const assets = fs.readdirSync(path.join(docs, 'assets'));
const js = assets.filter((f) => f.endsWith('.js')).sort().pop();
if (!js) {
    console.error('version: no js bundle in docs/assets');
    process.exit(1);
}
const v = js.replace(/^index-/, '').replace(/\.js$/, '');

const htmlPath = path.join(docs, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
if (!html.includes('__BUILD__')) {
    console.error('version: docs/index.html has no __BUILD__ marker');
    process.exit(1);
}
html = html.replace(/__BUILD__/g, v);
fs.writeFileSync(htmlPath, html);
fs.writeFileSync(path.join(docs, 'version.json'), JSON.stringify({ v }) + '\n');
console.log('version:', v);
