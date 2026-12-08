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
      const isHeroPlane = spec.depth >= 1.05;
      el.setAttribute(
        "style",
        [
          "position:absolute",
          "left:50%",
          "top:50%",
          "display:inline-flex",
          "align-items:center",
          "gap:7px",
          "white-space:nowrap",
          isHeroPlane
            ? `padding:5px 11px;border-radius:999px;background:rgba(10,8,24,0.46);border:1px solid ${spec.color}38;backdrop-filter:blur(6px)`
            : "padding:2px 4px",
          `font-family:${MonoFont}`,
          `font-size:${spec.fontSize}px`,
          "font-weight:800",
          "letter-spacing:0.15em",
          "text-transform:uppercase",
          `color:${spec.color}`,
          `text-shadow:0 0 18px ${spec.color}AA, 0 2px 12px rgba(7, 5, 18, 0.92)`,
          "opacity:0",
          "will-change:transform,opacity,filter",
        ].join(";"),
      );

      const starNode = document.createElement("span");
      starNode.setAttribute(
        "style",
        [
          "display:inline-block",
          `width:${isHeroPlane ? 5 : 4}px`,
          `height:${isHeroPlane ? 5 : 4}px`,
          "border-radius:999px",
          `background:${spec.color}`,
          `box-shadow:0 0 10px ${spec.color}, 0 0 18px ${spec.color}88`,
          "flex-shrink:0",
        ].join(";"),
      );

      const labelNode = document.createElement("span");
      labelNode.textContent = spec.text;

      el.appendChild(starNode);
      el.appendChild(labelNode);
      stage.appendChild(el);
      return el;
    });

    // Centered Brand Crystallization Stack: DEVY + Expanding Light Rule + Caption
    const brandStack = document.createElement("div");
    brandStack.setAttribute(
      "style",
      [
        "position:fixed",
        "left:50%",
        "top:50%",
        "display:flex",
        "flex-direction:column",
        "align-items:center",
        "justify-content:center",
        "pointer-events:none",
        "transform:translate3d(-50%, -50%, 0)",
      ].join(";"),
    );

    const brandEl = document.createElement("div");
    brandEl.textContent = "DEVY";
    brandEl.setAttribute("data-testid", "showcase-intro-brand");
    brandEl.setAttribute(
      "style",
      [
        `font-family:${BrandWordmarkFont}`,
        "font-size:clamp(58px, 10vw, 134px)",
        "font-weight:800",
        "line-height:0.96",
        "color:#FAF8F3",
        "text-shadow:0 0 46px rgba(184, 255, 59, 0.62), 0 0 100px rgba(56, 189, 248, 0.34), 0 6px 28px rgba(5, 2, 14, 0.9)",
        "opacity:0",
        "will-change:transform,opacity,filter,letter-spacing",
      ].join(";"),
    );

    const brandRule = document.createElement("div");
    brandRule.setAttribute(
      "style",
      [
        "width:clamp(120px, 22vw, 240px)",
        "height:1.5px",
        "margin-top:14px",
        "border-radius:999px",
        "background:linear-gradient(90deg, transparent 0%, #B8FF3B 25%, #6EE7B7 50%, #38BDF8 75%, transparent 100%)",
        "box-shadow:0 0 14px rgba(110, 231, 183, 0.6)",
        "transform:scaleX(0)",
        "opacity:0",
        "will-change:transform,opacity",
      ].join(";"),
    );

    const brandSub = document.createElement("div");
    brandSub.textContent = "COSMIC CODING STUDIO";
    brandSub.setAttribute(
      "style",
      [
        `font-family:${MonoFont}`,
        "font-size:clamp(9px, 1.15vw, 11.5px)",
        "font-weight:800",
        "letter-spacing:0.38em",
        "color:rgba(244, 240, 230, 0.72)",
        "text-shadow:0 2px 12px rgba(5, 2, 14, 0.95)",
        "margin-top:12px",
        "opacity:0",
        "will-change:opacity,transform",
      ].join(";"),
    );

    brandStack.appendChild(brandEl);
    brandStack.appendChild(brandRule);
    brandStack.appendChild(brandSub);
    stage.appendChild(brandStack);

    // Whisper-thin luminous progress shimmer along bottom edge
    const progressLine = document.createElement("div");
    progressLine.setAttribute(
      "style",
      [
        "position:fixed",
        "left:0",
        "bottom:0",
        "width:100%",
        "height:2px",
        "transform-origin:left center",
        "transform:scaleX(0)",
        "background:linear-gradient(90deg, #B8FF3B 0%, #6EE7B7 50%, #38BDF8 100%)",
        "box-shadow:0 0 14px rgba(110, 231, 183, 0.65)",
        "opacity:0.75",
        "will-change:transform,opacity",
      ].join(";"),
    );
    stage.appendChild(progressLine);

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

      // Update 20 depth-layered constellation words along parallel clockwise spiral orbits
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

      // Update sculpted "DEVY" brand crystallization + hairline light rule + subtitle
      if (frame.brandOpacity > 0.002) {
        brandEl.style.opacity = frame.brandOpacity.toFixed(3);
        brandEl.style.letterSpacing = `${frame.brandLetterSpacingEm.toFixed(3)}em`;
        brandEl.style.transform = `scale(${frame.brandScale.toFixed(3)})`;
        brandEl.style.filter =
          frame.brandBlurPx > 0.25
            ? `blur(${frame.brandBlurPx.toFixed(1)}px)`
            : "none";

        brandRule.style.opacity = frame.brandSubOpacity.toFixed(3);
        brandRule.style.transform = `scaleX(${frame.brandRuleScaleX.toFixed(3)})`;
        brandSub.style.opacity = frame.brandSubOpacity.toFixed(3);
        brandSub.style.transform = `translate3d(0, ${((1 - frame.brandSubOpacity) * 8).toFixed(1)}px, 0)`;
      } else {
        brandEl.style.opacity = "0";
        brandRule.style.opacity = "0";
        brandSub.style.opacity = "0";
      }

      // Update delicate bottom shimmer line
      progressLine.style.transform = `scaleX(${frame.progressToReveal.toFixed(4)})`;
      progressLine.style.opacity = frame.shouldRevealUi ? "0" : "0.75";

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
          style={[styles.skipWrap, { position: "fixed" as any }]}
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
