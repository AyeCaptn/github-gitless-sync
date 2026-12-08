# GitHub Gitless Sync

Plugin to sync a GitHub repository with an Obsidian vault.

I highly recommend not using this plugin with another sync service.
This might create problems for this plugin when determining what needs to be synced between remote repository and local vault.

## Features

These are the main features of the plugin:

- Desktop and mobile support
- Works without `git`, but uses system `git` automatically when available
- Multiple vaults sync
- Automatic sync on fixed interval
- Manual sync
- Conflict resolution view
- Sync status overview for pending uploads, downloads, deletions, and conflicts
- Per-file sync badges in the file explorer

- Filtering by file type (TODO 🔨)

## Installation

The plugin is available as a community plugin, you can easily search for it in Obsidian and install it from there.

![Obsidian community plugin settings](./assets/install_instructions.png)

### Issues

If you find any problem please open an issue with as many details as possible.

Please also provide logs if possible, you can copy them from the settings page. Remember to enable logging first.

![Enable logging](./assets/logs_settings.png)

## Usage

### First sync

> [!IMPORTANT]
> The first sync also works when both the remote repository and the local vault already contain files. In that case the plugin reconciles both sides: local-only files are uploaded, remote-only files are downloaded, and files changed on both sides are resolved using the configured conflict handling.

You must also configure the plugin settings before syncing.

These settings are mandatory:

- Your GitHub Token (see below), unless the vault is a git repository and `git` is installed
- Repository owner
- Repository name
- Repository branch

If any of this is not set sync won't start.

### Token

A GitHub Fine-grained token is required to sync through the GitHub API, which is what mobile devices use.
Desktops where the vault is a git repository and `git` is installed sync with the repository's own credentials, such as an SSH key, and need no token. You can create one by clicking [here](https://github.com/settings/personal-access-tokens/new).
The token must have the `Contents` permission set to `Read and write` like in the screenshot below.

![GitHub Fine-grained token](./assets/token_permissions.png)

Give the token access only to your sync repo, and set an expiration date.

On Obsidian 1.11.4 and newer the token lives in Obsidian's keychain (Settings → Keychain). The plugin settings only store the secret's name, which syncs with the vault, so add the secret once on each device that needs it.
Tokens that earlier versions kept in `data.json` or local storage are moved into the keychain automatically.

### Sync modes

You can always sync manually by clicking the sync button in the side ribbon.
This will always work even if sync on interval is enabled.

New installations sync automatically on startup and every minute. Existing sync preferences are preserved.
You can change the interval (1–1440 minutes) or select manual mode in settings.
Automatic sync waits until the vault is ready, handles the initial sync, and retries on the next interval after failures.
It catches up when you return to the app after a missed interval and when the network reconnects.
Only one sync runs at a time; routine automatic syncs do not show progress or success notifications.

Background sync runs while Obsidian is running, including an inactive desktop window.
It cannot run after Obsidian exits or while a mobile operating system suspends the app; it catches up after resuming.
Conflicting edits that need manual review are kept pending with an error notice instead of opening a view automatically.
Use **Sync with GitHub** to resolve them. Automatic non-overlapping merges and your configured conflict policy still apply.

On systems where `git` is installed and accessible, the plugin will automatically use the vault's real local git repository for sync operations.
This keeps the local branch and refs in sync with GitHub instead of syncing through a temporary repository.
In git CLI mode, the sync metadata file is regenerated from the final git state after each sync so API-based clients can keep working against the same repository.
The token is passed to git through its environment, only for fetch, push and `ls-remote` against an HTTPS remote; SSH remotes use your SSH setup.
If a git process crashes or is killed and leaves `.git/index.lock` behind, the plugin removes that lock. It also removes an `index.lock` older than 10 minutes and retries.
If `git` is not available, it falls back to the GitHub REST API, so it still works on mobile and other environments without `git`.

![Sync button](./assets/sync_button.png)

If you don't want to see the button you can hide it, just check the plugin settings.

The `Sync with GitHub` command is also available.

### Conflict resolution

When you sync multiple vaults using this plugin you might risk creating conflicts between the remote and a local vault.
This usually happens when the remote has a new update from vault A, but vault B edits the file before syncing with remote.
The plugin automatically performs a three-way merge when those edits affect different lines. If both sides edit overlapping
lines, by default we'll open a view with the remaining conflict so you can resolve it manually.

By default the split view will be used on desktop and the unified one on mobile, you can change the settings to always use the one you prefer.

![Split conflict resolution](./assets/split_diff_view.png)
![Unified conflict resolution](./assets/unified_diff_view.png)

If you don't want to resolve them you can change the settings to always prefer either the remote or local version in case of conflicts.

### Config sync

If you want to sync your vault configs with other vault you can enable that.
It will sync the whole folder, that is `.obsidian` by default, including all plugins and themes.

Note that the `.obsidian` folder will always be present, this happens because the plugin
needs to store some metadata to correctly sync.

The GitHub token is stored only on the local device, in Obsidian's keychain when available, and is not written to the synced repository.
Other plugins may still store sensitive settings in `.obsidian`, so review what you sync before using a public repo.

### Reset

If you need to reset the plugin settings and metadata you can easily do that in the settings.

That will completely wipe all the sync metadata so you'll have to repeat the first sync as if you just enabled the plugin for the first time.

## FAQs

### What's different from other sync plugins?

There are obviously other plugins that let you sync your vault with GitHub or other git hosts, like [`obsidian-git`](https://github.com/Vinzent03/obsidian-git) and [`Obsidian-GitHub-Sync`](https://github.com/kevinmkchin/Obsidian-GitHub-Sync) just to name a couple.

Most of those plugins though require the `git` executable to be present in your system, they might rely on Bash scripts too. This makes them much less portable, it's harder to use on Windows, and mobile is really unstable because most of the times they rely on [`isomorphic-git`](https://isomorphic-git.org/).

This annoyed me because I wanted to have the same experience on every platform, and I wanted especially to support mobile.

So I went a different way and chose to sync **only** with GitHub. The plugin still works without `git` by using the GitHub REST APIs, which keeps it usable on mobile and other environments where `git` is unavailable.

On desktop systems where `git` is installed and accessible, the plugin now automatically uses `git` for sync operations. This improves interoperability with normal git-based workflows while keeping the API-based fallback for portability.

Even when `git` is used, this plugin is still designed specifically for syncing with GitHub repositories, not for exposing full git workflows inside Obsidian. Features like arbitrary branching, merging, or rebasing are still outside the scope of the plugin UI.

### Can I use this with other sync plugins?

Not together with other sync plugins.

This plugin uses a custom metadata file that is updated every time it syncs. If you commit changes outside the plugin, the plugin now tries to detect that drift and rebuild its metadata on the next sync, but using multiple sync tools at the same time can still cause conflicts or unexpected results.

If you only use regular `git` commands occasionally, the plugin should detect those remote changes on the next sync or in the sync status overview.

Sync commits now also use a more descriptive message format that includes the sync date/time and the number of changed files.

## Contributing

Contributions are obviously accepted.

Bug fixes are always welcome, new feature must be discussed first. Open a [discussion](https://github.com/silvanocerza/github-gitless-sync/discussions) and let's talk in that case.

Keep PRs as small as possible, I won't review PRs with hundreds of lines if it's mostly code.

Low quality or vibe coded PRs are not welcome. Put some effort in it please.

## License

The project is licensed under the [AGPLv3](https://www.gnu.org/licenses/agpl-3.0.en.html) license.
