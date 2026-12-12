const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const packRoot = path.resolve(__dirname, process.argv.includes('--dist') ? '../dist/js/lang' : '../src/js/lang');
function load(name) {
  const context = {window: {}};
  vm.runInNewContext(fs.readFileSync(path.join(packRoot, name + '.js'), 'utf8'), context);
  return context.window;
}
const english = load('eng').lang_strings;
const koreanPack = load('kor');
assert.equal(koreanPack.lang_name, 'kor');
assert.equal(koreanPack.lang_meta.locale, 'ko-KR');
const missing = koreanPack.lang_meta.fallbackKeys;
assert.equal(missing.length, 0, `Untranslated Korean keys (${missing.length}): ${missing.slice(0,30).join(', ')}`);
const mismatches = [];
let total = 0;
const tokens = text => [...text.matchAll(/\+?%\{[^{}]+\}/g)].map(match => match[0]).sort();
const refs = text => [...new Set([...text.matchAll(/\bskill\{((?:attack|skill|burst|n\d+)):/g)].map(match => match[1]))].sort();
const tabs = text => [...new Set([...text.matchAll(/\btab\{([\w-]+):/g)].map(match => match[1]))].sort();
const formats = text => [...text.matchAll(/format\{\w+=\w+\|[\w.%{}]+\}/g)].map(match => match[0]).sort();
for (const [category, entries] of Object.entries(english)) {
  for (const [key, original] of Object.entries(entries)) {
    const translated = koreanPack.lang_strings[category]?.[key];
    if (!original.trim()) continue;
    total++;
    if (typeof translated !== 'string' || !translated.trim()) {
      mismatches.push(`${category}.${key}: empty`);
      continue;
    }
    if (JSON.stringify(tokens(original)) !== JSON.stringify(tokens(translated))) {
      mismatches.push(`${category}.${key}: calculation placeholders changed`);
    }
    if (!refs(original).every(id => refs(translated).includes(id))) {
      mismatches.push(`${category}.${key}: skill reference lost`);
    }
    if (!tabs(original).every(id => tabs(translated).includes(id))) {
        mismatches.push(`${category}.${key}: tab reference lost`);
    }
    if (JSON.stringify(formats(original)) !== JSON.stringify(formats(translated))) {
        mismatches.push(`${category}.${key}: conditional format changed`);
    }
    if (/\b(?:name|cryo|hydro|pyro|dendro|electro|geo|anemo)\{[^{}]*%\{/.test(translated)) {
        mismatches.push(`${category}.${key}: nested dynamic style breaks runtime rendering`);
    }
    if (/<\/?(?:script|iframe)|\son\w+\s*=|javascript:/i.test(translated)) {
      mismatches.push(`${category}.${key}: executable markup`);
    }
  }
}
assert.equal(mismatches.length, 0, `Korean locale contract errors (${mismatches.length}):\n${mismatches.slice(0,60).join('\n')}`);
assert.equal(koreanPack.lang_strings.char_name.albedo, '알베도');
assert.equal(koreanPack.lang_strings.elements.pyro, '불');
assert.equal(koreanPack.lang_strings.elements.hydro, '물');
console.log(`Korean locale verified: ${total} non-empty source keys, no missing translations, calculation placeholders and skill references preserved.`);
