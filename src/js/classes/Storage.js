import { Artifact } from "./Artifact";
import { Backup } from "./Backup";
import { Serializer } from "./Serializer";
import { StorageItemArtifacts } from "./StorageItem/Artifacts";
import { StorageItemArtifactActionHistory } from "./StorageItem/ArtifactActionHistory";
import { StorageItemChar } from "./StorageItem/Char";
import { StorageItemRotation } from "./StorageItem/Rotation";
import { StorageItemSettings } from "./StorageItem/Settings";
import { Syncronize } from "./StorageItem/Syncronize";
import { migrateArtifactPersistence } from "./StorageMigration/Artifacts";

export class Storage {
    constructor(app) {
        this.app = app;
        this.artifactMigration = migrateArtifactPersistence(
            typeof localStorage == 'undefined' ? null : localStorage,
        );
        this.char = new StorageItemChar();
        this.rotation = new StorageItemRotation();
        this.artifacts = new StorageItemArtifacts();
        this.actionHistory = new StorageItemArtifactActionHistory();
        this.settings = new StorageItemSettings();
        this.sync = new Syncronize(app);
    }

    createBackup(opts) {
        let backup = Backup.fromStorage(this, opts);
        backup.setLastModified(this.app.getSetting('storage_last_modified') || Date.now());
        return backup;
    }

    loadBackup(backup, opts) {
        // Revalidate here as callers may construct a Backup directly.
        const validated = Backup.fromData(backup?.data);
        if (!validated) return false;
        opts = Object.assign({}, opts);

        const chars = validated.getChars();
        const rotations = validated.getRotations();
        const artifacts = validated.getArtifacts();
        const targets = [
            [chars, this.char], [rotations, this.rotation], [artifacts, this.artifacts],
        ];
        if (targets.some(([items, target]) => items !== undefined && target.error)) return false;

        // Decode and prepare all artifacts before touching any existing saves.
        let toAdd;
        if (artifacts !== undefined) {
            toAdd = [];
            try {
                for (const item of artifacts) {
                    const input = Serializer.unpack(item.data);
                    const art = Artifact.deserialize(input);
                    if (!art || input.length) return false;
                    art.setLocked(item.locked);
                    art.setGroups(item.group);
                    toAdd.push(art);
                }
            } catch {
                return false;
            }
        }

        if (chars !== undefined) this.char.fromBackup(chars, opts.addChars);
        if (rotations !== undefined) this.rotation.fromBackup(rotations, opts.addRotations);
        if (toAdd !== undefined) this.artifacts.addArtifacts(toAdd, !opts.addArts);
        return true;
    }
}
