import demoInventory from '../examples/demo-artifacts.GOOD.json';
import { ArtifactsSuggest } from '../src/js/classes/ArtifactsSuggest';
import { CalcSet } from '../src/js/classes/CalcSet';
import { CODES, ImporterGood } from '../src/js/classes/Importer/Good';
import { DB } from '../src/js/db/DB';

global.DB = DB;

const SLOTS = ['flower', 'plume', 'sands', 'goblet', 'circlet'];
const FEATURE = 'skill.albedo_blossom';
// The optimizer otherwise assumes unspecified conditional set effects are on.
// Pin the same conditions for both calculation paths so this checks arithmetic,
// not two different combat scenarios.
const SET_EFFECTS = {
    'set.husk_of_opulent_dreams_4_def': 0,
    'set.husk_of_opulent_dreams_4_geo': 0,
    'set.golden_troupe_4': false,
};

function importDemo() {
    return new ImporterGood().process(JSON.stringify(demoInventory));
}

function combinationKey(artifacts) {
    return artifacts.map(artifact => artifact.getCanonicalHash()).sort().join('|');
}

test('downloadable demo imports ten valid synthetic artifacts with two choices per slot', () => {
    expect(demoInventory.format).toBe('GOOD');
    expect(demoInventory.version).toBe(3);
    expect(demoInventory.source).toBe('Tacocat demo (synthetic)');

    const result = importDemo();
    expect(result.code).toBe(CODES.OK);
    expect(result.counts.success).toBe(10);
    expect(result.counts.errors).toBe(0);
    expect(result.items).toHaveLength(10);
    expect(new Set(result.items.map(artifact => artifact.getCanonicalHash())).size).toBe(10);

    for (const slot of SLOTS) {
        const choices = result.items.filter(artifact => artifact.getSlot() === slot);
        expect(choices).toHaveLength(2);
        expect(choices.map(artifact => artifact.toGood().setKey).sort()).toEqual([
            'GoldenTroupe',
            'HuskOfOpulentDreams',
        ]);
    }

    for (const artifact of result.items) {
        // Validate main/substat compatibility and achievable roll values through
        // the same validation used by the artifact editor, not just JSON syntax.
        expect(artifact.getErrors()).toEqual([]);
        expect(artifact.level).toBe(20);
        expect(artifact.rarity).toBe(5);
        expect(artifact.getMetadata().totalRolls).toBe(9);
        expect(artifact.isLocked()).toBe(false);
    }
});

test('demo inventory survives GOOD export and re-import without losing stats or roll metadata', () => {
    const first = importDemo();
    const exported = ImporterGood.export(first.items);
    const second = new ImporterGood().process(JSON.stringify(exported));

    expect(second.code).toBe(CODES.OK);
    expect(second.counts.success).toBe(10);
    expect(second.counts.errors).toBe(0);
    expect(second.items.map(artifact => artifact.getCanonicalHash()).sort()).toEqual(
        first.items.map(artifact => artifact.getCanonicalHash()).sort()
    );
    expect(second.items.map(artifact => artifact.getMetadata())).toEqual(
        first.items.map(artifact => artifact.getMetadata())
    );
});

test('Albedo CPU optimization evaluates all 32 demo loadouts and ranks real calculated values', () => {
    const build = new CalcSet();
    build.setChar(DB.Chars.get('Albedo'));
    build.setEnemy(DB.Enemies.getFirst().getFirst());

    const suggester = new ArtifactsSuggest({
        build,
        artifacts: importDemo().items,
        featureName: FEATURE,
        featureType: 'average',
        settings: {sets_settings: {...SET_EFFECTS}, stats: {}, setMinValues: {}, setMaxValues: {}},
        limit: 32,
        useGPU: false,
        showBeta: false,
    });

    suggester.prepare();
    expect(suggester.totalCombinations).toBe(32);
    const results = suggester.getResult();

    expect(results).toHaveLength(32);
    expect(suggester.currentCombinations).toBe(32);
    expect(suggester.skippedCombinations).toBe(0);
    expect(new Set(results.map(result => combinationKey(result.artifacts))).size).toBe(32);

    for (let index = 0; index < results.length; index++) {
        const result = results[index];
        expect(Number.isFinite(result.value)).toBe(true);
        expect(result.value).toBeGreaterThan(0);
        expect(result.artifacts.map(artifact => artifact.getSlot()).sort()).toEqual([...SLOTS].sort());
        if (index > 0) expect(results[index - 1].value).toBeGreaterThanOrEqual(result.value);

        // Re-equip each returned loadout through the regular calculator path.
        // This checks the compiled optimizer's result without inventing Albedo
        // damage coefficients or hardcoding a supposed best artifact set.
        const equipped = build.clone();
        for (const artifact of result.artifacts) equipped.setArtifact(artifact);
        equipped.setArtifactsSettings({...SET_EFFECTS});
        equipped.artifacts.removeInvalidSettings();
        const ordinaryValue = equipped.calcFeatures(1)[FEATURE].average;
        expect(result.value).toBeCloseTo(ordinaryValue, 6);
    }
});
