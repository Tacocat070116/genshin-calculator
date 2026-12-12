// This GitHub Pages edition does not configure a Google OAuth application.
// Keep the adapter inert so an upstream client ID, key, or saved token can
// never be used accidentally. Local backup import/export remains available.
export class GoogleDrive {
    isConfigured() { return false; }
    isLogged() { return false; }
    hasAccess() { return false; }
    isGapiLoaded() { return false; }
    init() { return false; }
    requestLogin() { return false; }
    setToken() { return false; }
    checkLogin() { return false; }
    revoke() { this.response = undefined; }
    logout() { this.response = undefined; }
}
