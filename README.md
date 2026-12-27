# SideRail

Grouped project sidebar for [Paseo](https://paseo.sh) with subgroups, workspace status, pull request and check details, and cross-platform keyboard workspace jumps with hold-modifier badges.

![SideRail for Paseo showing grouped projects, subgroups, PR and check details, and hold-modifier 1–9 workspace jump badges](assets/01-hero.png)

Derived from [`finly/paseo-sidebar-plus`](https://github.com/finly/paseo-sidebar-plus) under the MIT license.

![SideRail display preferences and rebindable keyboard shortcuts](assets/02-preferences-shortcuts.png)

## Highlights

- **Cross-platform workspace jump shortcuts** following SideRail's visible order (respecting pinned items, groups, subgroups, collapsed sections, section caps, search, and filters):
  - **macOS desktop & iPadOS/iOS hardware keyboard:** `Cmd+1`–`Cmd+9`, `Cmd+[`, `Cmd+]` (works inside focused terminals on macOS desktop)
  - **Windows/Linux desktop & Android hardware keyboard:** `Ctrl+1`–`Ctrl+9`, `Ctrl+[`, `Ctrl+]` (automatically yields when a terminal has focus on Windows/Linux)
  - **Web browsers:** `Alt+1`–`Alt+9`, `Alt+[`, `Alt+]`
  - **Hold-modifier row badges:** Hold `Cmd` / `Ctrl` / `Alt` (without `Shift`) on desktop or web to show `1`–`9` badges on the first nine visible rows
- **Groups and one-level subgroups** with colors, Lucide icons, or emoji, synced across devices via Paseo host settings
- **Flexible density and caps:** Configurable text size, row height, indentation, row fields, per-section row limits, and inactivity age limits
- **Search, filters, and bulk archive:** Instant filtering by host, project, or label, plus safe bulk archiving
- **Localized UI:** English, Simplified Chinese, Japanese, Korean, Spanish, French, Portuguese (Brazil), Russian, and Arabic

## Install

Requires Paseo `>=0.16.0` on the daemon and Paseo app `>0.19.2`.

```bash
# From GitHub
paseo plugin add git:Alhabor/paseo-siderail

# Or once published to the Paseo plugin registry
paseo plugin add Alhabor/siderail
```

Then choose **SideRail** under **Settings → Sidebar → Sidebar view**.

## Development

```bash
npm install
npm run typecheck
paseo plugin install "$PWD" --id siderail
paseo plugin reload siderail
```

## Attribution & License

MIT License. Based on [`finly/paseo-sidebar-plus`](https://github.com/finly/paseo-sidebar-plus) (`Copyright (c) 2026 finly`), with keyboard shortcut navigation, modifier badges, and rebranding by Alhabor.
