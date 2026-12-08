import React, { useEffect, useRef } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { BrandWordmarkFont, MonoFont } from "../constants/theme";
import { playKeyClick } from "../utils/soundEffects";
import {
  buildCosmicIntroWordSpecs,
  evaluateCosmicWordFrame,
  getShowcaseIntroFrame,
} from "../utils/showcaseIntro";
import { Text } from "./StudioIcon";

interface ShowcaseCosmicIntroProps {
  introStartMs: number | null;
  skipped: boolean;
  uiRevealed: boolean;
  isComplete: boolean;
  onRevealUi: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

export default function ShowcaseCosmicIntro({
  introStartMs,
  skipped,
  uiRevealed,
  isComplete,
  onRevealUi,
  onComplete,
  onSkip,
}: ShowcaseCosmicIntroProps) {
  const hostRef = useRef<any>(null);
  const callbacksRef = useRef({ onRevealUi, onComplete });

  useEffect(() => {
    callbacksRef.current = { onRevealUi, onComplete };
  }, [onComplete, onRevealUi]);

  useEffect(() => {
    if (
      Platform.OS !== "web" ||
      typeof document === "undefined" ||
      introStartMs === null ||
      skipped ||
      isComplete
    ) {
      return;
    }

    const hostEl = hostRef.current as HTMLElement | null;
    if (!hostEl) return;

    const stage = document.createElement("div");
    stage.setAttribute(
      "style",
      "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:40;",
    );
    hostEl.appendChild(stage);

    let specs = buildCosmicIntroWordSpecs(
      window.innerWidth || 1280,
      window.innerHeight || 800,
    );

    const wordEls = specs.map((spec) => {
      const el = document.createElement("div");
      el.textContent = spec.text;
      el.setAttribute(
        "style",
        [
          "position:absolute",
          "left:50%",
          "top:50%",
          "white-space:nowrap",
          `font-family:${MonoFont}`,
          `font-size:${spec.fontSize}px`,
          "font-weight:800",
          "letter-spacing:0.16em",
          "text-transform:uppercase",
          `color:${spec.color}`,
          `text-shadow:0 0 20px ${spec.color}AA, 0 2px 12px rgba(7, 5, 18, 0.9)`,
          "opacity:0",
          "will-change:transform,opacity,filter",
        ].join(";"),
      );
      stage.appendChild(el);
      return el;
    });

    const brandEl = document.createElement("div");
    brandEl.textContent = "DEVY";
    brandEl.setAttribute("data-testid", "showcase-intro-brand");
    brandEl.setAttribute(
      "style",
      [
        "position:fixed",
        "left:50%",
        "top:50%",
        `font-family:${BrandWordmarkFont}`,
        "font-size:clamp(56px, 9.5vw, 128px)",
        "font-weight:800",
        "line-height:1",
        "color:#FAF8F3",
        "text-shadow:0 0 42px rgba(184, 255, 59, 0.65), 0 0 92px rgba(110, 231, 183, 0.36), 0 6px 26px rgba(5, 2, 14, 0.85)",
        "opacity:0",
        "will-change:transform,opacity,filter,letter-spacing",
        "pointer-events:none",
      ].join(";"),
    );
    stage.appendChild(brandEl);

    const onResize = () => {
      specs = buildCosmicIntroWordSpecs(
        window.innerWidth || 1280,
        window.innerHeight || 800,
      );
      specs.forEach((spec, idx) => {
        if (wordEls[idx]) {
          wordEls[idx].style.fontSize = `${spec.fontSize}px`;
        }
      });
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let revealedSent = false;
    let completeSent = false;

    const tick = (now: number) => {
      const elapsedSec = Math.max(0, (now - introStartMs) / 1000);
      const frame = getShowcaseIntroFrame(elapsedSec, false);

      // Update 18 flying cosmic words along silky curved Bezier trajectories
      for (let i = 0; i < specs.length; i += 1) {
        const ws = evaluateCosmicWordFrame(specs[i], elapsedSec);
        const el = wordEls[i];
        if (ws.opacity <= 0.002) {
          el.style.opacity = "0";
          continue;
        }
        el.style.opacity = ws.opacity.toFixed(3);
        el.style.transform = `translate3d(calc(-50% + ${ws.x.toFixed(1)}px), calc(-50% + ${ws.y.toFixed(1)}px), 0) rotate(${ws.rotateDeg.toFixed(2)}deg) scale(${ws.scale.toFixed(3)})`;
        el.style.filter =
          ws.blurPx > 0.25 ? `blur(${ws.blurPx.toFixed(1)}px)` : "none";
      }

      // Update luminous "DEVY" brand crystallization & airy dissolve
      if (frame.brandOpacity > 0.002) {
        brandEl.style.opacity = frame.brandOpacity.toFixed(3);
        brandEl.style.letterSpacing = `${frame.brandLetterSpacingEm.toFixed(3)}em`;
        brandEl.style.transform = `translate3d(-50%, -50%, 0) scale(${frame.brandScale.toFixed(3)})`;
        brandEl.style.filter =
          frame.brandBlurPx > 0.25
            ? `blur(${frame.brandBlurPx.toFixed(1)}px)`
            : "none";
      } else {
        brandEl.style.opacity = "0";
      }

      if (frame.shouldRevealUi && !revealedSent) {
        revealedSent = true;
        callbacksRef.current.onRevealUi();
      }

      if (frame.isComplete) {
        if (!completeSent) {
          completeSent = true;
          callbacksRef.current.onComplete();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      if (stage.parentElement === hostEl) {
        hostEl.removeChild(stage);
      }
    };
  }, [introStartMs, isComplete, skipped]);

  if (Platform.OS !== "web" || skipped || isComplete || introStartMs === null) {
    return null;
  }

  return (
    <>
      <View
        ref={hostRef}
        pointerEvents="none"
        testID="showcase-cosmic-intro"
        style={styles.overlayRoot}
      />

      {!uiRevealed ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.skipWrap,
            { position: "fixed" as any },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip cosmic intro animation"
            style={({ pressed }) => [
              styles.skipBtn,
              pressed && { opacity: 0.8 },
            ]}
            onPress={() => {
              playKeyClick();
              onSkip();
            }}
          >
            <Text style={styles.skipText}>SKIP INTRO →</Text>
          </Pressable>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 40,
  },
  skipWrap: {
    bottom: 24,
    right: 24,
    zIndex: 55,
  },
  skipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(12, 10, 26, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.16)",
    ...Platform.select({
      web: {
        cursor: "pointer",
        userSelect: "none",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
      } as any,
      default: {},
    }),
  },
  skipText: {
    color: "rgba(244, 240, 230, 0.82)",
    fontFamily: MonoFont,
    fontSize: 10,
    lineHeight: 12,
    includeFontPadding: false,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
});
