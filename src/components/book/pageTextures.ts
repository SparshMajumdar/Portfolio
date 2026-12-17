import * as THREE from "three";
import { resumeData } from "@/data/resumeData";

/**
 * Procedural CanvasTexture generator for the 3D cover-opening reveal pages (Spread 0).
 * Matched 1:1 to ResumePages.tsx so the transition from 3D cover swing to HTMLFlipBook is seamless.
 */

const CANVAS_WIDTH = 1536;
const CANVAS_HEIGHT = 2240;

function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.innerWidth < 768 ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  );
}

let paperNoisePatternCache: CanvasPattern | null = null;

function applyPaperGrainNoise(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opacity: number = 0.025
) {
  if (!paperNoisePatternCache && typeof document !== "undefined") {
    const size = 128;
    const nCanvas = document.createElement("canvas");
    nCanvas.width = size;
    nCanvas.height = size;
    const nCtx = nCanvas.getContext("2d");
    if (nCtx) {
      const imgData = nCtx.createImageData(size, size);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const val = Math.floor(Math.random() * 255);
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
        data[i + 3] = 255;
      }
      nCtx.putImageData(imgData, 0, 0);
      paperNoisePatternCache = ctx.createPattern(nCanvas, "repeat");
    }
  }

  if (paperNoisePatternCache) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = paperNoisePatternCache;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

function drawPaperBackground(ctx: CanvasRenderingContext2D, isLeftPage: boolean) {
  const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (isLeftPage) {
    grad.addColorStop(0, "#F3EDE0");
    grad.addColorStop(0.7, "#EDE5D5");
    grad.addColorStop(1, "#E2D7C3");
  } else {
    grad.addColorStop(0, "#E2D7C3");
    grad.addColorStop(0.3, "#EDE5D5");
    grad.addColorStop(1, "#F3EDE0");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  applyPaperGrainNoise(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, 0.025);

  if (isLeftPage) {
    const spineShadow = ctx.createLinearGradient(CANVAS_WIDTH - 140, 0, CANVAS_WIDTH, 0);
    spineShadow.addColorStop(0, "rgba(50, 40, 30, 0.0)");
    spineShadow.addColorStop(0.7, "rgba(50, 40, 30, 0.12)");
    spineShadow.addColorStop(1, "rgba(50, 40, 30, 0.32)");
    ctx.fillStyle = spineShadow;
    ctx.fillRect(CANVAS_WIDTH - 140, 0, 140, CANVAS_HEIGHT);

    const outerVignette = ctx.createLinearGradient(0, 0, 50, 0);
    outerVignette.addColorStop(0, "rgba(50, 40, 30, 0.08)");
    outerVignette.addColorStop(1, "rgba(50, 40, 30, 0.0)");
    ctx.fillStyle = outerVignette;
    ctx.fillRect(0, 0, 50, CANVAS_HEIGHT);
  } else {
    const spineShadow = ctx.createLinearGradient(0, 0, 140, 0);
    spineShadow.addColorStop(0, "rgba(50, 40, 30, 0.32)");
    spineShadow.addColorStop(0.3, "rgba(50, 40, 30, 0.12)");
    spineShadow.addColorStop(1, "rgba(50, 40, 30, 0.0)");
    ctx.fillStyle = spineShadow;
    ctx.fillRect(0, 0, 140, CANVAS_HEIGHT);

    const outerVignette = ctx.createLinearGradient(CANVAS_WIDTH - 50, 0, CANVAS_WIDTH, 0);
    outerVignette.addColorStop(0, "rgba(50, 40, 30, 0.0)");
    outerVignette.addColorStop(1, "rgba(50, 40, 30, 0.08)");
    ctx.fillStyle = outerVignette;
    ctx.fillRect(CANVAS_WIDTH - 50, 0, 50, CANVAS_HEIGHT);
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  if (!text) return startY;
  const paragraphs = text.split("\n");
  let y = startY;

  for (let p = 0; p < paragraphs.length; p++) {
    const words = paragraphs[p].split(" ");
    let line = "";

    for (let i = 0; i < words.length; i++) {
      const testLine = line ? line + " " + words[i] : words[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && line.length > 0) {
        ctx.fillText(line.trim(), x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.length > 0) {
      ctx.fillText(line.trim(), x, y);
      y += lineHeight;
    }
  }
  return y;
}

function renderSpread0Left(ctx: CanvasRenderingContext2D) {
  drawPaperBackground(ctx, true);
  const padLeft = 132;
  const padRight = 170;
  const contentW = CANVAS_WIDTH - padLeft - padRight;

  const cx = padLeft + contentW / 2;
  const cy = CANVAS_HEIGHT / 2;
  const boxW = 653;
  const boxH = 538;

  ctx.strokeStyle = "#DDD5C7";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);

  ctx.strokeStyle = "#EAE2D4";
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - (boxW - 44) / 2, cy - (boxH - 44) / 2, boxW - 44, boxH - 44);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = "600 30px 'JetBrains Mono', monospace";
  ctx.letterSpacing = "7px";
  ctx.fillStyle = "#8C8275";
  ctx.fillText("EX LIBRIS", cx, cy - 140);

  ctx.font = "italic 400 63px 'Playfair Display', Georgia, serif";
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "#2E2A25";
  ctx.fillText("Sparsh Majumdar", cx, cy - 28);

  ctx.font = "400 36px 'Inter', sans-serif";
  ctx.fillStyle = "#6E665A";
  ctx.fillText("Edition 2026", cx, cy + 56);

  ctx.fillStyle = "#B3A898";
  ctx.font = "33px 'Playfair Display', serif";
  ctx.fillText("✦", cx, cy + 150);
}

function renderSpread0Right(ctx: CanvasRenderingContext2D) {
  drawPaperBackground(ctx, false);
  const padLeft = 170;
  const padRight = 132;
  const contentW = CANVAS_WIDTH - padLeft - padRight;
  const centerX = padLeft + contentW / 2;
  const midY = CANVAS_HEIGHT / 2 - 40;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = "600 36px 'JetBrains Mono', monospace";
  ctx.letterSpacing = "12px";
  ctx.fillStyle = "#A85324";
  ctx.fillText("A U T H O R", centerX, midY - 260);

  ctx.strokeStyle = "#A85324";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX - 52, midY - 205);
  ctx.lineTo(centerX + 52, midY - 205);
  ctx.stroke();

  ctx.font = "700 98px 'Playfair Display', Georgia, serif";
  ctx.letterSpacing = "3px";
  ctx.fillStyle = "#161412";
  ctx.fillText("SPARSH", centerX, midY - 95);
  ctx.fillText("MAJUMDAR", centerX, midY + 15);

  ctx.font = "400 44px 'Inter', sans-serif";
  ctx.letterSpacing = "1px";
  ctx.fillStyle = "#5E564B";
  ctx.fillText(resumeData.author.tagline, centerX, midY + 125);

  ctx.fillStyle = "#C2B7A6";
  ctx.font = "36px 'Playfair Display', serif";
  ctx.fillText("✦   ◆   ✦", centerX, midY + 225);

  ctx.font = "italic 400 48px 'Playfair Display', Georgia, serif";
  ctx.fillStyle = "#332F2A";
  ctx.textBaseline = "top";
  wrapText(ctx, resumeData.author.quote, centerX, midY + 295, contentW - 140, 68);

  ctx.font = "600 33px 'Playfair Display', Georgia, serif";
  ctx.fillStyle = "#7A7266";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("— 1 —", centerX, CANVAS_HEIGHT - 92);
}

export function createLeftPageTexture(spreadIndex: number): THREE.CanvasTexture | null {
  if (typeof window === "undefined") return null;

  const mobile = isMobileDevice();
  const canvas = document.createElement("canvas");
  canvas.width = mobile ? 1024 : CANVAS_WIDTH;
  canvas.height = mobile ? 1493 : CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const scale = canvas.width / CANVAS_WIDTH;
  ctx.scale(scale, scale);

  if (spreadIndex === 0) {
    renderSpread0Left(ctx);
  } else {
    drawPaperBackground(ctx, true);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

export function createRightPageTexture(spreadIndex: number): THREE.CanvasTexture | null {
  if (typeof window === "undefined") return null;

  const mobile = isMobileDevice();
  const canvas = document.createElement("canvas");
  canvas.width = mobile ? 1024 : CANVAS_WIDTH;
  canvas.height = mobile ? 1493 : CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const scale = canvas.width / CANVAS_WIDTH;
  ctx.scale(scale, scale);

  if (spreadIndex === 0) {
    renderSpread0Right(ctx);
  } else {
    drawPaperBackground(ctx, false);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}
