import type { PluginTheme } from "@getpaseo/plugin";
import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";
import { Linking, Platform, type View, type ViewStyle } from "react-native";

// This plugin typechecks without the DOM library. Declare only what this module uses.
interface DomElement {
  parentElement: DomElement | null;
  closest?(selector: string): unknown;
}
interface KeyEvent {
  key: string;
  shiftKey?: boolean;
}
declare const window: {
  open(url: string, target: string, features: string): unknown;
  getComputedStyle(element: DomElement): { backgroundColor: string };
  addEventListener(type: "click", listener: (event: DomEvent) => void, capture: boolean): void;
  removeEventListener(type: "click", listener: (event: DomEvent) => void, capture: boolean): void;
  addEventListener(type: "keydown" | "keyup", listener: (event: KeyEvent) => void): void;
  removeEventListener(type: "keydown" | "keyup", listener: (event: KeyEvent) => void): void;
  addEventListener(type: "blur", listener: () => void): void;
  removeEventListener(type: "blur", listener: () => void): void;
};
interface DocumentLike {
  readonly activeElement?: DomElement | null;
  readonly hidden?: boolean;
  addEventListener(type: "focusin" | "focusout" | "visibilitychange", listener: () => void): void;
  removeEventListener(type: "focusin" | "focusout" | "visibilitychange", listener: () => void): void;
}
interface DomEvent {
  stopPropagation(): void;
  preventDefault(): void;
}

const IS_WEB = Platform.OS === "web";

/** Paseo Electron desktop app runs on the web runtime with `window.paseoDesktop`. */
const DESKTOP_APP: boolean =
  IS_WEB &&
  typeof (globalThis as { paseoDesktop?: unknown }).paseoDesktop === "object" &&
  (globalThis as { paseoDesktop?: unknown }).paseoDesktop !== null;

const IS_MAC_WEB: boolean =
  IS_WEB &&
  /Mac OS|Macintosh/.test((globalThis as { navigator?: { userAgent?: string } }).navigator?.userAgent ?? "");

/**
 * Matches Paseo's own binding convention across platforms:
 * - Native apps (iOS/iPadOS, Android, native desktop) and Electron desktop use `Mod` (Cmd on Apple, Ctrl elsewhere).
 * - Web browsers reserve Cmd/Ctrl+1..9 for browser tabs, so Paseo uses `Alt` on web browsers.
 */
export const USES_DESKTOP_BINDINGS: boolean = !IS_WEB || DESKTOP_APP;

/**
 * On Windows and Linux desktop, Ctrl combinations (such as Ctrl+[ = ESC) belong to a focused terminal.
 * On macOS desktop (Cmd), Web (Alt), and native mobile, shortcuts do not steal terminal Ctrl sequences.
 */
const TERMINAL_KEEPS_KEYS: boolean = DESKTOP_APP && !IS_MAC_WEB;

const focusDocument: DocumentLike | undefined = TERMINAL_KEEPS_KEYS
  ? (globalThis as { document?: DocumentLike }).document
  : undefined;

function subscribeTerminalFocus(listener: () => void): () => void {
  if (!focusDocument) return () => {};
  focusDocument.addEventListener("focusin", listener);
  focusDocument.addEventListener("focusout", listener);
  return () => {
    focusDocument.removeEventListener("focusin", listener);
    focusDocument.removeEventListener("focusout", listener);
  };
}

function readTerminalFocus(): boolean {
  return Boolean(focusDocument?.activeElement?.closest?.("[data-testid='terminal-surface'], .xterm"));
}

/** True when a terminal holds focus on Windows/Linux desktop and should keep Ctrl shortcuts. */
export function useTerminalFocus(): boolean {
  return useSyncExternalStore(subscribeTerminalFocus, readTerminalFocus, readTerminalFocus);
}

const BADGE_MODIFIER_KEY: string | null = !IS_WEB
  ? null
  : DESKTOP_APP
    ? IS_MAC_WEB
      ? "Meta"
      : "Control"
    : "Alt";

let badgeModifierHeld = false;
const badgeListeners = new Set<() => void>();
let badgeAttached = false;

function setBadgeModifierHeld(next: boolean): void {
  if (badgeModifierHeld === next) return;
  badgeModifierHeld = next;
  for (const listener of badgeListeners) listener();
}

function onBadgeKeyDown(event: KeyEvent): void {
  if (event.key === BADGE_MODIFIER_KEY && !event.shiftKey) {
    setBadgeModifierHeld(true);
  } else if (event.key === "Shift") {
    setBadgeModifierHeld(false);
  }
}

function onBadgeKeyUp(event: KeyEvent): void {
  if (event.key === BADGE_MODIFIER_KEY) setBadgeModifierHeld(false);
}

function onBadgeReset(): void {
  setBadgeModifierHeld(false);
}

function onVisibilityChange(): void {
  const doc = (globalThis as { document?: DocumentLike }).document;
  if (doc?.hidden) setBadgeModifierHeld(false);
}

function subscribeBadgeModifier(listener: () => void): () => void {
  if (!BADGE_MODIFIER_KEY) return () => {};
  badgeListeners.add(listener);
  if (!badgeAttached) {
    badgeAttached = true;
    window.addEventListener("keydown", onBadgeKeyDown);
    window.addEventListener("keyup", onBadgeKeyUp);
    window.addEventListener("blur", onBadgeReset);
    (globalThis as { document?: DocumentLike }).document?.addEventListener("visibilitychange", onVisibilityChange);
  }
  return () => {
    badgeListeners.delete(listener);
    if (badgeListeners.size === 0 && badgeAttached) {
      badgeAttached = false;
      badgeModifierHeld = false;
      window.removeEventListener("keydown", onBadgeKeyDown);
      window.removeEventListener("keyup", onBadgeKeyUp);
      window.removeEventListener("blur", onBadgeReset);
      (globalThis as { document?: DocumentLike }).document?.removeEventListener("visibilitychange", onVisibilityChange);
    }
  };
}

function readBadgeModifier(): boolean {
  return BADGE_MODIFIER_KEY ? badgeModifierHeld : false;
}

/** Web/desktop: true while the workspace-jump modifier key (Cmd/Ctrl/Alt) is held without Shift. */
export function useBadgeModifierDown(): boolean {
  return useSyncExternalStore(subscribeBadgeModifier, readBadgeModifier, readBadgeModifier);
}

/** Web: run `onEscape` while `active`, so a popover or tooltip can be dismissed from the keyboard. */
export function useEscapeKey(active: boolean, onEscape: () => void): void {
  useEffect(() => {
    if (!IS_WEB || !active) return;
    const onKey = (event: KeyEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onEscape]);
}

export async function openExternal(url: string): Promise<void> {
  if (IS_WEB) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  await Linking.openURL(url);
}

/**
 * Web: the browser still fires `click` on the heading after a mouse drag ends, which react-native-web turns into
 * a press (toggling the dropped group or project, or opening the dropped workspace). Swallow that one click.
 */
export function swallowNextClick(): void {
  if (!IS_WEB) return;
  const swallow = (event: DomEvent) => {
    event.stopPropagation();
    event.preventDefault();
    remove();
  };
  const remove = () => {
    window.removeEventListener("click", swallow, true);
    clearTimeout(timer);
  };
  window.addEventListener("click", swallow, true);
  // No click follows when the pointer is released outside the window.
  const timer = setTimeout(remove, 100);
}

const isTransparent = (color: string) => color === "" || color === "transparent" || /^rgba\(.*,\s*0\)$/.test(color);

/**
 * Web: the first opaque background behind `ref` (the host's sidebar surface, which the plugin theme does not
 * expose), so stuck headings cover the rows scrolling under them. Native and unmeasured: `surface0`.
 */
export function useSurfaceBehind(ref: RefObject<View | null>, theme: PluginTheme): string {
  const [color, setColor] = useState(theme.colors.surface0);
  useEffect(() => {
    if (!IS_WEB) return;
    let element = ref.current as unknown as DomElement | null;
    while (element) {
      const background = window.getComputedStyle(element).backgroundColor;
      if (!isTransparent(background)) {
        setColor(background);
        return;
      }
      element = element.parentElement;
    }
    setColor(theme.colors.surface0);
  }, [ref, theme]);
  return color;
}

/**
 * Sticky heading style: pinned at `top` of the scroll view while its block scrolls (CSS sticky).
 * Web and desktop only; React Native's ScrollView cannot pin nested headings, so native stays unpinned.
 */
export function stickyStyle(top: number, background: string, zIndex: number): ViewStyle | undefined {
  if (!IS_WEB) return undefined;
  return { position: "sticky", top, zIndex, backgroundColor: background } as unknown as ViewStyle;
}
