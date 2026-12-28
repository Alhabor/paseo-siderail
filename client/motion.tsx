import type { PluginTheme } from "@getpaseo/plugin";
import { Icon } from "@getpaseo/plugin/client/ui";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useReducedMotion } from "./web";

const USE_NATIVE_DRIVER = Platform.OS !== "web";
const EASE_OUT = Easing.out(Easing.cubic);

const MotionContext = createContext(true);

/** Provides effective motion state (plugin Animations toggle && !OS prefers-reduced-motion). */
export function MotionProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  return <MotionContext.Provider value={enabled && !reduced}>{children}</MotionContext.Provider>;
}

export function useMotionEnabled(): boolean {
  return useContext(MotionContext);
}

/** Smoothly rotating chevron (0deg collapsed -> 90deg expanded). */
export function AnimatedChevron({
  collapsed,
  color,
  size,
}: {
  collapsed: boolean;
  color: string;
  size: number;
}) {
  const motion = useMotionEnabled();
  const progress = useRef(new Animated.Value(collapsed ? 0 : 1)).current;
  const mounted = useRef(false);

  useEffect(() => {
    const target = collapsed ? 0 : 1;
    if (!mounted.current) {
      mounted.current = true;
      progress.setValue(target);
      return;
    }
    if (!motion) {
      progress.stopAnimation();
      progress.setValue(target);
      return;
    }
    const anim = Animated.timing(progress, {
      toValue: target,
      duration: 170,
      easing: EASE_OUT,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [collapsed, motion, progress]);

  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "90deg"],
  });

  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Icon name="ChevronRight" color={color} size={size} />
    </Animated.View>
  );
}

type CollapsePhase = "closed" | "opening" | "open" | "closing";

/**
 * Smooth, interruptible accordion container for collapsible groups, subgroups, projects, pinned rows,
 * status/label sections, and expandable subagent lists.
 *
 * - Steady open state renders in normal layout flow (no clipping or fixed height), preserving sticky
 *   headers, dynamic child resizing, and drag-and-drop layout measurements.
 * - Steady closed state unmounts children (`null`) for zero idle cost.
 */
export function CollapsibleBody({
  collapsed,
  style,
  onLayout,
  children,
}: {
  collapsed: boolean;
  style?: ViewStyle;
  onLayout?(event: LayoutChangeEvent): void;
  children: ReactNode;
}) {
  const motion = useMotionEnabled();
  const [phase, setPhase] = useState<CollapsePhase>(() => (collapsed ? "closed" : "open"));
  const heightAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(collapsed ? 0 : 1)).current;
  const shiftAnim = useRef(new Animated.Value(collapsed ? -4 : 0)).current;
  const lastHeightRef = useRef(0);
  const currentHeightRef = useRef(0);
  const runningRef = useRef<Animated.CompositeAnimation | null>(null);
  const openStartedRef = useRef(false);
  const phaseRef = useRef<CollapsePhase>(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const id = heightAnim.addListener(({ value }) => {
      currentHeightRef.current = value;
    });
    return () => heightAnim.removeListener(id);
  }, [heightAnim]);

  const stopRunning = useCallback(() => {
    runningRef.current?.stop();
    runningRef.current = null;
  }, []);

  useEffect(() => {
    if (!motion) {
      stopRunning();
      openStartedRef.current = false;
      setPhase(collapsed ? "closed" : "open");
      opacityAnim.setValue(collapsed ? 0 : 1);
      shiftAnim.setValue(collapsed ? -4 : 0);
      return;
    }

    if (collapsed) {
      if (phaseRef.current === "closed" || phaseRef.current === "closing") return;
      stopRunning();
      openStartedRef.current = false;
      const startHeight =
        phaseRef.current === "opening"
          ? Math.max(currentHeightRef.current, 0)
          : lastHeightRef.current;
      if (startHeight <= 1) {
        setPhase("closed");
        return;
      }
      heightAnim.setValue(startHeight);
      if (phaseRef.current === "open") {
        opacityAnim.setValue(1);
        shiftAnim.setValue(0);
      }
      setPhase("closing");
      const anim = Animated.parallel([
        Animated.timing(heightAnim, {
          toValue: 0,
          duration: 170,
          easing: EASE_OUT,
          useNativeDriver: false,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 135,
          easing: EASE_OUT,
          useNativeDriver: false,
        }),
        Animated.timing(shiftAnim, {
          toValue: -4,
          duration: 170,
          easing: EASE_OUT,
          useNativeDriver: false,
        }),
      ]);
      runningRef.current = anim;
      anim.start(({ finished }) => {
        if (runningRef.current === anim) runningRef.current = null;
        if (finished) setPhase("closed");
      });
      return;
    }

    // Expanding: collapsed === false
    if (phaseRef.current === "open" || phaseRef.current === "opening") return;
    stopRunning();
    openStartedRef.current = false;
    const fromHeight = phaseRef.current === "closing" ? Math.max(currentHeightRef.current, 0) : 0;
    heightAnim.setValue(fromHeight);
    if (phaseRef.current === "closed") {
      opacityAnim.setValue(0);
      shiftAnim.setValue(-4);
    }
    setPhase("opening");
  }, [collapsed, motion, heightAnim, opacityAnim, shiftAnim, stopRunning]);

  // Safety fallback when expanding empty content whose onLayout reports 0px.
  useEffect(() => {
    if (phase !== "opening") return;
    const timer = setTimeout(() => {
      if (!openStartedRef.current && phaseRef.current === "opening") {
        setPhase("open");
      }
    }, 90);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => stopRunning, [stopRunning]);

  const handleOpenLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const h = event.nativeEvent.layout.height;
      if (h > 0) lastHeightRef.current = h;
      onLayout?.(event);
    },
    [onLayout],
  );

  const handleMeasureOpening = useCallback(
    (event: LayoutChangeEvent) => {
      const h = event.nativeEvent.layout.height;
      if (h <= 0) return;
      lastHeightRef.current = h;
      if (openStartedRef.current || phaseRef.current !== "opening") return;
      openStartedRef.current = true;
      stopRunning();
      const anim = Animated.parallel([
        Animated.timing(heightAnim, {
          toValue: h,
          duration: 190,
          easing: EASE_OUT,
          useNativeDriver: false,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 165,
          easing: EASE_OUT,
          useNativeDriver: false,
        }),
        Animated.timing(shiftAnim, {
          toValue: 0,
          duration: 190,
          easing: EASE_OUT,
          useNativeDriver: false,
        }),
      ]);
      runningRef.current = anim;
      anim.start(({ finished }) => {
        if (runningRef.current === anim) runningRef.current = null;
        if (finished) setPhase("open");
      });
    },
    [heightAnim, opacityAnim, shiftAnim, stopRunning],
  );

  if (phase === "closed") return null;

  if (phase === "open") {
    return (
      <View onLayout={handleOpenLayout} style={style}>
        {children}
      </View>
    );
  }

  return (
    <Animated.View style={{ height: heightAnim, overflow: "hidden", opacity: opacityAnim }}>
      <Animated.View
        onLayout={phase === "opening" ? handleMeasureOpening : undefined}
        style={[
          style,
          {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            transform: [{ translateY: shiftAnim }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
}

/** SideRail's 3px active workspace accent rail with smooth scale-in reveal. */
export function ActiveRail({ active, color }: { active: boolean; color: string }) {
  const motion = useMotionEnabled();
  const progress = useRef(new Animated.Value(active ? 1 : 0)).current;
  const mounted = useRef(false);

  useEffect(() => {
    const target = active ? 1 : 0;
    if (!mounted.current) {
      mounted.current = true;
      progress.setValue(target);
      return;
    }
    if (!motion) {
      progress.stopAnimation();
      progress.setValue(target);
      return;
    }
    const anim = Animated.timing(progress, {
      toValue: target,
      duration: active ? 165 : 110,
      easing: EASE_OUT,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [active, motion, progress]);

  const scaleY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 0,
        top: 4,
        bottom: 4,
        width: 3,
        borderTopRightRadius: 3,
        borderBottomRightRadius: 3,
        backgroundColor: color,
        opacity: progress,
        transform: [{ scaleY }],
      }}
    />
  );
}

/** Tactile 1–9 shortcut keycap with subtle pop-in animation when revealed. */
export function ShortcutKeycap({
  index,
  active,
  theme,
}: {
  index: number;
  active: boolean;
  theme: PluginTheme;
}) {
  const motion = useMotionEnabled();
  const appear = useRef(new Animated.Value(motion ? 0 : 1)).current;

  useEffect(() => {
    if (!motion) {
      appear.setValue(1);
      return;
    }
    const anim = Animated.timing(appear, {
      toValue: 1,
      duration: 120,
      easing: EASE_OUT,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [motion, appear]);

  const scale = appear.interpolate({
    inputRange: [0, 1],
    outputRange: [0.86, 1],
  });

  return (
    <Animated.View
      style={{
        minWidth: 19,
        height: 18,
        paddingHorizontal: 4,
        borderRadius: 4,
        borderWidth: 1,
        borderBottomWidth: 1.5,
        borderColor: active ? theme.colors.accent : theme.colors.border,
        backgroundColor: theme.colors.surface1,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        opacity: appear,
        transform: [{ scale }],
      }}
    >
      <Text
        style={{
          color: active ? theme.colors.accent : theme.colors.foregroundMuted,
          fontSize: 10.5,
          lineHeight: 13,
          fontWeight: "600",
          fontVariant: ["tabular-nums"],
        }}
      >
        {index}
      </Text>
    </Animated.View>
  );
}
