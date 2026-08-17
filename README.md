# dsh-usage-stats

> 🌐 中文版：[README.zh.md](README.zh.md)

A **usage stats dashboard + archived-session management** plugin for the DeepSeek Harness web GUI. The sidebar「使用统计」entry opens a full-page dashboard: six stat cards (total tokens, sessions, messages, active days, current streak, top model), a GitHub-style activity heatmap, a per-model daily stacked token bar chart, and a model-usage donut. Below the workspace list a「归档会话」section lists archived (hidden) sessions with title / relative time / token usage and a one-click restore.

![Dashboard overview: stat cards and the activity heatmap](assets/screenshots/screenshot-1.png)

![Charts: daily token usage and the model-share donut](assets/screenshots/screenshot-2.png)

## Features

- 📊 **Six stat cards**: total tokens / sessions / messages / active days / current streak / top model (with share)
- 🔥 **Activity heatmap**: GitHub-style, colored by daily message count; hover for the per-day message/token breakdown
- 📈 **Daily token usage**: per-model stacked bar chart; hover a day for the model-level breakdown
- 🍩 **Model donut**: token share ranking with the total in the center and a scrollable legend
- ⏱️ **Range switch**: last 7 / 30 days, plus a manual refresh button
- 🗄️ **Archived sessions**: list hidden sessions (title / relative time / token usage), restore them, or click a row to open the session
- 🔒 **Loopback only**: the `/usage-stats/*` data routes accept loopback requests only — session data is never exposed to the LAN
- 📦 **Zero frontend deps**: all charts are hand-rolled SVG; the client bundle is self-contained

## Install

```sh
dsh plugin --profile web add https://github.com/lbl61/dsh-usage-stats/archive/refs/tags/v1.0.1.tar.gz
```

Manual (bundle) install:
1. Extract `dsh-usage-stats` into `~/.dsh/profiles/web/node_modules/dsh-usage-stats/`
2. Add `"dsh-usage-stats"` to the `dsh.profile.bundles` array in `~/.dsh/profiles/web/package.json`
3. Restart `dsh web` (DSH Desktop: quit fully and reopen, or run `window.dshDesktop.restartService()` in DevTools)

## Usage

1. Click the「使用统计」entry at the bottom of the sidebar to open the dashboard
2. Switch「最近 7 天 / 最近 30 天」at the top, or click「刷新」to rescan the session logs
3. Sidebar「归档会话」: click the header to expand →「恢复」returns a session to the chat list, or click a row to open it

## How it works

- **Host half**: scans the dsh session-log store (`~/.dsh/sessions`, concatenated-zstd-frame JSONL session artifacts — frames are decoded individually and a corrupt frame never kills the log), caches per-file aggregates by (mtime, size) so repeat queries only re-decode changed logs, and serves everything through the read-only `/usage-stats/*` routes; restore goes through the workspace registry's own serialized mutation path (exactly the official archive implementation), so the shell's session list picks the session back up automatically
- **Client half**: the sidebar entry, the archived section and the dashboard are injected at the DOM level (no slot dependency; they self-heal across React re-renders); the dashboard mounts as its own React root in the center column, coordinated with the task-board/SSH sibling panels (single occupant at a time)

## Uninstall

1. Remove `dsh-usage-stats` from the `dsh.profile.bundles` array in `~/.dsh/profiles/web/package.json`
2. Delete `~/.dsh/profiles/web/node_modules/dsh-usage-stats/`
3. Restart `dsh web`

## License

MIT