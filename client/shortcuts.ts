import type { PluginClientContext, WorkspaceRef } from "@getpaseo/plugin/client";
import { useActionHandler, useActionScope } from "@getpaseo/plugin/client";
import { useMemo, useRef } from "react";
import type { ShortcutBadgeMode } from "../shared/display-settings";
import { messages } from "./i18n";
import { USES_DESKTOP_BINDINGS, useBadgeModifierDown, useTerminalFocus } from "./web";

const SIDEBAR_VIEW_ID = "siderail";
const SIDEBAR_SCOPE = "sidebar";
const JUMP_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const PREVIOUS_ACTION = "workspace.previous";
const NEXT_ACTION = "workspace.next";
const TOGGLE_ACTION = "view.toggle";

type JumpSlot = (typeof JUMP_SLOTS)[number];

function jumpActionId(slot: JumpSlot): string {
  return `workspace.jump.${slot}`;
}

/**
 * Registers SideRail workspace jump shortcuts (`Mod+1..9`, `Mod+[`, `Mod+]` on desktop and native
 * hardware keyboards; `Alt+1..9`, `Alt+[`, `Alt+]` in web browsers to avoid browser tab keys), plus
 * a Command Center action to toggle between SideRail and Paseo's default sidebar.
 *
 * Each workspace jump binding is scoped to `sidebar`, so it outranks Paseo's unscoped default-sidebar
 * shortcuts only while SideRail is the active view and yields automatically when another view,
 * overlay, Command Center, or Windows/Linux terminal has focus.
 */
export function registerSidebarShortcuts(client: PluginClientContext): () => void {
  if (typeof client.addAction !== "function" || typeof client.addKeybinding !== "function") {
    return () => {};
  }
  const modifier = USES_DESKTOP_BINDINGS ? "Mod" : "Alt";
  const cleanups: Array<() => void | Promise<void>> = [];

  for (const slot of JUMP_SLOTS) {
    const id = jumpActionId(slot);
    cleanups.push(
      client.addAction({
        id,
        title: messages.message("shortcuts.jumpSlot", { index: slot }),
        icon: "PanelLeft",
        context: "global",
      }),
    );
    cleanups.push(
      client.addKeybinding({
        action: id,
        combo: `${modifier}+${slot}`,
        when: { scope: SIDEBAR_SCOPE },
      }),
    );
  }

  cleanups.push(
    client.addAction({
      id: PREVIOUS_ACTION,
      title: messages.message("shortcuts.previous"),
      icon: "ArrowUp",
      context: "global",
    }),
  );
  cleanups.push(
    client.addKeybinding({
      action: PREVIOUS_ACTION,
      combo: `${modifier}+[`,
      when: { scope: SIDEBAR_SCOPE },
    }),
  );

  cleanups.push(
    client.addAction({
      id: NEXT_ACTION,
      title: messages.message("shortcuts.next"),
      icon: "ArrowDown",
      context: "global",
    }),
  );
  cleanups.push(
    client.addKeybinding({
      action: NEXT_ACTION,
      combo: `${modifier}+]`,
      when: { scope: SIDEBAR_SCOPE },
    }),
  );

  // Command Center & rebindable toggle action (no default combo so it never collides with core shortcuts).
  const sidebarView = (client as Partial<Pick<PluginClientContext, "sidebarView">>).sidebarView;
  if (sidebarView && typeof sidebarView.toggle === "function") {
    cleanups.push(
      client.addAction({
        id: TOGGLE_ACTION,
        title: messages.message("shortcuts.toggleView"),
        icon: "PanelLeft",
        context: "global",
        run: () => sidebarView.toggle(SIDEBAR_VIEW_ID),
      }),
    );
    if (typeof client.addCommandCenterItem === "function") {
      cleanups.push(
        client.addCommandCenterItem({
          id: "toggle-siderail",
          action: TOGGLE_ACTION,
          keywords: ["siderail", "sidebar", "default", "toggle", "view"],
        }),
      );
    }
  }

  return () => {
    for (const cleanup of cleanups.reverse()) {
      void cleanup();
    }
  };
}

const EMPTY_BADGES: ReadonlyMap<string, number> = new Map();

/**
 * Binds SideRail's visible workspace list to the registered jump shortcuts and returns
 * a 1..9 badge map according to `badgeMode` (`hold`, `always`, or `off`).
 */
export function useSidebarShortcuts({
  visibleWorkspaces,
  activeKey,
  openWorkspace,
  suspended,
  badgeMode,
  compactNative,
}: {
  visibleWorkspaces: readonly WorkspaceRef[];
  activeKey: string | null;
  openWorkspace(reference: WorkspaceRef): void;
  suspended: boolean;
  badgeMode: ShortcutBadgeMode;
  compactNative: boolean;
}): ReadonlyMap<string, number> {
  const terminalFocused = useTerminalFocus();
  const scope = useActionScope(SIDEBAR_SCOPE, { active: !terminalFocused && !suspended });
  const liveRef = useRef({ visibleWorkspaces, activeKey, openWorkspace });
  liveRef.current = { visibleWorkspaces, activeKey, openWorkspace };

  const jumpToSlot = (slot: JumpSlot) => {
    const { visibleWorkspaces: list, openWorkspace: open } = liveRef.current;
    const target = list[slot - 1];
    if (target) open(target);
  };

  const step = (delta: 1 | -1) => {
    const { visibleWorkspaces: list, activeKey: currentKey, openWorkspace: open } = liveRef.current;
    if (list.length === 0) return;
    const currentIndex = currentKey ? list.findIndex((item) => item.key === currentKey) : -1;
    const nextIndex =
      currentIndex === -1
        ? delta > 0
          ? 0
          : list.length - 1
        : (currentIndex + delta + list.length) % list.length;
    const target = list[nextIndex];
    if (target) open(target);
  };

  // Fixed 9 handlers in deterministic order (React Rules of Hooks).
  useActionHandler("workspace.jump.1", () => jumpToSlot(1), { scope });
  useActionHandler("workspace.jump.2", () => jumpToSlot(2), { scope });
  useActionHandler("workspace.jump.3", () => jumpToSlot(3), { scope });
  useActionHandler("workspace.jump.4", () => jumpToSlot(4), { scope });
  useActionHandler("workspace.jump.5", () => jumpToSlot(5), { scope });
  useActionHandler("workspace.jump.6", () => jumpToSlot(6), { scope });
  useActionHandler("workspace.jump.7", () => jumpToSlot(7), { scope });
  useActionHandler("workspace.jump.8", () => jumpToSlot(8), { scope });
  useActionHandler("workspace.jump.9", () => jumpToSlot(9), { scope });
  useActionHandler(PREVIOUS_ACTION, () => step(-1), { scope });
  useActionHandler(NEXT_ACTION, () => step(1), { scope });

  const badgeModifierDown = useBadgeModifierDown();
  const showBadges =
    badgeMode === "always"
      ? !compactNative && !terminalFocused && !suspended
      : badgeMode === "hold"
        ? badgeModifierDown && !terminalFocused && !suspended
        : false;

  return useMemo(() => {
    if (!showBadges) return EMPTY_BADGES;
    const map = new Map<string, number>();
    const limit = Math.min(visibleWorkspaces.length, JUMP_SLOTS.length);
    for (let i = 0; i < limit; i++) {
      const ref = visibleWorkspaces[i];
      if (ref) map.set(ref.key, i + 1);
    }
    return map;
  }, [showBadges, visibleWorkspaces]);
}
