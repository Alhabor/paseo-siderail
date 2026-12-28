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
  code?: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}
interface PointerEventLike {
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}
declare const window: {
  open(url: string, target: string, features: string): unknown;
  getComputedStyle(element: DomElement): { backgroundColor: string };
  addEventListener(type: "click", listener: (event: DomEvent) => void, capture: boolean): void;
  removeEventListener(type: "click", listener: (event: DomEvent) => void, capture: boolean): void;
  addEventListener(type: "keydown" | "keyup", listener: (event: KeyEvent) => void, capture?: boolean): void;
  removeEventListener(type: "keydown" | "keyup", listener: (event: KeyEvent) => void, capture?: boolean): void;
  addEventListener(type: "pointerdown", listener: (event: PointerEventLike) => void, capture?: boolean): void;
  removeEventListener(type: "pointerdown", listener: (event: PointerEventLike) => void, capture?: boolean): void;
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

type BadgeModifier = "Meta" | "Control" | "Alt";

const BADGE_MODIFIER_KEY: BadgeModifier | null = !IS_WEB
  ? null
  : DESKTOP_APP
    ? IS_MAC_WEB
      ? "Meta"
      : "Control"
    : "Alt";

function isTargetModifierKey(event: KeyEvent): boolean {
  if (!BADGE_MODIFIER_KEY) return false;
  if (event.key === BADGE_MODIFIER_KEY) return true;
  const code = event.code ?? "";
  if (BADGE_MODIFIER_KEY === "Meta") return code === "MetaLeft" || code === "MetaRight" || event.key === "OS";
  if (BADGE_MODIFIER_KEY === "Control") return code === "ControlLeft" || code === "ControlRight";
  return code === "AltLeft" || code === "AltRight";
}

function isOnlyTargetModifierHeld(event: PointerEventLike): boolean {
  if (!BADGE_MODIFIER_KEY || event.shiftKey) return false;
  if (BADGE_MODIFIER_KEY === "Meta") return Boolean(event.metaKey) && !event.ctrlKey && !event.altKey;
  if (BADGE_MODIFIER_KEY === "Control") return Boolean(event.ctrlKey) && !event.metaKey && !event.altKey;
  return Boolean(event.altKey) && !event.metaKey && !event.ctrlKey;
}

let badgeModifierHeld = false;
const badgeListeners = new Set<() => void>();
let badgeAttached = false;

function setBadgeModifierHeld(next: boolean): void {
  if (badgeModifierHeld === next) return;
  badgeModifierHeld = next;
  for (const listener of badgeListeners) listener();
}

function onBadgeKeyDown(event: KeyEvent): void {
  const doc = (globalThis as { document?: DocumentLike }).document;
  if (doc?.hidden) return;
  if (event.key === "Shift" || event.shiftKey) {
    setBadgeModifierHeld(false);
    return;
  }
  if (isTargetModifierKey(event) || isOnlyTargetModifierHeld(event)) {
    const otherDown =
      BADGE_MODIFIER_KEY === "Meta"
        ? Boolean(event.ctrlKey || event.altKey)
        : BADGE_MODIFIER_KEY === "Control"
          ? Boolean(event.metaKey || event.altKey)
          : Boolean(event.metaKey || event.ctrlKey);
    setBadgeModifierHeld(!otherDown);
    return;
  }
  setBadgeModifierHeld(false);
}

function onBadgeKeyUp(event: KeyEvent): void {
  if (isTargetModifierKey(event)) {
    setBadgeModifierHeld(false);
    return;
  }
  setBadgeModifierHeld(isOnlyTargetModifierHeld(event));
}

function onBadgePointerDown(event: PointerEventLike): void {
  if (badgeModifierHeld && !isOnlyTargetModifierHeld(event)) {
    setBadgeModifierHeld(false);
  }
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
    // Capture phase ensures terminal (xterm), editors, and composers calling stopPropagation() cannot hide modifier holds.
    window.addEventListener("keydown", onBadgeKeyDown, true);
    window.addEventListener("keyup", onBadgeKeyUp, true);
    window.addEventListener("pointerdown", onBadgePointerDown, true);
    window.addEventListener("blur", onBadgeReset);
    (globalThis as { document?: DocumentLike }).document?.addEventListener("visibilitychange", onVisibilityChange);
  }
  return () => {
    badgeListeners.delete(listener);
    if (badgeListeners.size === 0 && badgeAttached) {
      badgeAttached = false;
      badgeModifierHeld = false;
      window.removeEventListener("keydown", onBadgeKeyDown, true);
      window.removeEventListener("keyup", onBadgeKeyUp, true);
      window.removeEventListener("pointerdown", onBadgePointerDown, true);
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

interface MediaQueryLike {
  readonly matches: boolean;
  addEventListener?(type: "change", listener: () => void): void;
  removeEventListener?(type: "change", listener: () => void): void;
}

const reducedMotionQuery: MediaQueryLike | null = IS_WEB
  ? ((globalThis as { matchMedia?: (query: string) => MediaQueryLike }).matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ) ?? null)
  : null;

function subscribeReducedMotion(listener: () => void): () => void {
  if (!reducedMotionQuery?.addEventListener) return () => {};
  reducedMotionQuery.addEventListener("change", listener);
  return () => reducedMotionQuery.removeEventListener?.("change", listener);
}

function readReducedMotion(): boolean {
  return Boolean(reducedMotionQuery?.matches);
}

/** True when the OS/browser asks for reduced motion. Always false on native (controlled by plugin setting). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, readReducedMotion, readReducedMotion);
}

/** Smooth hover/background color transition on web and desktop; undefined on native. */
export const WEB_ROW_TRANSITION: ViewStyle | undefined = IS_WEB
  ? ({
      transitionProperty: "background-color, opacity",
      transitionDuration: "130ms",
      transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
    } as unknown as ViewStyle)
  : undefined;

/** Soft elevated shadow for a lifted drag block on web and desktop; undefined on native. */
export const WEB_DRAG_SHADOW: ViewStyle | undefined = IS_WEB
  ? ({
      boxShadow: "0 10px 26px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.16)",
    } as unknown as ViewStyle)
  : undefined;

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
