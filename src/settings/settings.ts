export interface GitHubSyncSettings {
  firstSync: boolean;
  // Runtime only. Read from the Obsidian keychain (or this device's local
  // storage on Obsidian < 1.11.4) and never written to data.json.
  githubToken: string;
  // Name of the keychain secret that holds the token. Synced with the vault.
  githubTokenSecret: string;
  githubOwner: string;
  githubRepo: string;
  githubBranch: string;
  syncStrategy: "manual" | "interval";
  syncInterval: number;
  syncOnStartup: boolean;
  syncConfigDir: boolean;
  conflictHandling: "overwriteLocal" | "ask" | "overwriteRemote";
  conflictViewMode: "default" | "unified" | "split";
  showStatusBarItem: boolean;
  showFileExplorerBadges: boolean;
  showSyncRibbonButton: boolean;
  showConflictsRibbonButton: boolean;
  enableLogging: boolean;
}

export const DEFAULT_SETTINGS: GitHubSyncSettings = {
  firstSync: true,
  githubToken: "",
  githubTokenSecret: "",
  githubOwner: "",
  githubRepo: "",
  githubBranch: "main",
  syncStrategy: "interval",
  syncInterval: 1,
  syncOnStartup: true,
  syncConfigDir: false,
  conflictHandling: "ask",
  conflictViewMode: "default",
  showStatusBarItem: true,
  showFileExplorerBadges: true,
  showSyncRibbonButton: true,
  showConflictsRibbonButton: true,
  enableLogging: false,
};

export const DEFAULT_TOKEN_SECRET_ID = "github-gitless-sync-token";

export function normalizeSyncInterval(value: number): number {
  return Number.isFinite(value) && value >= 1 && value <= 1440
    ? value
    : 1;
}
