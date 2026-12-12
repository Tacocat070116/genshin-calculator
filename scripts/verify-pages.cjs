const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../dist');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const required = ['index.html', '.nojekyll', 'LICENSE.txt', 'THIRD_PARTY_NOTICES.txt',
  'js/app.js', 'js/db.js', 'js/ui.js', 'js/lang/eng.js', 'js/lang/rus.js', 'js/lang/kor.js', 'css/ui.css',
  'help/kor/getting-started.html', 'help/kor/changelog.html', 'help/kor/policy.html', 'help/kor/guide.css',
  'examples/demo-artifacts.GOOD.json'];
for (const file of required) assert(fs.existsSync(path.join(root, file)) && fs.statSync(path.join(root, file)).isFile(), `Missing build file: ${file}`);
assert(!/googletagmanager|G-CMGX4MB2H4|calc\.eugw\.ru\/images/.test(index), 'Inherited tracking or site identity remains in the entry page');
assert(!/(?:src|href)=["']\/(?!\/)/.test(index), 'Root-relative entry assets break project Pages');

const css = fs.readFileSync(path.join(root, 'css/ui.css'), 'utf8');
let references = 0;
for (const match of css.matchAll(/url\(["']?([^\)"']+)["']?\)/g)) {
  const url = match[1];
  if (/^(?:data:|https?:|#)/.test(url)) continue;
  assert(!url.startsWith('/'), `Root-relative CSS asset: ${url}`);
  const asset = decodeURIComponent(url.split(/[?#]/)[0]);
  assert(fs.existsSync(path.resolve(root, 'css', asset)), `Missing CSS asset: ${asset}`);
  references++;
}
const jsFiles = fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js'));
const workers = jsFiles.filter(f => !['app.js', 'db.js', 'ui.js', 'cli.js'].includes(f));
assert(workers.length > 0, 'No optimization worker chunks were built');
for (const name of workers) {
  const code = fs.readFileSync(path.join(root, 'js', name), 'utf8');
  for (const match of code.matchAll(/importScripts\(["']([^"']+)["']/g)) {
    const url = match[1].split('?')[0];
    if (/^https?:/.test(url)) continue;
    assert(!url.startsWith('/'), `Root-relative worker dependency: ${url}`);
    assert(fs.existsSync(path.resolve(root, 'js', url)), `Missing worker dependency: ${url}`);
  }
}
console.log(`Pages bundle verified: ${required.length} required files, ${references} CSS assets, ${workers.length} worker/lazy chunks.`);
require('node:child_process').execFileSync(process.execPath, [path.resolve(__dirname, 'verify-korean.cjs'), '--dist'], {stdio: 'inherit'});
