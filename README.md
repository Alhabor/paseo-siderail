<p align="right">
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="assets/icon.png" width="84" height="84" alt="SideRail icon" />
</p>

<h1 align="center">SideRail</h1>

<p align="center">
  <strong>Group projects. Jump with keys.</strong><br />
  Grouped project sidebar for <a href="https://paseo.sh">Paseo</a> with subgroups, live workspace &amp; PR status, an active left accent rail, and cross-platform keyboard jumps with keycap badges.
</p>

<p align="center">
  <img src="assets/00-thumbnail.png" alt="SideRail cover showing grouped projects, active accent rail, and 1–9 keyboard jump badges" />
</p>

---

## Why SideRail

SideRail is derived from [`finly/paseo-sidebar-plus`](https://github.com/finly/paseo-sidebar-plus) under the MIT license and extends it for keyboard-first, multi-device Paseo workflows:

- **Visible-order keyboard navigation** — `⌘1`–`⌘9` and `⌘[` / `⌘]` follow SideRail's exact visible order (Pinned rows, groups, one-level subgroups, status or label sections, collapsed states, section caps, search, and filters) instead of falling back to Paseo's hidden default list.
- **Configurable `1`–`9` keycap badges (`Hold` / `Always` / `Off`)** — Peek at row numbers while holding `⌘`/`Ctrl`/`Alt`, keep subtle tabular keycaps always visible beside activity times, or hide them completely.
- **Works across every device and terminal** — Native hardware-keyboard support on macOS, Windows, Linux, Web, iPadOS/iOS, and Android, with smart terminal focus handling so macOS terminals keep `⌘` jumps while Windows/Linux terminals keep `Ctrl` control sequences.
- **Signature active left rail & smooth motion** — A crisp 3px accent rail highlights the active workspace in both Dark and Light themes, paired with interruptible accordion expand/collapse animations, rotating chevrons, lifted drag shadows, a gliding drop-insertion rail, keycap pop-ins, and an **Animations** toggle (also respecting OS `prefers-reduced-motion`).
- **Groups, subgroups & host-synced preferences** — Organize projects with colors, Lucide icons, or emoji, cap older rows behind *Show more*, bulk-archive finished work, and sync your layout across desktop and mobile through your Paseo host.

---

## Gallery

### Dark theme with grouped projects & hold-modifier badges
![SideRail dark theme hero with nested groups, PR and check details, active rail, and 1–9 keycap badges](assets/01-hero.png)

### Display preferences & rebindable shortcuts
![SideRail display preferences including Hold/Always/Off shortcut badges alongside Settings > Shortcuts > SideRail](assets/02-preferences-shortcuts.png)

### Light theme & Group by Status
![SideRail light theme grouped by status buckets with Always shortcut badges](assets/03-light-mode.png)

---

## Keyboard Shortcuts

All actions appear under **Settings → Shortcuts → SideRail** and can be rebound at any time.

| Platform | Jump to visible workspace 1–9 | Previous / Next workspace | Terminal behavior |
| --- | --- | --- | --- |
| **macOS Desktop** | `⌘1` – `⌘9` | `⌘[` / `⌘]` | Works inside focused terminals |
| **Windows / Linux Desktop** | `Ctrl+1` – `Ctrl+9` | `Ctrl+[` / `Ctrl+]` | Yields automatically while a terminal has focus |
| **Web Browser** | `Alt+1` – `Alt+9` | `Alt+[` / `Alt+]` | Avoids browser tab shortcuts |
| **iPadOS / iOS (hardware keyboard)** | `⌘1` – `⌘9` | `⌘[` / `⌘]` | Native React Native actions (zero DOM dependency) |
| **Android (hardware keyboard)** | `Ctrl+1` – `Ctrl+9` | `Ctrl+[` / `Ctrl+]` | Native React Native actions (zero DOM dependency) |

You can also run **Toggle SideRail sidebar** from the Command Center (`⌘K` / `Ctrl+K`) or bind a custom shortcut to switch between SideRail and Paseo's default view.

---

## Installation

Requires Paseo `>=0.16.0` on the daemon and Paseo app `>0.19.2`.

```bash
# Install directly from GitHub
paseo plugin add git:Alhabor/paseo-siderail

# Or from the Paseo plugin registry (once published)
paseo plugin add Alhabor/siderail
```

After installation, open **Settings → Sidebar → Sidebar view** and choose **SideRail**.

---

## Local Development

```bash
git clone https://github.com/Alhabor/paseo-siderail.git
cd paseo-siderail
npm install
npm run typecheck
paseo plugin install "$PWD" --id siderail
paseo plugin reload siderail
```

---

## Attribution & License

[MIT License](LICENSE).

Based on [`finly/paseo-sidebar-plus`](https://github.com/finly/paseo-sidebar-plus) (`Copyright (c) 2026 finly`), extended and maintained as **SideRail** by [Alhabor](https://github.com/Alhabor).
