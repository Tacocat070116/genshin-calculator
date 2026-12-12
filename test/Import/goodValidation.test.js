import { Artifact } from '../../src/js/classes/Artifact';
import { CODES, ImporterGood, planArtifactImport } from '../../src/js/classes/Importer/Good';
import { DB } from '../../src/js/db/DB';

global.DB = DB;
global.UI = {Lang: {get: () => ''}};

function validArtifact(overrides = {}) {
    return {
        setKey: 'GladiatorsFinale',
        slotKey: 'flower',
        level: 20,
        rarity: 5,
        mainStatKey: 'hp',
        substats: [
            {key: 'atk_', value: 10.5},
            {key: 'critRate_', value: 7.0},
            {key: 'critDMG_', value: 14.0},
            {key: 'enerRech_', value: 11.7},
        ],
        ...overrides,
    };
}

function goodFile(artifacts) {
    return JSON.stringify({format: 'GOOD', version: 3, artifacts});
}

describe('GOOD validation keeps usable inventory and reports exclusions', () => {
    test.each(['{', '', 'not json'])('rejects malformed JSON: %s', text => {
        expect(new ImporterGood().process(text).code).toBe(CODES.ERROR_INVALID_FILE);
    });

    test.each([
        'null', 'false', '0', '"GOOD"', '[]', '{}',
        '{"format":"GOOD"}', '{"format":"GOOD","artifacts":null}',
        '{"format":"other","artifacts":[]}',
    ])('rejects invalid envelopes without throwing: %s', text => {
        expect(new ImporterGood().process(text).code).toBe(CODES.ERROR_INVALID_FORMAT);
    });

    test('preserves supported artifact values through import, GOOD v3 export and reimport', () => {
        const importer = new ImporterGood();
        const imported = importer.process(goodFile([validArtifact()]));
        expect(imported.code).toBe(CODES.OK);
        expect(imported.counts).toEqual({success: 1, errors: 0});

        const exported = ImporterGood.export(imported.items);
        expect(exported.version).toBe(3);
        expect(exported.artifacts[0]).toMatchObject(validArtifact());
        const roundTrip = importer.process(JSON.stringify(exported));
        expect(roundTrip.items[0].getHash()).toBe(imported.items[0].getHash());
        expect(roundTrip.items[0].calcStats().get('hp')).toBeGreaterThan(0);
    });

    test('exports the required GOOD v3 source identifier with its artifact array', () => {
        const artifact = Artifact.fromGood(validArtifact());
        const exported = ImporterGood.export([artifact]);
        expect(exported).toMatchObject({
            format: 'GOOD',
            version: 3,
            source: 'Tacocat Genshin Calculator',
        });
        expect(Array.isArray(exported.artifacts)).toBe(true);
        expect(exported.artifacts).toHaveLength(1);
        expect(Artifact.fromGood(exported.artifacts[0]).getCanonicalHash()).toBe(artifact.getCanonicalHash());
    });

    test('imports valid records while counting unsupported and malformed records', () => {
        const valid = validArtifact();
        const result = new ImporterGood().process(goodFile([
            valid, valid,
            validArtifact({setKey: 'UnsupportedFutureSet'}),
            null,
            validArtifact({level: 21}),
        ]));
        expect(result.code).toBe(CODES.OK);
        expect(result.items).toHaveLength(1);
        expect(result.counts).toEqual({success: 1, errors: 3});
    });

    test('does not count unsupported records as usable artifacts', () => {
        const result = new ImporterGood().process(goodFile([
            validArtifact({setKey: 'UnsupportedFutureSet'}),
        ]));
        expect(result.items).toHaveLength(0);
        expect(result.counts).toEqual({success: 0, errors: 1});
    });

    test('isolates serialization failure to the affected record', () => {
        const hash = jest.spyOn(Artifact.prototype, 'getCanonicalHash').mockImplementationOnce(() => {
            throw new Error('Invalid artifact payload');
        });
        try {
            const result = new ImporterGood().process(goodFile([validArtifact(), validArtifact()]));
            expect(result.items).toHaveLength(1);
            expect(result.counts).toEqual({success: 1, errors: 1});
        } finally {
            hash.mockRestore();
        }
    });

    test('continues to deduplicate substats in a different display order', () => {
        const first = validArtifact();
        const reordered = {...first, substats: [...first.substats].reverse()};
        const result = new ImporterGood().process(goodFile([first, reordered]));
        expect(result.counts).toEqual({success: 1, errors: 0});
        expect(result.items[0].getSubStats().map(item => item.stat)).toEqual([
            'atk_percent', 'crit_rate', 'crit_dmg', 'recharge',
        ]);
    });
});

describe('GOOD artifact structural validation', () => {
    test.each([null, undefined, false, 'artifact', []])('rejects non-object artifact records', value => {
        expect(Artifact.fromGood(value)).toBeNull();
    });

    test.each([
        {rarity: 0}, {rarity: 3}, {rarity: 6}, {rarity: 4.5}, {rarity: '5'},
        {level: -1}, {level: 21}, {level: 1.5}, {level: '20'}, {level: NaN},
        {rarity: 4, level: 17},
        {setKey: 'UnknownSet'}, {setKey: '__proto__'}, {setKey: {}},
        {slotKey: 'invalid'}, {slotKey: '__proto__'},
        {mainStatKey: 'critRate_'}, {mainStatKey: '__proto__'},
        {substats: undefined}, {substats: null}, {substats: {}}, {substats: [null]},
        {substats: [{key: 'missingStat', value: 1}]},
        {substats: [{key: '__proto__', value: 1}]},
        {substats: [{key: 'critRate_', value: -1}]},
        {substats: [{key: 'critRate_', value: '7.0'}]},
        {substats: [{key: 'critRate_', value: Infinity}]},
        {substats: [{key: 'critRate_', value: NaN}]},
        {substats: [{key: 'hp', value: 239}]},
        {substats: [{key: 'critRate_', value: 7}, {key: 'critRate_', value: 3.5}]},
        {unactivatedSubstats: null}, {unactivatedSubstats: {}},
    ])('rejects invalid artifact data: %j', overrides => {
        expect(Artifact.fromGood(validArtifact(overrides))).toBeNull();
    });

    test('accepts the correct rarity-specific maximum level', () => {
        expect(Artifact.fromGood(validArtifact({rarity: 4, level: 16}))).not.toBeNull();
        expect(Artifact.fromGood(validArtifact({rarity: 5, level: 20}))).not.toBeNull();
    });

    test('keeps initialValue fallback and inactive lines supported by GOOD v3', () => {
        const input = validArtifact({
            level: 0, totalRolls: 3, lock: true,
            substats: [
                {key: 'critRate_', initialValue: 3.9},
                {key: 'critDMG_', initialValue: 7.8},
                {key: 'atk', initialValue: 19},
            ],
            unactivatedSubstats: [{key: 'enerRech_', initialValue: 6.5}],
        });
        const artifact = Artifact.fromGood(input);
        expect(artifact.getSubStats()).toHaveLength(3);
        expect(artifact.getUnactivatedSubStats()).toEqual([{stat: 'recharge', value: 6.5}]);
        expect(artifact.getMetadata()).toEqual({
            totalRolls: 3,
            initialValues: {crit_rate: 3.9, crit_dmg: 7.8, atk: 19, recharge: 6.5},
        });
        expect(artifact.isLocked()).toBe(true);
        expect(Artifact.fromGood(artifact.toGood()).getMetadata()).toEqual(artifact.getMetadata());
    });
});

test('each import preview remains independent without changing saved inventory', () => {
    const saved = Artifact.fromGood(validArtifact());
    const replacement = Artifact.fromGood(validArtifact({
        substats: [{key: 'critRate_', value: 3.5}],
    }));
    const originalHash = saved.getHash();

    const first = planArtifactImport([saved], [saved]);
    const second = planArtifactImport([saved], [replacement]);
    expect(first.matched).toHaveLength(1);
    expect(first.added).toHaveLength(0);
    expect(second.matched).toHaveLength(0);
    expect(second.added).toHaveLength(1);
    expect(second.missing).toHaveLength(1);
    expect(saved.getHash()).toBe(originalHash);
});
