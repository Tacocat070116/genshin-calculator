// Static hosting has no configured account service. This adapter preserves
// the storage interface without loading Google scripts or making requests.
export class Syncronize {
    constructor(app) {
        this.app = app;
    }

    init() {
        this.disable();
    }

    isConfigured() { return false; }
    isEnabled() { return false; }
    isScriptsLoaded() { return false; }

    driveInitApp() {
        this.disable();
        return false;
    }

    disable() {
        this.app.setSetting('storage_sync_enabled', 0);
        this.app.setSetting('token_response', '');
        this.app.setSetting('storage_backup_file', '');
        this.app.setSetting('storage_hint_email', '');
        globalThis.UI?.Sync?.disable();
    }

    queue() {
        this.app.setSetting('storage_last_modified', Date.now());
    }
}
