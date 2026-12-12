import { EnkaApi, ENKA_IMPORT_MAX_BYTES } from '../src/js/classes/API/Enka';
import { DB } from '../src/js/db/DB';
import { Syncronize } from '../src/js/classes/StorageItem/Syncronize';

global.DB = DB;

function avatar(avatarId = 10000125, level = 100) {
    const char = DB.Chars.getByGameId(avatarId);
    return {
        avatarId,
        propMap: {'1002': {ival: '6'}, '4001': {ival: String(level)}},
        equipList: [],
        talentIdList: [],
        skillDepotId: char.skillDepotId,
        skillLevelMap: {},
    };
}

test('local Enka showcase import produces a usable build without making a request', () => {
    const originalFetch = globalThis.fetch;
    const originalXhr = globalThis.XMLHttpRequest;
    let requests = 0;
    globalThis.fetch = () => { requests++; throw new Error('unexpected request'); };
    globalThis.XMLHttpRequest = class { constructor() { requests++; throw new Error('unexpected request'); } };
    try {
        const result = new EnkaApi().importJSON(JSON.stringify({avatarInfoList: [avatar()]}));
        expect(result.ok).toBe(true);
        expect(result.data.characters).toHaveLength(1);
        expect(result.data.characters[0].set.getChar().getLevels().level).toBe(100);
        expect(result.skipped).toBe(0);
        expect(requests).toBe(0);
    } finally {
        globalThis.fetch = originalFetch;
        globalThis.XMLHttpRequest = originalXhr;
    }
});

test('saved-build JSON preserves build names and reports unsupported records', () => {
    const result = new EnkaApi().importJSON(JSON.stringify({
        '10000125': [
            {name: 'My local build', avatar_data: avatar()},
            {name: 'Unsupported', avatar_data: {avatarId: 99999999}},
        ],
    }));
    expect(result.ok).toBe(true);
    expect(result.data.characters).toHaveLength(1);
    expect(result.data.characters[0].title).toBe('My local build');
    expect(result.skipped).toBe(1);
});

test('a single avatar object and a UTF-8 BOM export are accepted locally', () => {
    const result = new EnkaApi().importJSON('\uFEFF' + JSON.stringify(avatar(10000114, 95)));
    expect(result.ok).toBe(true);
    expect(result.data.characters[0].set.getChar().getLevels().level).toBe(95);
});

test.each(['', '{', 'null', '[]', '123', '{"format":"GOOD","artifacts":[]}', '{"playerInfo":{}}'])(
    'unsupported or invalid JSON is rejected without producing data: %s', text => {
        const result = new EnkaApi().importJSON(text);
        expect(result.ok).toBe(false);
        expect(result.data).toBeUndefined();
    }
);

test('empty or incomplete showcase data does not produce a misleading build', () => {
    const empty = new EnkaApi().importJSON('{"avatarInfoList":[]}');
    expect(empty.ok).toBe(true);
    expect(empty.data.characters).toHaveLength(0);
    const incomplete = new EnkaApi().importJSON('{"avatarInfoList":[null,{"avatarId":10000125}]}');
    expect(incomplete.ok).toBe(true);
    expect(incomplete.data.characters).toHaveLength(0);
    expect(incomplete.skipped).toBe(2);
});

test('large local imports are rejected before build processing', () => {
    expect(new EnkaApi().importJSON('{' + ' '.repeat(ENKA_IMPORT_MAX_BYTES) + '}').error).toBe('enka_import.error_size');
    expect(new EnkaApi().importJSON(JSON.stringify({avatarInfoList: Array(1001).fill({})})).error).toBe('enka_import.error_count');
});

test('static storage initialization disables stale sync credentials while retaining local builds', () => {
    const settings = new Map([
        ['storage_sync_enabled', 1], ['token_response', '{"access_token":"old-token"}'],
        ['storage_backup_file', 'old-file'], ['last_build', 'saved-local-build'],
    ]);
    const sync = new Syncronize({setSetting: (name, value) => settings.set(name, value)});
    sync.init();
    expect(sync.isEnabled()).toBe(false);
    expect(sync.isConfigured()).toBe(false);
    expect(settings.get('storage_sync_enabled')).toBe(0);
    expect(settings.get('token_response')).toBe('');
    expect(settings.get('last_build')).toBe('saved-local-build');
});
