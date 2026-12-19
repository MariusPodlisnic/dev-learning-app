import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  BrandWordmarkFont,
  MonoFont,
  StudioColors,
  StudioThemeColors,
} from "../constants/theme";
import { useThemedStyles } from "../constants/themeContext";
import {
  type CompassSliceItem,
  type CompassSliceSpan,
  type CompassSliceTapRecord,
  computeCompassHubRadius,
  computeCompassSliceSpans,
  computeSpotlightVelocity,
  type DevyMood,
  hitTestCompassHub,
  hitTestCompassSlice,
  normalizeAngle,
  resolveCompassSliceDoubleClickIdx,
  shortestAngleDelta,
  TAU,
} from "../utils/radialCompass";
import { playKeyClick } from "../utils/soundEffects";
import { StudioIcon, Text } from "./StudioIcon";

interface HomeRadialCompassProps {
  slices: CompassSliceItem[];
  totalSolvedCount: number;
  totalLessons: number;
  idleCtaLabel: string;
  onLaunchIdleCta: () => void;
  onLaunchSlice: (slice: CompassSliceItem) => void;
  onOpenSliceRoadmap?: (slice: CompassSliceItem) => void;
  onOpenSkillMap: () => void;
  onOpenLibrary?: () => void;
}

interface FloatingParticle {
  a: number;
  r: number;
  v: number;
  ch: string;
}

const MICRO_PARTICLES: readonly FloatingParticle[] = Array.from(
  { length: 70 },
  (_, i) => ({
    a: (i * 2.39996) % TAU,
    r: 0.25 + ((i * 37) % 100) / 115,
    v: 0.3 + ((i * 13) % 10) / 14,
    ch: [
      "def",
      "for",
      "=>",
      "{}",
      "O(n)",
      "SQL",
      "200",
      "JWT",
      "λ",
      "[]",
      "0xF",
      ">>>",
    ][i % 12],
  }),
);

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  borderAlpha: number,
) {
  ctx.save();
  ctx.fillStyle = "rgba(10, 12, 18, 0.74)";
  ctx.strokeStyle = hexToRgba(accent, borderAlpha);
  ctx.lineWidth = 1.4;
  traceRoundRect(ctx, x, y, w, h, 11);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawThematicWorld(
  ctx: CanvasRenderingContext2D,
  item: CompassSliceItem,
  span: CompassSliceSpan,
  cx: number,
  cy: number,
  width: number,
  height: number,
  maxR: number,
  hubR: number,
  t: number,
  focus: number,
) {
  const mid = span.mid;
  const cosM = Math.cos(mid);
  const sinM = Math.sin(mid);
  const minDim = Math.min(width, height);
  const anchorDist = hubR + minDim * (width < 520 ? 0.25 : 0.29);
  const ax = cx + cosM * anchorDist;
  const ay = cy + sinM * anchorDist;

  // Deep radial thematic gradient backdrop
  const grad = ctx.createRadialGradient(ax, ay, 18, cx, cy, maxR * 0.92);
  grad.addColorStop(0, item.bgMid);
  grad.addColorStop(0.55, item.bgDeep);
  grad.addColorStop(1, "#06070B");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Ambient glow orb inside slice
  const glowR = minDim * (0.28 + focus * 0.14);
  const glow = ctx.createRadialGradient(ax, ay, 4, ax, ay, glowR);
  glow.addColorStop(0, hexToRgba(item.bgGlow, 0.22 + focus * 0.26));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const scale = Math.max(0.56, Math.min(1, minDim / 640)) * (0.94 + focus * 0.08);
  const drift = Math.sin(t * 0.0012 + mid * 2) * 8;

  ctx.save();
  ctx.translate(ax, ay);
  ctx.scale(scale, scale);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  if (item.theme === "python") {
    ctx.fillStyle = hexToRgba("#B8FF3B", 0.12 + focus * 0.16);
    for (let gx = -150; gx <= 150; gx += 26) {
      for (let gy = -110; gy <= 110; gy += 26) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.3, 0, TAU);
        ctx.fill();
      }
    }
    ctx.save();
    ctx.translate(0, drift);
    drawGlassCard(ctx, -110, -68, 220, 126, "#B8FF3B", 0.28 + focus * 0.36);
    ["#FF5F56", "#FFBD2E", "#27C93F"].forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-92 + idx * 14, -52, 3.6, 0, TAU);
      ctx.fill();
    });
    const codeLines = [
      { txt: "def solve(n):", col: "#B8FF3B" },
      { txt: "  return [x*x for x", col: "#F4F0E6" },
      { txt: "          in range(n)]", col: "#6EE7B7" },
      { txt: ">>> [0, 1, 4, 9]", col: "#FFDE59" },
    ];
    ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    codeLines.forEach((line, idx) => {
      ctx.fillStyle = hexToRgba(line.col, 0.72 + focus * 0.28);
      ctx.fillText(line.txt, -94, -22 + idx * 22);
    });
    if (Math.floor(t / 460) % 2 === 0) {
      ctx.fillStyle = "#B8FF3B";
      ctx.fillRect(40, 34, 7, 13);
    }
    ctx.restore();
  } else if (item.theme === "algorithms") {
    ctx.save();
    ctx.translate(0, drift * 0.8);
    const bars = [44, 86, 60, 112, 74, 98, 52];
    const activeBar = Math.floor(t / 420) % bars.length;
    bars.forEach((h, idx) => {
      const bx = -104 + idx * 30;
      const animH = h + Math.sin(t * 0.003 + idx) * 14;
      const isHot = idx === activeBar || idx === (activeBar + 1) % bars.length;
      ctx.fillStyle = isHot
        ? hexToRgba("#FFDE59", 0.82 + focus * 0.18)
        : hexToRgba("#F59E0B", 0.28 + focus * 0.24);
      traceRoundRect(ctx, bx, 64 - animH, 20, animH, 6);
      ctx.fill();
    });
    const nodes = [
      [0, -90],
      [-54, -46],
      [54, -46],
      [-80, -4],
      [-26, -4],
      [26, -4],
      [80, -4],
    ] as const;
    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [2, 6],
    ] as const;
    ctx.strokeStyle = hexToRgba("#FFDE59", 0.34 + focus * 0.32);
    ctx.lineWidth = 1.6;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a][0], nodes[a][1]);
      ctx.lineTo(nodes[b][0], nodes[b][1]);
      ctx.stroke();
    });
    nodes.forEach(([nx, ny], idx) => {
      const pulse = idx === Math.floor(t / 350) % nodes.length;
      ctx.fillStyle = pulse ? "#FFF7CC" : "#FFDE59";
      ctx.beginPath();
      ctx.arc(nx, ny, pulse ? 6.5 : 4.2, 0, TAU);
      ctx.fill();
    });
    ctx.restore();
  } else if (item.theme === "systems") {
    ctx.save();
    ctx.translate(0, drift * 0.7);
    const cluster = [
      { x: -86, y: -56, label: "CDN" },
      { x: 0, y: -66, label: "LB" },
      { x: 86, y: -42, label: "CACHE" },
      { x: -46, y: 38, label: "QUEUE" },
      { x: 58, y: 44, label: "SHARD DB" },
    ];
    const links = [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [0, 3],
    ] as const;
    links.forEach(([a, b], idx) => {
      const pa = cluster[a];
      const pb = cluster[b];
      ctx.strokeStyle = hexToRgba("#C4B5FD", 0.3 + focus * 0.32);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();

      const prog = ((t * 0.00055 + idx * 0.27) % 1 + 1) % 1;
      const px = pa.x + (pb.x - pa.x) * prog;
      const py = pa.y + (pb.y - pa.y) * prog;
      ctx.fillStyle = "#E9D5FF";
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, TAU);
      ctx.fill();
    });
    cluster.forEach((node) => {
      drawGlassCard(
        ctx,
        node.x - 34,
        node.y - 16,
        68,
        32,
        "#C4B5FD",
        0.35 + focus * 0.4,
      );
      ctx.fillStyle = "#F5F3FF";
      ctx.font = "800 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillText(node.label, node.x, node.y + 4);
    });
    ctx.textAlign = "left";
    ctx.restore();
  } else if (item.theme === "sql") {
    ctx.save();
    ctx.translate(0, drift * 0.7);
    const drawCylinder = (cx0: number, cy0: number, rx: number, h: number) => {
      ctx.fillStyle = hexToRgba("#0EA5E9", 0.24 + focus * 0.26);
      ctx.strokeStyle = hexToRgba("#38BDF8", 0.65 + focus * 0.32);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx0, cy0 + h, rx, 11, 0, 0, Math.PI);
      ctx.lineTo(cx0 - rx, cy0);
      ctx.ellipse(cx0, cy0, rx, 11, 0, Math.PI, TAU);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx0, cy0, rx, 11, 0, 0, TAU);
      ctx.stroke();
    };
    drawCylinder(-72, -46, 36, 26);
    drawCylinder(-72, -16, 36, 26);
    drawCylinder(-72, 14, 36, 26);

    drawGlassCard(ctx, -14, -54, 146, 108, "#38BDF8", 0.32 + focus * 0.36);
    const rows = [
      "ID  USER   XP",
      "01  devy  980",
      "02  nova  840",
      "03  kai   720",
    ];
    const scanRow = 1 + (Math.floor(t / 700) % 3);
    rows.forEach((row, idx) => {
      if (idx === scanRow) {
        ctx.fillStyle = hexToRgba("#38BDF8", 0.26 + focus * 0.2);
        traceRoundRect(ctx, -6, -42 + idx * 23, 130, 18, 4);
        ctx.fill();
      }
      ctx.fillStyle =
        idx === 0 ? "#38BDF8" : hexToRgba("#E0F2FE", 0.78 + focus * 0.2);
      ctx.font =
        idx === 0
          ? "800 9.5px ui-monospace, SFMono-Regular, Menlo, monospace"
          : "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(row, 0, -29 + idx * 23);
    });
    ctx.strokeStyle = "#38BDF8";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(-36, -4);
    ctx.lineTo(-14, -33 + scanRow * 23);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (item.theme === "apis") {
    ctx.save();
    ctx.translate(0, drift * 0.6);
    ctx.save();
    ctx.rotate(t * 0.0005);
    ctx.strokeStyle = hexToRgba("#FF90E8", 0.4 + focus * 0.34);
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * 0.0008);
    ctx.strokeStyle = hexToRgba("#F472B6", 0.28 + focus * 0.28);
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 102, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);

    drawGlassCard(ctx, -66, -46, 132, 92, "#FF90E8", 0.3 + focus * 0.35);
    ctx.textAlign = "center";
    ctx.fillStyle = "#FF90E8";
    ctx.font = "800 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("TLS 1.3 · HMAC", 0, -18);
    ctx.fillStyle = "#6EE7B7";
    ctx.font = "900 14px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("HTTP 200 OK", 0, 6);
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("eyJhbGciOiJIUzI1...", 0, 28);
    ctx.textAlign = "left";
    ctx.restore();
  } else if (item.theme === "arcade") {
    ctx.save();
    ctx.translate(0, drift * 0.7);
    ctx.strokeStyle = hexToRgba("#FB923C", 0.22 + focus * 0.26);
    ctx.lineWidth = 1.1;
    for (let i = -4; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 22, -10);
      ctx.lineTo(i * 58, 95);
      ctx.stroke();
    }
    for (let r = 0; r < 5; r += 1) {
      const gy = 10 + ((r * 20 + ((t * 0.025) % 20)) % 100);
      ctx.beginPath();
      ctx.moveTo(-130, gy);
      ctx.lineTo(130, gy);
      ctx.stroke();
    }
    drawGlassCard(ctx, -70, -54, 140, 64, "#FB923C", 0.34 + focus * 0.35);
    ctx.textAlign = "center";
    ctx.fillStyle = "#FB923C";
    ctx.font = "900 13px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("8 CARTRIDGES", 0, -24);
    ctx.fillStyle = "#FFDE59";
    ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("BLITZ · BUG HUNT · GOLF", 0, -5);
    ctx.textAlign = "left";
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(0, drift * 0.7);
    ctx.strokeStyle = hexToRgba("#6EE7B7", 0.55 + focus * 0.35);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = -110; x <= 110; x += 4) {
      const y =
        Math.sin(x * 0.045 + t * 0.004) * 28 +
        Math.cos(x * 0.02 - t * 0.002) * 14;
      if (x === -110) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let k = -3; k <= 3; k += 1) {
      const px = k * 30;
      const py =
        Math.sin(px * 0.045 + t * 0.004) * 28 +
        Math.cos(px * 0.02 - t * 0.002) * 14;
      ctx.fillStyle = "#6EE7B7";
      ctx.beginPath();
      ctx.arc(px, py, 4.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle floating thematic micro-syntax particles
  ctx.fillStyle = hexToRgba(item.accent, 0.22 + focus * 0.28);
  ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
  for (let pi = 0; pi < 7; pi += 1) {
    const pt =
      MICRO_PARTICLES[(pi * 7 + item.id.length * 3) % MICRO_PARTICLES.length];
    const px = Math.cos(pt.a + t * 0.00025 * pt.v) * (95 + pt.r * 130);
    const py = Math.sin(pt.a + t * 0.00025 * pt.v) * (75 + pt.r * 110);
    ctx.fillText(pt.ch, px, py);
  }
  ctx.restore();
}

function drawPrecisionBezel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  hubR: number,
  spans: readonly CompassSliceSpan[],
  slices: readonly CompassSliceItem[],
  sliceHighlights: readonly number[],
  activeIdx: number,
  rotation: number,
  pointerDotAngle: number,
  t: number,
  compact: boolean,
) {
  const tickInner = hubR + 7;
  const tickCount = 144;
  const activeColor = activeIdx >= 0 ? slices[activeIdx].accent : "#FF8A4C";

  // Soft radial vignette separating slices from bezel
  const halo = ctx.createRadialGradient(cx, cy, hubR - 4, cx, cy, hubR + 54);
  halo.addColorStop(0, "rgba(7, 8, 12, 0.96)");
  halo.addColorStop(0.55, "rgba(7, 8, 12, 0.74)");
  halo.addColorStop(1, "rgba(7, 8, 12, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, hubR + 54, 0, TAU);
  ctx.fill();

  // 144 rotating degree tick marks
  for (let i = 0; i < tickCount; i += 1) {
    const a = rotation + (i / tickCount) * TAU;
    const isMajor = i % 12 === 0;
    const isMid = i % 4 === 0;
    const len = isMajor ? 10 : isMid ? 6.5 : 3.8;

    let nearActive = false;
    if (activeIdx >= 0 && spans[activeIdx]) {
      const rel = normalizeAngle(a - spans[activeIdx].start);
      nearActive = rel < spans[activeIdx].arc;
    }

    ctx.strokeStyle = nearActive
      ? hexToRgba(activeColor, isMajor ? 0.95 : 0.56)
      : isMajor
        ? "rgba(255, 255, 255, 0.42)"
        : "rgba(255, 168, 110, 0.24)";
    ctx.lineWidth = isMajor ? 1.45 : 1;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * tickInner, cy + Math.sin(a) * tickInner);
    ctx.lineTo(
      cx + Math.cos(a) * (tickInner + len),
      cy + Math.sin(a) * (tickInner + len),
    );
    ctx.stroke();
  }

  // Curved orbital course labels around the watch bezel
  const labelR = hubR + (compact ? 25 : 31);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  spans.forEach((sp, idx) => {
    const item = slices[idx];
    if (!item) return;
    const focus = sliceHighlights[idx] ?? 0;
    const text = item.bezelLabel;
    const fontSize = (compact ? 8.8 : 10.4) + focus * (compact ? 2.2 : 3.4);
    const charStep = (compact ? 0.048 : 0.044) * (1 + focus * 0.22);
    const totalArc = (text.length - 1) * charStep;
    const startA = sp.mid - totalArc / 2;

    if (focus > 0.12) {
      const padArc = compact ? 0.068 : 0.06;
      const bandThickness = compact ? 15.5 : 20;
      ctx.save();
      ctx.strokeStyle = `rgba(7, 9, 16, ${(0.82 * focus).toFixed(3)})`;
      ctx.lineWidth = bandThickness;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, labelR, startA - padArc, startA + totalArc + padArc);
      ctx.stroke();

      ctx.strokeStyle = hexToRgba(item.accent, 0.36 * focus);
      ctx.lineWidth = bandThickness + 2.4;
      ctx.shadowColor = item.accent;
      ctx.shadowBlur = 16 * focus;
      ctx.beginPath();
      ctx.arc(cx, cy, labelR, startA - padArc, startA + totalArc + padArc);
      ctx.stroke();
      ctx.restore();
    }

    ctx.font = `${focus > 0.2 ? 900 : 800} ${fontSize.toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, monospace`;

    for (let c = 0; c < text.length; c += 1) {
      const ca = startA + c * charStep;
      const lx = cx + Math.cos(ca) * labelR;
      const ly = cy + Math.sin(ca) * labelR;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ca + Math.PI / 2);
      if (focus > 0.15) {
        ctx.strokeStyle = "rgba(6, 7, 12, 0.9)";
        ctx.lineWidth = 2.6;
        ctx.lineJoin = "round";
        ctx.strokeText(text[c], 0, 0);
        ctx.shadowColor = item.accent;
        ctx.shadowBlur = 12 * focus;
        ctx.fillStyle = focus > 0.55 ? "#FFFFFF" : hexToRgba(item.accent, 0.95);
      } else {
        ctx.fillStyle =
          activeIdx >= 0
            ? "rgba(244, 240, 230, 0.36)"
            : "rgba(244, 240, 230, 0.66)";
      }
      ctx.fillText(text[c], 0, 0);
      ctx.restore();
    }
  });

  // Glowing orbiting pointer dot snapping to active wedge
  const dotR = hubR + 4.5;
  const dx = cx + Math.cos(pointerDotAngle) * dotR;
  const dy = cy + Math.sin(pointerDotAngle) * dotR;
  ctx.save();
  ctx.shadowColor = activeColor;
  ctx.shadowBlur = 14;
  ctx.fillStyle = activeColor;
  ctx.beginPath();
  ctx.arc(dx, dy, 4 + Math.sin(t * 0.005) * 0.55, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawDevyCenterCore(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  hubR: number,
  accent: string,
  mood: DevyMood,
  progress: number,
  eyeLookX: number,
  eyeLookY: number,
  t: number,
) {
  // Deep obsidian hub backdrop with soft rim glow
  ctx.save();
  ctx.shadowColor = hexToRgba(accent, 0.24);
  ctx.shadowBlur = 32;
  const hubGrad = ctx.createRadialGradient(
    cx,
    cy - hubR * 0.24,
    hubR * 0.08,
    cx,
    cy,
    hubR,
  );
  hubGrad.addColorStop(0, "#1C202D");
  hubGrad.addColorStop(0.65, "#0F1119");
  hubGrad.addColorStop(1, "#08090E");
  ctx.fillStyle = hubGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Outer subtle glass border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(cx, cy, hubR - 0.5, 0, TAU);
  ctx.stroke();

  // Inner progress ring track + glowing mastery arc
  const ringR = hubR - 8;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, TAU);
  ctx.stroke();

  if (progress > 0.005) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, -Math.PI / 2, -Math.PI / 2 + progress * TAU);
    ctx.stroke();
    ctx.restore();
  }

  // Living 3D-shaded Devy Byte-Cat mascot perched in the upper half of the center hub!
  const bob = Math.sin(t * 0.002) * 3;
  const mascotScale = (hubR / 156) * 0.64;
  const mascotCenterX = cx;
  const mascotCenterY = cy - hubR * 0.41 + bob;

  ctx.save();
  ctx.translate(mascotCenterX, mascotCenterY);

  // Soft glowing breathing aura behind Devy
  const auraR = 62 * mascotScale;
  const aura = ctx.createRadialGradient(0, 0, 6 * mascotScale, 0, 0, auraR);
  aura.addColorStop(
    0,
    hexToRgba(accent, 0.34 + Math.sin(t * 0.003) * 0.08),
  );
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, TAU);
  ctx.fill();

  ctx.scale(mascotScale, mascotScale);
  ctx.translate(-80, -78);

  // Cream body gradient
  const creamGrad = ctx.createLinearGradient(40, 20, 125, 148);
  creamGrad.addColorStop(0, "#FBF7EE");
  creamGrad.addColorStop(0.55, "#EAE1CF");
  creamGrad.addColorStop(1, "#C9BEAA");

  const goldGrad = ctx.createLinearGradient(15, 25, 145, 95);
  goldGrad.addColorStop(0, "#FFE57A");
  goldGrad.addColorStop(0.55, "#F2B838");
  goldGrad.addColorStop(1, "#B97B14");

  const earInnerGrad = ctx.createLinearGradient(0, 24, 0, 54);
  earInnerGrad.addColorStop(0, "#FF9EC8");
  earInnerGrad.addColorStop(1, "#6EE7B7");

  // Subtle shadow under mascot
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;

  // Headphone arch
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(80, 70, 54, 50, 0, Math.PI, TAU);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.42)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(80, 66, 50, 46, 0, Math.PI + 0.12, TAU - 0.12);
  ctx.stroke();

  // Left ear (periodic subtle twitch)
  const twitchCycleL = (t % 7000) / 7000;
  const earAngleL =
    twitchCycleL > 0.94
      ? Math.sin(((twitchCycleL - 0.94) / 0.06) * Math.PI) * -0.13
      : 0;
  ctx.save();
  ctx.translate(48, 54);
  ctx.rotate(earAngleL);
  ctx.translate(-48, -54);
  ctx.fillStyle = creamGrad;
  ctx.strokeStyle = "#1B1C22";
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(40, 58);
  ctx.quadraticCurveTo(40, 20, 53, 20);
  ctx.quadraticCurveTo(64, 20, 71, 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = earInnerGrad;
  ctx.beginPath();
  ctx.moveTo(47, 50);
  ctx.quadraticCurveTo(48, 31, 54, 31);
  ctx.quadraticCurveTo(60, 31, 63, 45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right ear (independent subtle twitch)
  const twitchCycleR = (t % 9200) / 9200;
  const earAngleR =
    twitchCycleR > 0.92
      ? Math.sin(((twitchCycleR - 0.92) / 0.08) * Math.PI) * 0.14
      : 0;
  ctx.save();
  ctx.translate(112, 54);
  ctx.rotate(earAngleR);
  ctx.translate(-112, -54);
  ctx.fillStyle = creamGrad;
  ctx.strokeStyle = "#1B1C22";
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(120, 58);
  ctx.quadraticCurveTo(120, 20, 107, 20);
  ctx.quadraticCurveTo(96, 20, 89, 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = earInnerGrad;
  ctx.beginPath();
  ctx.moveTo(113, 50);
  ctx.quadraticCurveTo(112, 31, 106, 31);
  ctx.quadraticCurveTo(100, 31, 97, 45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Lower egg pod body
  ctx.fillStyle = creamGrad;
  ctx.strokeStyle = "#1B1C22";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(36, 92);
  ctx.bezierCurveTo(35, 130, 52, 148, 80, 148);
  ctx.bezierCurveTo(108, 148, 125, 130, 124, 92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(27,28,34,0.22)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(80, 95);
  ctx.lineTo(80, 146);
  ctx.stroke();

  // Head shell
  ctx.fillStyle = creamGrad;
  ctx.strokeStyle = "#1B1C22";
  ctx.lineWidth = 2.4;
  traceRoundRect(ctx, 31, 37, 98, 63, 28);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Subtle top seams on head
  ctx.strokeStyle = "rgba(27,28,34,0.18)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(62, 39);
  ctx.lineTo(65, 48);
  ctx.moveTo(98, 39);
  ctx.lineTo(95, 48);
  ctx.stroke();

  // Left & right golden headphones + glowing LED strips
  ctx.fillStyle = "#2D3340";
  ctx.strokeStyle = "#1B1C22";
  ctx.lineWidth = 2.2;
  traceRoundRect(ctx, 14, 55, 18, 34, 9);
  ctx.fill();
  ctx.stroke();
  traceRoundRect(ctx, 128, 55, 18, 34, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = goldGrad;
  ctx.lineWidth = 1.9;
  traceRoundRect(ctx, 10, 60, 12, 24, 6);
  ctx.fill();
  ctx.stroke();
  traceRoundRect(ctx, 138, 60, 12, 24, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  traceRoundRect(ctx, 14, 68, 4, 8, 2);
  ctx.fill();
  traceRoundRect(ctx, 142, 68, 4, 8, 2);
  ctx.fill();

  // Recessed CRT Visor
  const visorGrad = ctx.createLinearGradient(50, 48, 110, 90);
  visorGrad.addColorStop(0, "#2B313F");
  visorGrad.addColorStop(0.5, "#171B24");
  visorGrad.addColorStop(1, "#0F1219");
  ctx.fillStyle = visorGrad;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  traceRoundRect(ctx, 44, 48, 72, 42, 16);
  ctx.fill();
  ctx.stroke();

  // Glass glint on visor
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(54, 54);
  ctx.quadraticCurveTo(80, 51, 106, 54);
  ctx.stroke();

  // Glowing animated cursor-tracking face inside visor
  ctx.save();
  ctx.translate(eyeLookX * 5.2, eyeLookY * 3.4);
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (mood === "focused") {
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(58, 67);
    ctx.lineTo(72, 67);
    ctx.moveTo(88, 67);
    ctx.lineTo(102, 67);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(74, 76);
    ctx.quadraticCurveTo(80, 78, 86, 76);
    ctx.stroke();
  } else if (mood === "sparkle") {
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(65, 60);
    ctx.lineTo(65, 72);
    ctx.moveTo(59, 66);
    ctx.lineTo(71, 66);
    ctx.moveTo(95, 60);
    ctx.lineTo(95, 72);
    ctx.moveTo(89, 66);
    ctx.lineTo(101, 66);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(73, 75);
    ctx.quadraticCurveTo(80, 82, 87, 75);
    ctx.stroke();
  } else if (mood === "cool") {
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(57, 63);
    ctx.lineTo(73, 66);
    ctx.lineTo(58, 70);
    ctx.moveTo(103, 63);
    ctx.lineTo(87, 66);
    ctx.lineTo(102, 70);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(74, 76);
    ctx.quadraticCurveTo(80, 80, 87, 74);
    ctx.stroke();
  } else if (mood === "excited") {
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(58, 70);
    ctx.quadraticCurveTo(65, 56, 72, 70);
    ctx.moveTo(88, 70);
    ctx.quadraticCurveTo(95, 56, 102, 70);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(72, 74);
    ctx.quadraticCurveTo(80, 84, 88, 74);
    ctx.stroke();
  } else if (mood === "curious") {
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(65, 66, 4.8, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(95, 65, 6, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(75, 76);
    ctx.quadraticCurveTo(80, 79, 85, 75);
    ctx.stroke();
  } else {
    // Cozy Byte-Cat ^ w ^
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(58, 69);
    ctx.quadraticCurveTo(65, 59, 72, 69);
    ctx.moveTo(88, 69);
    ctx.quadraticCurveTo(95, 59, 102, 69);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(74, 75);
    ctx.quadraticCurveTo(77, 79, 80, 75);
    ctx.quadraticCurveTo(83, 79, 86, 75);
    ctx.stroke();
  }

  // Cute tiny nose dot
  ctx.beginPath();
  ctx.arc(80, 72, 1.8, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export default function HomeRadialCompass({
  slices,
  totalSolvedCount,
  totalLessons,
  idleCtaLabel,
  onLaunchIdleCta,
  onLaunchSlice,
  onOpenSliceRoadmap,
  onOpenSkillMap,
  onOpenLibrary,
}: HomeRadialCompassProps) {
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const isPhone = windowWidth > 0 && windowWidth < 560;

  const fallbackHeight = Math.max(
    420,
    (windowHeight || 800) - (isPhone ? 210 : 125),
  );

  const hostRef = useRef<any>(null);
  const [focusedIdx, setFocusedIdx] = useState<number>(-1);
  const [lockedIdx, setLockedIdx] = useState<number>(-1);
  const [stageDims, setStageDims] = useState<{ width: number; height: number }>(
    () => ({
      width: windowWidth || 1280,
      height: fallbackHeight,
    }),
  );

  // Refs synced via useEffect into the 60fps canvas loop without recreating canvas
  const slicesRef = useRef(slices);
  const lockedIdxRef = useRef(lockedIdx);
  const hoveredIdxRef = useRef(-1);
  const onLaunchSliceRef = useRef(onLaunchSlice);
  const onOpenSliceRoadmapRef = useRef(onOpenSliceRoadmap);
  const lastSliceTapRef = useRef<CompassSliceTapRecord | null>(null);
  const overallProgress =
    totalLessons > 0 ? Math.min(1, totalSolvedCount / totalLessons) : 0.12;
  const overallProgressRef = useRef(overallProgress);

  useEffect(() => {
    slicesRef.current = slices;
    lockedIdxRef.current = lockedIdx;
    onLaunchSliceRef.current = onLaunchSlice;
    onOpenSliceRoadmapRef.current = onOpenSliceRoadmap;
    overallProgressRef.current = overallProgress;
  }, [lockedIdx, onLaunchSlice, onOpenSliceRoadmap, overallProgress, slices]);

  const animRef = useRef({
    rotation: -Math.PI / 2,
    angularVel: 0,
    pointerDotAngle: -Math.PI / 2,
    warpPulse: 0,
    animatedProgress: 0.25,
    sliceHighlights: slices.map(() => 0),
    eyeLookX: 0,
    eyeLookY: 0,
    mouseX: 0,
    mouseY: 0,
    mouseInside: false,
    width: windowWidth || 1280,
    height: fallbackHeight,
  });

  const syncFocused = useCallback((nextHover: number, nextLock: number) => {
    const effective = nextLock >= 0 ? nextLock : nextHover;
    setFocusedIdx((prev) => (prev === effective ? prev : effective));
  }, []);

  const focusAndSpotlightSlice = useCallback(
    (idx: number) => {
      const targetSlice = slicesRef.current[idx];
      if (!targetSlice) return;
      playKeyClick();

      lockedIdxRef.current = idx;
      setLockedIdx(idx);
      syncFocused(hoveredIdxRef.current, idx);

      const spans = computeCompassSliceSpans(
        slicesRef.current.length,
        animRef.current.rotation,
      );
      if (spans[idx]) {
        animRef.current.angularVel = computeSpotlightVelocity(
          spans[idx].mid,
          -Math.PI / 2,
        );
      }
      animRef.current.warpPulse = 0.85;
    },
    [syncFocused],
  );

  const openSliceRoadmap = useCallback((idx: number) => {
    const targetSlice = slicesRef.current[idx];
    if (!targetSlice) return;
    playKeyClick();
    animRef.current.warpPulse = 1;
    if (onOpenSliceRoadmapRef.current) {
      onOpenSliceRoadmapRef.current(targetSlice);
    } else {
      onLaunchSliceRef.current(targetSlice);
    }
  }, []);

  const handleDockSlicePress = useCallback(
    (idx: number) => {
      if (lockedIdxRef.current === idx) {
        lastSliceTapRef.current = null;
        openSliceRoadmap(idx);
        return;
      }
      lastSliceTapRef.current = { idx, timestampMs: Date.now() };
      focusAndSpotlightSlice(idx);
    },
    [focusAndSpotlightSlice, openSliceRoadmap],
  );

  const clearSliceLock = useCallback(() => {
    playKeyClick();
    lastSliceTapRef.current = null;
    lockedIdxRef.current = -1;
    setLockedIdx(-1);
    syncFocused(hoveredIdxRef.current, -1);
  }, [syncFocused]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const hostEl = hostRef.current as HTMLElement | null;
    if (!hostEl) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute(
      "style",
      "position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y;",
    );
    hostEl.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isDragging = false;
    let dragMoved = false;
    let dragLastAngle = 0;
    let dragStartX = 0;
    let dragStartY = 0;

    const resizeCanvas = () => {
      const rect = hostEl.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width || hostEl.clientWidth || 900));
      const h = Math.max(320, Math.round(rect.height || hostEl.clientHeight || 580));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      animRef.current.width = w;
      animRef.current.height = h;
      setStageDims((prev) =>
        Math.abs(prev.width - w) > 4 || Math.abs(prev.height - h) > 4
          ? { width: w, height: h }
          : prev,
      );
    };

    resizeCanvas();
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(hostEl);
    }
    window.addEventListener("resize", resizeCanvas);

    const getLocalXY = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const { x, y } = getLocalXY(e);
      const st = animRef.current;
      st.mouseX = x;
      st.mouseY = y;
      st.mouseInside = true;

      const cx = st.width / 2;
      const cy = st.height / 2 - (st.width < 520 ? 10 : 12);

      if (isDragging) {
        if (Math.hypot(x - dragStartX, y - dragStartY) > 6) {
          dragMoved = true;
        }
        const angle = Math.atan2(y - cy, x - cx);
        const delta = shortestAngleDelta(dragLastAngle, angle);
        st.rotation += delta;
        st.angularVel = delta * 0.042;
        dragLastAngle = angle;
        return;
      }

      const hubR = computeCompassHubRadius(st.width, st.height);
      const spans = computeCompassSliceSpans(
        slicesRef.current.length,
        st.rotation,
      );
      const hit = hitTestCompassSlice(x, y, cx, cy, hubR, spans);
      if (hit !== hoveredIdxRef.current) {
        hoveredIdxRef.current = hit;
        syncFocused(hit, lockedIdxRef.current);
      }
      const inCenterHub =
        lockedIdxRef.current >= 0 && hitTestCompassHub(x, y, cx, cy, hubR);
      canvas.style.cursor = hit >= 0 || inCenterHub ? "pointer" : "grab";
    };

    const onPointerLeave = () => {
      animRef.current.mouseInside = false;
      isDragging = false;
      hoveredIdxRef.current = -1;
      syncFocused(-1, lockedIdxRef.current);
      canvas.style.cursor = "grab";
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const { x, y } = getLocalXY(e);
      const st = animRef.current;
      isDragging = true;
      dragMoved = false;
      dragStartX = x;
      dragStartY = y;
      const cy = st.height / 2 - (st.width < 520 ? 10 : 12);
      dragLastAngle = Math.atan2(y - cy, x - st.width / 2);
      canvas.style.cursor = "grabbing";
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on synthetic pointer events
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = "grab";
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release failures on synthetic pointer events
      }

      if (!dragMoved) {
        const { x, y } = getLocalXY(e);
        const st = animRef.current;
        const hubR = computeCompassHubRadius(st.width, st.height);
        const spans = computeCompassSliceSpans(
          slicesRef.current.length,
          st.rotation,
        );
        const cx = st.width / 2;
        const cy = st.height / 2 - (st.width < 520 ? 10 : 12);
        const hit = hitTestCompassSlice(x, y, cx, cy, hubR, spans);
        const inHub = hitTestCompassHub(x, y, cx, cy, hubR);
        const nowMs = Date.now();
        const dblIdx = inHub
          ? -1
          : resolveCompassSliceDoubleClickIdx(
              lastSliceTapRef.current,
              hit,
              nowMs,
              { x, y },
            );

        if (dblIdx >= 0) {
          lastSliceTapRef.current = null;
          openSliceRoadmap(dblIdx);
        } else if (hit >= 0) {
          if (lockedIdxRef.current === hit) {
            lastSliceTapRef.current = null;
            openSliceRoadmap(hit);
          } else {
            lastSliceTapRef.current = { idx: hit, timestampMs: nowMs, x, y };
            focusAndSpotlightSlice(hit);
          }
        } else if (lockedIdxRef.current >= 0 && inHub) {
          clearSliceLock();
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && lockedIdxRef.current >= 0) {
        clearSliceLock();
      }
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);

    let lastTime = performance.now();
    const baseSpeed = 0.000165;

    const frame = (now: number) => {
      const dt = Math.min(40, now - lastTime);
      lastTime = now;

      const st = animRef.current;
      const items = slicesRef.current;
      if (st.sliceHighlights.length !== items.length) {
        st.sliceHighlights = items.map(() => 0);
      }

      const activeIdx =
        lockedIdxRef.current >= 0 ? lockedIdxRef.current : hoveredIdxRef.current;

      if (!isDragging) {
        const hoverDamp = activeIdx >= 0 ? 0.16 : 1;
        st.rotation += baseSpeed * dt * hoverDamp;
        st.rotation += st.angularVel * dt;
        st.angularVel *= 0.935;
      }

      for (let i = 0; i < items.length; i += 1) {
        const target = i === activeIdx ? 1 : 0;
        st.sliceHighlights[i] += (target - st.sliceHighlights[i]) * 0.13;
      }

      if (st.warpPulse > 0.01) st.warpPulse *= 0.91;
      else st.warpPulse = 0;

      const w = st.width;
      const h = st.height;
      const compact = w < 520;
      const cx = w / 2;
      const cy = h / 2 - (compact ? 10 : 12);
      const maxR = Math.hypot(w, h) * 0.9;
      const hubR = computeCompassHubRadius(w, h);
      const spans = computeCompassSliceSpans(items.length, st.rotation);

      // Clear stage
      ctx.fillStyle = "#08090D";
      ctx.fillRect(0, 0, w, h);

      // 1. Draw each clipped rotating radial course/destination wedge
      spans.forEach((sp, i) => {
        const item = items[i];
        if (!item) return;
        const focus = st.sliceHighlights[i] ?? 0;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR, sp.start, sp.end);
        ctx.closePath();
        ctx.clip();

        drawThematicWorld(
          ctx,
          item,
          sp,
          cx,
          cy,
          w,
          h,
          maxR,
          hubR,
          now,
          focus,
        );

        const dimOpacity =
          activeIdx >= 0 ? (i === activeIdx ? 0.04 : 0.56) : 0.22;
        ctx.fillStyle = `rgba(6, 7, 12, ${dimOpacity})`;
        ctx.fillRect(0, 0, w, h);

        // Outer slice section badge — strongly evidenced when focused/selected
        if (!compact || focus > 0.25) {
          const tagDist = Math.min(w, h) * (compact ? 0.41 : 0.435);
          const tx = cx + Math.cos(sp.mid) * tagDist;
          const ty = cy + Math.sin(sp.mid) * tagDist;
          const badgeText = `0${i + 1} · ${item.bezelLabel}`;
          const badgeFontSize =
            (compact ? 11 : 11.5) + focus * (compact ? 2.5 : 4.5);
          ctx.save();
          ctx.font = `${focus > 0.2 ? 900 : 800} ${badgeFontSize.toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          if (focus > 0.14) {
            const textW = ctx.measureText(badgeText).width;
            const padX = 12 + focus * 4;
            const pillH = badgeFontSize + 12;
            const pillW = textW + padX * 2;
            ctx.save();
            ctx.fillStyle = `rgba(9, 11, 18, ${(0.88 * focus).toFixed(3)})`;
            ctx.strokeStyle = hexToRgba(item.accent, 0.72 + focus * 0.28);
            ctx.lineWidth = 1.6 + focus * 0.5;
            ctx.shadowColor = item.accent;
            ctx.shadowBlur = 18 * focus;
            traceRoundRect(
              ctx,
              tx - pillW / 2,
              ty - pillH / 2,
              pillW,
              pillH,
              pillH / 2,
            );
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            ctx.shadowColor = item.accent;
            ctx.shadowBlur = 10 * focus;
            ctx.fillStyle = "#FFFFFF";
            ctx.fillText(badgeText, tx, ty + 0.5);
          } else {
            ctx.fillStyle =
              activeIdx >= 0
                ? hexToRgba(item.accent, 0.16)
                : hexToRgba(item.accent, 0.34);
            ctx.fillText(badgeText, tx, ty);
          }
          ctx.restore();
        }

        ctx.restore();
      });

      // 2. Razor-blade radial dividers
      spans.forEach((sp, i) => {
        const isActiveEdge =
          activeIdx >= 0 &&
          (i === activeIdx ||
            (i - 1 + items.length) % items.length === activeIdx);
        ctx.strokeStyle =
          isActiveEdge && items[activeIdx]
            ? hexToRgba(items[activeIdx].accent, 0.58)
            : "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = isActiveEdge ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(sp.start) * hubR, cy + Math.sin(sp.start) * hubR);
        ctx.lineTo(cx + Math.cos(sp.start) * maxR, cy + Math.sin(sp.start) * maxR);
        ctx.stroke();
      });

      // 3. Click / spotlight radial pulse wave
      if (st.warpPulse > 0.02) {
        const pr = hubR + (1 - st.warpPulse) * maxR * 0.52;
        const pulseAccent =
          activeIdx >= 0 && items[activeIdx]
            ? items[activeIdx].accent
            : "#B8FF3B";
        ctx.strokeStyle = hexToRgba(pulseAccent, st.warpPulse * 0.65);
        ctx.lineWidth = 2.6 * st.warpPulse;
        ctx.beginPath();
        ctx.arc(cx, cy, pr, 0, TAU);
        ctx.stroke();
      }

      // 4. Precision watch-bezel degree ticks + curved orbital labels + snapping dot
      const targetDot =
        activeIdx >= 0 && spans[activeIdx]
          ? spans[activeIdx].mid
          : st.rotation + Math.PI * 1.15;
      st.pointerDotAngle += shortestAngleDelta(st.pointerDotAngle, targetDot) * 0.14;

      drawPrecisionBezel(
        ctx,
        cx,
        cy,
        hubR,
        spans,
        items,
        st.sliceHighlights,
        activeIdx,
        st.rotation,
        st.pointerDotAngle,
        now,
        compact,
      );

      // 5. Center obsidian hub + smooth progress ring + living eye-tracking Devy Byte-Cat
      const targetEyeX = st.mouseInside
        ? Math.max(-1, Math.min(1, (st.mouseX - cx) / (w * 0.34)))
        : 0;
      const targetEyeY = st.mouseInside
        ? Math.max(-1, Math.min(1, (st.mouseY - cy) / (h * 0.34)))
        : 0;
      st.eyeLookX += (targetEyeX - st.eyeLookX) * 0.16;
      st.eyeLookY += (targetEyeY - st.eyeLookY) * 0.16;

      const activeItem = activeIdx >= 0 ? items[activeIdx] : null;
      const targetProgress = activeItem
        ? Math.max(0.06, activeItem.progress)
        : Math.max(0.12, overallProgressRef.current);
      st.animatedProgress += (targetProgress - st.animatedProgress) * 0.12;

      drawDevyCenterCore(
        ctx,
        cx,
        cy,
        hubR,
        activeItem ? activeItem.accent : "#6EE7B7",
        activeItem ? activeItem.mood : "happy",
        st.animatedProgress,
        st.eyeLookX,
        st.eyeLookY,
        now,
      );

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("keydown", onKeyDown);
      if (resizeObserver) resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      if (canvas.parentElement === hostEl) {
        hostEl.removeChild(canvas);
      }
    };
  }, [clearSliceLock, focusAndSpotlightSlice, openSliceRoadmap, syncFocused]);

  const activeSlice = focusedIdx >= 0 ? slices[focusedIdx] ?? null : null;
  const hubRadius = computeCompassHubRadius(stageDims.width, stageDims.height);
  const hubAccent = activeSlice ? activeSlice.accent : StudioColors.lime;
  const hubTitleText = activeSlice ? activeSlice.title : "Devy";
  const hubCtaText = activeSlice ? activeSlice.ctaLabel : idleCtaLabel;

  return (
    <View
      testID="home-radial-compass"
      accessibilityLabel="Devy 7-Slice Studio Compass"
      style={styles.frame}
    >
      <View style={styles.stageViewport}>
        {Platform.OS === "web" ? (
          <View ref={hostRef} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={styles.nativeBackdrop}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                lockedIdx >= 0
                  ? "Deselect compass section"
                  : "Devy Compass Center"
              }
              onPress={() => {
                if (lockedIdx >= 0) clearSliceLock();
              }}
              style={[styles.nativeCoreRing, { borderColor: hubAccent }]}
            >
              <StudioIcon name="devlearn_logo" size={66} />
            </Pressable>
          </View>
        )}

        {/* Center Hub Brand Wordmark + Launch CTA (cleanly perched below Devy) */}
        <View
          pointerEvents="box-none"
          style={[
            styles.centerOverlayLayer,
            { paddingBottom: isPhone ? 20 : 24 },
          ]}
        >
          <View
            pointerEvents="box-none"
            style={[
              styles.centerReadoutBox,
              {
                width: Math.max(178, Math.round(hubRadius * 1.66)),
                marginTop: Math.round(hubRadius * (isPhone ? 0.62 : 0.60)),
              },
            ]}
          >
            {lockedIdx >= 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Deselect compass section"
                onPress={clearSliceLock}
                style={({ pressed }) => [
                  styles.hubTitleBtn,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text
                  testID="compass-hub-title"
                  style={[
                    styles.hubSliceTitle,
                    isPhone && styles.hubSliceTitlePhone,
                    Platform.OS === "web"
                      ? ({
                          textShadow: `0 0 18px ${hexToRgba(hubAccent, 0.68)}, 0 2px 10px rgba(0, 0, 0, 0.9)`,
                        } as any)
                      : null,
                  ]}
                  numberOfLines={1}
                >
                  {hubTitleText}
                </Text>
                <View
                  style={[
                    styles.hubTitleUnderline,
                    { backgroundColor: hubAccent },
                  ]}
                />
              </Pressable>
            ) : (
              <Text
                testID="compass-hub-title"
                style={[
                  activeSlice ? styles.hubSliceTitle : styles.hubWordmark,
                  isPhone &&
                    (activeSlice
                      ? styles.hubSliceTitlePhone
                      : styles.hubWordmarkPhone),
                  activeSlice && Platform.OS === "web"
                    ? ({
                        textShadow: `0 0 18px ${hexToRgba(hubAccent, 0.68)}, 0 2px 10px rgba(0, 0, 0, 0.9)`,
                      } as any)
                    : null,
                ]}
                numberOfLines={1}
              >
                {hubTitleText}
              </Text>
            )}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                activeSlice
                  ? `Launch ${activeSlice.title}`
                  : `Launch ${idleCtaLabel}`
              }
              style={({ pressed }) => [
                styles.hubCtaBtn,
                isPhone && styles.hubCtaBtnPhone,
                {
                  backgroundColor: hubAccent,
                  ...(Platform.OS === "web"
                    ? ({
                        boxShadow: `0 0 24px ${hexToRgba(hubAccent, 0.45)}`,
                      } as any)
                    : {}),
                },
                pressed && { transform: [{ scale: 0.96 }] },
              ]}
              onPress={() => {
                playKeyClick();
                animRef.current.warpPulse = 1;
                if (activeSlice) {
                  onLaunchSlice(activeSlice);
                } else {
                  onLaunchIdleCta();
                }
              }}
            >
              <Text
                style={[
                  styles.hubCtaText,
                  isPhone && styles.hubCtaTextPhone,
                ]}
                numberOfLines={1}
              >
                {hubCtaText}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Sleek Floating Bottom Glass Dock (All 7 Destinations + Skill Map ↗) */}
        <View pointerEvents="box-none" style={styles.dockOuter}>
          <View style={styles.dockGlassBar}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dockScrollContent}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reset compass selection to Devy Home"
                style={({ pressed }) => [
                  styles.dockBrandBadge,
                  lockedIdx < 0 && styles.dockBrandBadgeIdle,
                  pressed && { opacity: 0.85 },
                ]}
                onPress={clearSliceLock}
              >
                <Text style={styles.dockBrandText}>D.</Text>
              </Pressable>

              {slices.map((slice, idx) => {
                const isSelected = focusedIdx === idx;
                return (
                  <Pressable
                    key={slice.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${slice.title}`}
                    style={({ pressed }) => [
                      styles.dockPill,
                      isSelected && {
                        borderColor: slice.accent,
                        borderWidth: 1.5,
                        backgroundColor: hexToRgba(slice.accent, 0.24),
                        ...(Platform.OS === "web"
                          ? ({
                              boxShadow: `0 0 16px ${hexToRgba(slice.accent, 0.36)}`,
                            } as any)
                          : {}),
                      },
                      pressed && { opacity: 0.85 },
                    ]}
                    onHoverIn={() => {
                      hoveredIdxRef.current = idx;
                      syncFocused(idx, lockedIdxRef.current);
                    }}
                    onHoverOut={() => {
                      hoveredIdxRef.current = -1;
                      syncFocused(-1, lockedIdxRef.current);
                    }}
                    onPress={() => handleDockSlicePress(idx)}
                  >
                    <View
                      style={[
                        styles.dockSliceDot,
                        { backgroundColor: slice.accent },
                      ]}
                    />
                    <Text
                      style={[
                        styles.dockPillText,
                        isSelected && {
                          color: "#FFFFFF",
                          fontWeight: "900",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {slice.dockLabel}
                    </Text>
                  </Pressable>
                );
              })}

              <View style={styles.dockDivider} />

              {onOpenLibrary ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open Tech Reading Library"
                  style={({ pressed }) => [
                    styles.dockLibraryBtn,
                    pressed && { transform: [{ scale: 0.96 }] },
                  ]}
                  onPress={() => {
                    playKeyClick();
                    onOpenLibrary();
                  }}
                >
                  <Text style={styles.dockLibraryText} numberOfLines={1}>
                    Library
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Skill Map Roadmap"
                style={({ pressed }) => [
                  styles.dockSkillMapBtn,
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
                onPress={() => {
                  playKeyClick();
                  onOpenSkillMap();
                }}
              >
                <Text style={styles.dockSkillMapText} numberOfLines={1}>
                  Skill Map ↗
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </View>
    </View>
  );
}

const createStyles = (_colors: StudioThemeColors) =>
  StyleSheet.create({
    frame: {
      flex: 1,
      width: "100%",
      height: "100%",
      backgroundColor: "#08090D",
      overflow: "hidden",
    },
    stageViewport: {
      flex: 1,
      position: "relative",
      width: "100%",
      height: "100%",
      overflow: "hidden",
      backgroundColor: "#08090D",
    },
    nativeBackdrop: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: "center",
      justifyContent: "center",
      paddingBottom: 92,
      backgroundColor: "#0B0D14",
    },
    nativeCoreRing: {
      width: 112,
      height: 112,
      borderRadius: 56,
      borderWidth: 2.5,
      backgroundColor: "#141824",
      alignItems: "center",
      justifyContent: "center",
    },
    centerOverlayLayer: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    centerReadoutBox: {
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 8,
    },
    hubWordmark: {
      color: "#F9F7F2",
      fontFamily: BrandWordmarkFont,
      fontSize: 40,
      lineHeight: 44,
      fontWeight: "800",
      letterSpacing: -1.4,
      textAlign: "center",
      ...Platform.select({
        web: {
          textShadow:
            "0 4px 28px rgba(184, 255, 59, 0.2), 0 2px 10px rgba(0, 0, 0, 0.65)",
        } as any,
        default: {},
      }),
    },
    hubWordmarkPhone: {
      fontSize: 30,
      lineHeight: 34,
      letterSpacing: -1.0,
    },
    hubTitleBtn: {
      alignItems: "center",
      justifyContent: "center",
      maxWidth: "100%",
      ...Platform.select({
        web: { cursor: "pointer", userSelect: "none" } as any,
        default: {},
      }),
    },
    hubTitleUnderline: {
      width: 34,
      height: 2.5,
      borderRadius: 999,
      marginTop: 4,
      opacity: 0.9,
    },
    hubSliceTitle: {
      color: "#FFFFFF",
      fontFamily: BrandWordmarkFont,
      fontSize: 22,
      lineHeight: 26,
      fontWeight: "800",
      letterSpacing: -0.4,
      textAlign: "center",
      ...Platform.select({
        web: {
          textShadow: "0 2px 14px rgba(0, 0, 0, 0.6)",
        } as any,
        default: {},
      }),
    },
    hubSliceTitlePhone: {
      fontSize: 16.5,
      lineHeight: 20,
    },
    hubCtaBtn: {
      marginTop: 12,
      paddingHorizontal: 15,
      paddingVertical: 8,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      maxWidth: "100%",
      ...Platform.select({
        web: { cursor: "pointer", userSelect: "none" } as any,
        default: {},
      }),
    },
    hubCtaBtnPhone: {
      marginTop: 7,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    hubCtaText: {
      color: "#0A0C10",
      fontFamily: MonoFont,
      fontSize: 10.5,
      lineHeight: 13,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.45,
    },
    hubCtaTextPhone: {
      fontSize: 9.5,
    },
    dockOuter: {
      position: "absolute",
      bottom: 14,
      left: 12,
      right: 12,
      zIndex: 20,
      alignItems: "center",
    },
    dockGlassBar: {
      maxWidth: "100%",
      borderRadius: 16,
      backgroundColor: "rgba(13, 15, 22, 0.80)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.12)",
      paddingHorizontal: 8,
      paddingVertical: 6,
      ...Platform.select({
        web: {
          backdropFilter: "blur(18px) saturate(140%)",
          WebkitBackdropFilter: "blur(18px) saturate(140%)",
          boxShadow:
            "0 16px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        } as any,
        default: {},
      }),
    },
    dockScrollContent: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    dockBrandBadge: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: "rgba(255, 255, 255, 0.08)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.12)",
      ...Platform.select({
        web: { cursor: "pointer", userSelect: "none" } as any,
        default: {},
      }),
    },
    dockBrandBadgeIdle: {
      backgroundColor: "rgba(184, 255, 59, 0.14)",
      borderColor: "rgba(184, 255, 59, 0.35)",
    },
    dockBrandText: {
      color: "#FFFFFF",
      fontFamily: MonoFont,
      fontSize: 11,
      lineHeight: 13,
      includeFontPadding: false,
      fontWeight: "900",
      letterSpacing: 0.5,
    },
    dockPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: "rgba(255, 255, 255, 0.05)",
      borderWidth: 1,
      borderColor: "rgba(255, 255, 255, 0.1)",
      ...Platform.select({
        web: { cursor: "pointer", userSelect: "none" } as any,
        default: {},
      }),
    },
    dockSliceDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    dockPillText: {
      color: "rgba(244, 240, 230, 0.88)",
      fontSize: 11.5,
      lineHeight: 14,
      includeFontPadding: false,
      fontWeight: "700",
    },
    dockDivider: {
      width: 1,
      height: 18,
      backgroundColor: "rgba(255, 255, 255, 0.12)",
      marginHorizontal: 2,
    },
    dockLibraryBtn: {
      paddingHorizontal: 11,
      paddingVertical: 6.5,
      borderRadius: 10,
      backgroundColor: "rgba(110, 231, 183, 0.16)",
      borderWidth: 1,
      borderColor: "rgba(110, 231, 183, 0.45)",
      ...Platform.select({
        web: { cursor: "pointer", userSelect: "none" } as any,
        default: {},
      }),
    },
    dockLibraryText: {
      color: "#6EE7B7",
      fontSize: 11.5,
      lineHeight: 14,
      includeFontPadding: false,
      fontWeight: "900",
    },
    dockSkillMapBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6.5,
      borderRadius: 10,
      backgroundColor: StudioColors.yellow,
      ...Platform.select({
        web: { cursor: "pointer", userSelect: "none" } as any,
        default: {},
      }),
    },
    dockSkillMapText: {
      color: "#111217",
      fontSize: 11.5,
      lineHeight: 14,
      includeFontPadding: false,
      fontWeight: "900",
    },
  });
