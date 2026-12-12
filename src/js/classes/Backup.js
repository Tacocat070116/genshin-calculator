import { Artifact } from "./Artifact";
import { CalcSet } from "./CalcSet";
import { Rotation } from "./Rotation";
import { Serializer } from "./Serializer";
import { StorageItemArtifacts } from "./StorageItem/Artifacts";

export class Backup {
    constructor(data) {
        this.data = data;
    }

    setLastModified(lastModified) {
        this.data.lastModified = lastModified;
    }

    getLastModified() {
        return this.data.lastModified || 0;
    }

    getChars() {
        return this.data.chars;
    }

    getArtifacts() {
        return this.data.artifacts;
    }

    getRotations() {
        return this.data.rotations;
    }

    stringify() {
        return JSON.stringify(this.data);
    }

    toBlob() {
        return new Blob([this.stringify()], {type: "application/json;charset=utf-8"});
    }

    static fromStorage(storage, opts) {
        if (!opts) {
            opts = {
                saveChars: 1,
                saveArts: 1,
                saveRotations: 1,
            };
        }

        let data = {
            version: 1,
        };

        if (opts.saveChars) {
            let items = storage.char.list();
            data.chars = [];

            for (let i in items) {
                let item = items[i];
                let set = storage.char.decodeItem(item.data);

                if (set) {
                    data.chars.push(item);
                }
            }
        }

        if (opts.saveArts) {
            let items = storage.artifacts.list();

            data.artifacts = [];
            for (let item of items) {
                data.artifacts.push(item);
            }
        }

        if (opts.saveRotations) {
            let items = storage.rotation.list();

            data.rotations = [];
            for (let i in items) {
                let item = items[i];
                let set = storage.rotation.decodeItem(item.data);

                if (set) {
                    data.rotations.push(item);
                }
            }
        }

        return new Backup(data);
    }

    static fromString(string) {
        try {
            return Backup.fromData(JSON.parse(string));
        } catch {
            return null;
        }
    }

    // Validate every supplied collection before a restore can modify storage.
    // An omitted collection means "leave unchanged"; [] explicitly means empty.
    static fromData(data) {
        if (!data || typeof data !== 'object' || Array.isArray(data) || data.version !== 1) {
            return null;
        }
        const sections = ['chars', 'artifacts', 'rotations'];
        if (!sections.some(name => Object.prototype.hasOwnProperty.call(data, name))) return null;

        const result = {version: 1};
        const modified = Number(data.lastModified);
        if (Number.isFinite(modified) && modified >= 0) result.lastModified = modified;

        try {
            for (const name of sections) {
                if (!Object.prototype.hasOwnProperty.call(data, name)) continue;
                if (!Array.isArray(data[name])) return null;
                result[name] = [];

                for (const item of data[name]) {
                    if (!item || typeof item !== 'object' || Array.isArray(item) ||
                        typeof item.data !== 'string' || !/^[A-Za-z\x00]+$/.test(item.data)) return null;

                    const input = Serializer.unpack(item.data);
                    if (!input?.length) return null;
                    const type = name === 'chars' ? CalcSet : name === 'artifacts' ? Artifact : Rotation;
                    const decoded = type.deserialize(input);
                    if (!decoded || input.length) return null;

                    if (name === 'artifacts') {
                        result[name].push(StorageItemArtifacts.getValidData(item));
                    } else {
                        const normalized = {title: String(item.title || ''), data: item.data};
                        if (name === 'rotations' && (typeof item.icon === 'string' || typeof item.icon === 'number')) {
                            normalized.icon = item.icon;
                        }
                        result[name].push(normalized);
                    }
                }
            }
        } catch {
            return null;
        }
        return new Backup(result);
    }
}
