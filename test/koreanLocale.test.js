import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {Lang} from '../src/js/ui/Lang';
import {Stats} from '../src/js/classes/Stats';

function loadKorean() {
    const context = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../src/js/lang/kor.js'), 'utf8'), context);
    global.window = context.window;
    global.localStorage = {};
    return new Lang();
}

afterEach(() => {
    delete global.window;
    delete global.localStorage;
});

test('every Korean dynamic description renders with the real language parser', () => {
    const lang = loadKorean();
    const failures = [];
    for (const [category, entries] of Object.entries(window.lang_strings)) {
        for (const [key, text] of Object.entries(entries)) {
            if (!text.includes('%{')) continue;
            const stats = new Stats();
            for (const match of text.matchAll(/%\{(\w+)/g)) stats.set(match[1], 12.5);
            const rendered = lang.getTalent(category + '.' + key, stats);
            if (rendered.includes('%{') || rendered.includes('NaN') || rendered.includes('undefined')) {
                failures.push(category + '.' + key);
            }
        }
    }
    expect(failures).toEqual([]);
});

test('Korean weapon description updates its displayed value with refinement stats', () => {
    const lang = loadKorean();
    const first = lang.getTalent('talent_descr.weapon_alley_flash', new Stats({dmg_all: 12}));
    const fifth = lang.getTalent('talent_descr.weapon_alley_flash', new Stats({dmg_all: 24}));
    expect(first).toContain('12%');
    expect(fifth).toContain('24%');
    expect(first).toContain('캐릭터가 주는 피해');
    expect(first).not.toContain('%{');
});

test('same English words retain the Korean term for their own mechanic', () => {
    const lang = loadKorean();
    expect(lang.get('feature_burst.ayaka_bladestorm_dmg')).toContain('만개');
    expect(lang.get('feature_other.nilou_bloom_bonus')).toContain('개화');
    expect(lang.get('feature_burst.lauma_bloom_dmg_increase')).toContain('개화');
    expect(lang.get('talent_name.clorinde_night_watch')).toBe('밤 순찰');
    expect(lang.get('talent_name.weapon_widsith_2')).toBe('영탄곡');
});

test('Korean skill labels preserve navigation to the corresponding skill', () => {
    const lang = loadKorean();
    const rendered = lang.getTalent('talent_descr.albedo_homuncular_nature', new Stats());
    expect(rendered).toContain('data-skill="burst"');
    expect(rendered).toContain('탄생식·대지의 파동');
});
