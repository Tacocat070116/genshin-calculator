import { ScannerTextSubstat } from '../src/js/classes/Scanner/Text/Substat';

const labels = {
    kor: {atk: '공격력', def: '방어력', hp: 'HP', mastery: '원소 마스터리', recharge: '원소 충전 효율', crit_dmg: '치명타 피해', crit_rate: '치명타 확률'},
    eng: {atk: 'ATK', def: 'DEF', hp: 'HP', mastery: 'Elemental Mastery', recharge: 'Energy Recharge', crit_dmg: 'CRIT DMG', crit_rate: 'CRIT Rate'},
    rus: {atk: 'Сила атаки', def: 'Защита', hp: 'HP', mastery: 'Мастерство стихий', recharge: 'Восстановление энергии', crit_dmg: 'Крит. урон', crit_rate: 'Шанс крит. попадания'},
};

function scanner(locale) {
    global.UI = {Lang: {get: key => labels[locale][key.split('.')[1]]}};
    return new ScannerTextSubstat();
}

afterEach(() => { delete global.UI; });

test.each([
    ['공격력+19', 'atk', 19],
    ['공격력+5.8%', 'atk_percent', 5.8],
    ['방어력+23', 'def', 23],
    ['방어력+7.3 %', 'def_percent', 7.3],
    ['HP+5.8%', 'hp_percent', 5.8],
    ['원소 마스터리+23', 'mastery', 23],
    ['원소 충전 효율+6.5%', 'recharge', 6.5],
    ['치명타 확률+3.9%', 'crit_rate', 3.9],
    ['치명타피해+7.8%', 'crit_dmg', 7.8],
    [' · 치명타 피해 ＋７.８％ ', 'crit_dmg', 7.8],
])('Korean artifact OCR preserves the type and value in %s', (text, stat, value) => {
    expect(scanner('kor').process(text)).toEqual({stat, value});
});

test('short Korean stat names use the closest match instead of the last fuzzy match', () => {
    const parser = scanner('kor');
    expect(parser.process('공격력+23')).toEqual({stat: 'atk', value: 23});
    expect(parser.process('공어력+23')).toBeNull();
});

test.each([
    ['eng', 'ATK+5.8%', 'atk_percent', 5.8],
    ['eng', 'CRIT Rate+3.9%', 'crit_rate', 3.9],
    ['rus', 'Сила атаки+5,8%', 'atk_percent', 5.8],
    ['rus', 'Крит. урон+7,8%', 'crit_dmg', 7.8],
])('existing %s OCR remains compatible with %s', (locale, text, stat, value) => {
    expect(scanner(locale).process(text)).toEqual({stat, value});
});
