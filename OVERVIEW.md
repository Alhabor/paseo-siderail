SideRail is a Paseo sidebar view for organizing projects into groups and subgroups, viewing workspace status and Git metadata, and jumping across visible workspaces with cross-platform keyboard shortcuts. It is derived from finly's Sidebar+ plugin under the MIT license and adds scoped keyboard navigation, configurable keycap badges, an active left accent rail, and a Command Center view toggle.

## Keyboard navigation

While SideRail is the active sidebar view, workspace jump shortcuts follow SideRail's own visible order across pinned rows, groups, subgroups, status or label sections, collapsed sections, row caps, search queries, and filters:

- **macOS desktop and iPadOS/iOS hardware keyboards:** `Cmd+1` through `Cmd+9` open the first nine visible workspaces; `Cmd+[` and `Cmd+]` step to the previous and next visible workspace. On macOS desktop, these shortcuts also work while a terminal pane has focus.
- **Windows, Linux desktop, and Android hardware keyboards:** `Ctrl+1` through `Ctrl+9`, `Ctrl+[`, and `Ctrl+]`. On Windows and Linux desktop, the shortcuts automatically yield while a terminal pane has focus so terminal control sequences keep working.
- **Web browsers:** `Alt+1` through `Alt+9`, `Alt+[`, and `Alt+]`, avoiding browser tab shortcuts.
- **Shortcut badges:** Choose **Hold**, **Always**, or **Off** under **Display preferences > Shortcut badges**. **Hold** reveals `1`–`9` keycap badges while holding `Cmd`, `Ctrl`, or `Alt` (without `Shift`) on desktop and web; **Always** keeps subtle `1`–`9` badges visible beside activity times (automatically hidden on compact native phones); **Off** hides badges while keeping all shortcuts active.
- **Rebindable and scoped:** All jump actions and **Toggle SideRail sidebar** appear under **Settings > Shortcuts > SideRail** (and **Toggle SideRail sidebar** also appears in the Command Center). Switching back to the default sidebar, opening the Command Center, or opening a SideRail modal automatically deactivates the workspace jump shortcuts.

## Setup

- Requires Paseo 0.16.0 or later on the daemon and Paseo app newer than 0.19.2 on desktop (macOS, Windows, Linux), web, iOS, or Android.
- No extra accounts, tokens, or external tools are required.
- After installation, choose **SideRail** in **Settings > Sidebar > Sidebar view**. Select the default view there or run **Toggle SideRail sidebar** from the Command Center to switch back.
- Open the sliders button at the top of SideRail for **Display preferences** to configure shortcut badge mode, row fields, text size, row height, indentation, sorting, and section caps.
- Available in English, Simplified Chinese, Japanese, Korean, Spanish, French, Portuguese (Brazil), Russian, and Arabic.

## Organize and display

- **Groups and subgroups:** Group projects up to one subgroup level deep with custom colors, Lucide icons, or emoji.
- **Active left rail and motion:** A subtle 3px accent rail marks the active workspace row in both Dark and Light Paseo themes. Collapsing or expanding groups, subgroups, projects, pinned rows, status/label sections, and subagent lists animates smoothly with rotating chevrons, alongside lifted drag elevation, a gliding reorder insertion rail, keycap pop-in, and hover polish. Toggle **Display preferences > Animations** off at any time; OS `prefers-reduced-motion` is respected automatically.
- **Drag to arrange:** Reorder groups, subgroups, projects, pinned rows, and workspaces in Manual order (long-press on touch screens).
- **Collapse and caps:** Collapsed groups and projects show counts and urgent status dots. Optional per-section row and age caps fold older workspaces behind a Show more row while keeping active workspaces and search matches visible.
- **Grouping and sorting:** Group by project, status, or label; sort by name, last activity, creation date, or manual order.
- **Workspace rows:** Show running agent counts (click to expand and jump to subagents), last activity, branch, project, pull request, checks, diff stats, running services, and labels. Empty secondary lines collapse automatically.
- **Search, filters, and bulk archive:** Search across titles, branches, projects, labels, and hosts; filter by host, project, or label; jump to the open or latest workspace; bulk-archive done, merged, or idle workspaces with active and pinned rows left unselected by default.

## Data access and limits

- SideRail reads workspace, project, agent, host, pull request, check, and service metadata from your connected Paseo hosts.
- When Paseo project icons are enabled, the server component reads the project icon image stored in Paseo's project settings or project directory on the host.
- SideRail modifies a workspace (rename, pin, labels, archive) only when you explicitly trigger that action.
- Groups, project order, colors, icons, display preferences (including shortcut badge mode), and manual workspace and pinned orders are saved in host-scoped plugin settings on the Paseo daemon and shared across connected devices. Device filters and collapse states are stored per device.
- SideRail makes no requests to external services; clicking a pull request link opens it in your browser.
- In **Hold** badge mode on desktop, holding the modifier key while keyboard focus is inside a built-in Electron browser webpage does not light up the `1`–`9` row badges because modifier-only keydowns stay inside that webpage process; pressing `Cmd+1`–`9` directly still jumps, or switch **Shortcut badges** to **Always** to keep numbers visible at all times.
