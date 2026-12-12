import { Artifact } from '../src/js/classes/Artifact';
import { Backup } from '../src/js/classes/Backup';
import { CalcSet } from '../src/js/classes/CalcSet';
import { Rotation } from '../src/js/classes/Rotation';
import { Storage } from '../src/js/classes/Storage';
import { DB } from '../src/js/db/DB';
import demoInventory from '../examples/demo-artifacts.GOOD.json';

global.DB = DB;
global.UI = {Lang: {get: () => ''}};

class MemoryStorage {
    data = {};
    getItem(key) { return this.data[key] ?? null; }
    setItem(key, value) { this.data[key] = String(value); }
    removeItem(key) { delete this.data[key]; }
}

beforeEach(() => { global.localStorage = new MemoryStorage(); });
afterEach(() => { delete global.localStorage; });

function createStorage() {
    const app = {getSetting: () => '', setSetting: () => {}, refresh: () => {}};
    const storage = new Storage(app);
    app.storage = storage;
    return storage;
}

function seedStorage() {
    const storage = createStorage();
    const build = new CalcSet();
    build.setChar(DB.Chars.get('Albedo'));
    build.setEnemy(DB.Enemies.getFirst().getFirst());
    storage.char.add(build, {title: 'Existing character'});
    storage.rotation.add(new Rotation({items: []}), {title: 'Existing rotation', icon: 'Albedo'});
    const art = Artifact.fromGood(demoInventory.artifacts[0]);
    art.setLocked(true);
    art.setGroups(['Saved group']);
    storage.artifacts.addArtifacts([art]);
    return storage;
}

function snapshot() { return JSON.stringify(global.localStorage.data); }

test('artifact-only backup roundtrip leaves saved characters and rotations untouched', () => {
    const source = seedStorage();
    const charsBefore = localStorage.getItem('char');
    const rotationsBefore = localStorage.getItem('rotation');
    const backup = Backup.fromString(source.createBackup({saveArts: true}).stringify());
    expect(backup.getChars()).toBeUndefined();
    expect(backup.getRotations()).toBeUndefined();
    expect(backup.getArtifacts()).toHaveLength(1);
    expect(source.loadBackup(backup)).toBe(true);
    expect(localStorage.getItem('char')).toBe(charsBefore);
    expect(localStorage.getItem('rotation')).toBe(rotationsBefore);
    const loaded = createStorage().artifacts.listArtifacts()[0];
    expect(loaded.isLocked()).toBe(true);
    expect(loaded.getGroups()).toEqual(['Saved group']);
});

test.each([
    ['chars', 'char'], ['artifacts', 'artifact_pool'], ['rotations', 'rotation'],
])('explicit empty %s clears that collection and preserves omitted collections', (section, storageKey) => {
    const storage = seedStorage();
    const before = {...localStorage.data};
    const backup = Backup.fromString(JSON.stringify({version: 1, [section]: []}));
    expect(backup).not.toBeNull();
    expect(storage.loadBackup(backup)).toBe(true);
    expect(JSON.parse(localStorage.getItem(storageKey))).toEqual([]);
    for (const otherKey of ['char', 'artifact_pool', 'rotation']) {
        if (otherKey !== storageKey) expect(localStorage.getItem(otherKey)).toBe(before[otherKey]);
    }
});

test('append mode with explicit empty collections preserves existing saves', () => {
    const storage = seedStorage();
    const before = snapshot();
    const backup = Backup.fromString('{"version":1,"chars":[],"artifacts":[],"rotations":[]}');
    expect(storage.loadBackup(backup, {addChars: true, addArts: true, addRotations: true})).toBe(true);
    expect(snapshot()).toBe(before);
});

test.each([
    null, [], 42, {}, {version: 1}, {version: 2, chars: []},
    {version: 1, chars: null}, {version: 1, artifacts: {}},
    {version: 1, chars: [null]}, {version: 1, rotations: [{data: '!'}]},
])('malformed backup is rejected before any saved collection is changed: %j', data => {
    const storage = seedStorage();
    const before = snapshot();
    expect(() => Backup.fromString(JSON.stringify(data))).not.toThrow();
    expect(Backup.fromString(JSON.stringify(data))).toBeNull();
    expect(storage.loadBackup(new Backup(data))).toBe(false);
    expect(snapshot()).toBe(before);
});

test('one invalid later record prevents valid earlier sections from being applied', () => {
    const storage = seedStorage();
    const before = snapshot();
    const data = {version: 1, chars: [], artifacts: [storage.artifacts.list()[0], {data: '!'}]};
    expect(Backup.fromString(JSON.stringify(data))).toBeNull();
    expect(storage.loadBackup(new Backup(data))).toBe(false);
    expect(snapshot()).toBe(before);
});

test('a full valid backup restores all three collections with artifact roll metadata intact', () => {
    const source = seedStorage();
    const artifact = source.artifacts.listArtifacts()[0];
    const payload = source.createBackup().stringify();
    global.localStorage = new MemoryStorage();
    const destination = createStorage();
    expect(destination.loadBackup(Backup.fromString(payload))).toBe(true);
    expect(destination.char.list()).toHaveLength(1);
    expect(destination.rotation.list()).toHaveLength(1);
    const restored = destination.artifacts.listArtifacts()[0];
    expect(restored.getCanonicalHash()).toBe(artifact.getCanonicalHash());
    expect(restored.getMetadata()).toEqual(artifact.getMetadata());
    expect(restored.isLocked()).toBe(true);
    expect(restored.getGroups()).toEqual(['Saved group']);
});
