"use client";

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import HTMLFlipBook from "react-pageflip";
import { useBook, type SpreadBounds } from "@/context/BookContext";
import { audioManager } from "@/lib/audioManager";
import {
  buildResumePageElements,
  LOGICAL_PAGE_HEIGHT,
  LOGICAL_PAGE_WIDTH,
} from "./ResumePages";

interface PageFlipInstance {
  getBoundsRect: () => { pageWidth: number; width: number; height: number } | null;
  getPageCount: () => number;
  getCurrentPageIndex: () => number;
  getOrientation: () => "portrait" | "landscape";
  getState: () => string;
  getSettings: () => {
    usePortrait: boolean;
    minWidth: number;
    maxWidth: number;
  };
  getRender: () => { finishAnimation: () => void };
  flipNext: (corner?: "top" | "bottom") => void;
  flipPrev: (corner?: "top" | "bottom") => void;
  flip: (page: number, corner?: "top" | "bottom") => void;
  update: () => void;
  off: (event: string) => void;
  getUI: () => { destroy: () => void } | undefined;
}

interface FlipBookHandle {
  pageFlip: () => PageFlipInstance | undefined;
}

const FLIP_DURATION_MS = 620;

interface FlipBookCanvasProps {
  spreadBounds: SpreadBounds;
  initialPage: number;
}

function FlipBookCanvas({ spreadBounds, initialPage }: FlipBookCanvasProps) {
  const { syncCurrentPage, setIsPortraitMode, registerFlipController } = useBook();

  const flipBookRef = useRef<FlipBookHandle | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const initialPageRef = useRef<number>(initialPage);
  const isFlippingRef = useRef<boolean>(false);
  const flipLockTimerRef = useRef<number | null>(null);
  const wasUserFoldRef = useRef<boolean>(false);
  const playedSoundForTurnRef = useRef<boolean>(false);
  const lastSizeRef = useRef<{ width: number; height: number; isPortrait: boolean }>({
    width: Math.round(spreadBounds.width),
    height: Math.round(spreadBounds.height),
    isPortrait: spreadBounds.isPortrait,
  });
  const touchGestureRef = useRef<{
    x: number;
    y: number;
    time: number;
    ignored: boolean;
  } | null>(null);

  const portraitMinWidth = useMemo(
    () =>
      spreadBounds.isPortrait
        ? Math.max(120, Math.floor(spreadBounds.width * 0.6))
        : 120,
    [spreadBounds.isPortrait, spreadBounds.width]
  );

  const [visible, setVisible] = useState(false);
  const [pageScale, setPageScale] = useState<number>(() => {
    const targetPageW = spreadBounds.isPortrait ? spreadBounds.width : spreadBounds.width / 2;
    return targetPageW > 0 ? targetPageW / LOGICAL_PAGE_WIDTH : 0.8;
  });

  const clearFlipLock = useCallback(() => {
    if (flipLockTimerRef.current !== null) {
      window.clearTimeout(flipLockTimerRef.current);
      flipLockTimerRef.current = null;
    }
    isFlippingRef.current = false;
  }, []);

  const acquireFlipLock = useCallback(() => {
    clearFlipLock();
    isFlippingRef.current = true;
    flipLockTimerRef.current = window.setTimeout(() => {
      isFlippingRef.current = false;
      flipLockTimerRef.current = null;
    }, FLIP_DURATION_MS + 180);
  }, [clearFlipLock]);

  const syncScaleFromFlipBook = useCallback(() => {
    const flip = flipBookRef.current?.pageFlip?.();
    if (flip) {
      try {
        const rect = flip.getBoundsRect();
        if (rect && rect.pageWidth > 0) {
          setPageScale(rect.pageWidth / LOGICAL_PAGE_WIDTH);
          return;
        }
      } catch {
        // Fallback to spreadBounds below
      }
    }
    const targetPageW = spreadBounds.isPortrait ? spreadBounds.width : spreadBounds.width / 2;
    if (targetPageW > 0) {
      setPageScale(targetPageW / LOGICAL_PAGE_WIDTH);
    }
  }, [spreadBounds]);

  // Smooth fade-in once mounted after cover opens
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Register navigation controller with BookContext
  useEffect(() => {
    const controller = {
      flipNext: () => {
        const flip = flipBookRef.current?.pageFlip?.();
        if (!flip || isFlippingRef.current) return;
        const total = flip.getPageCount();
        const cur = flip.getCurrentPageIndex();
        const orientation = flip.getOrientation();
        if (orientation === "landscape") {
          if (cur >= total - 2) return;
        } else if (cur >= total - 1) {
          return;
        }
        acquireFlipLock();
        flip.flipNext("top");
      },
      flipPrev: () => {
        const flip = flipBookRef.current?.pageFlip?.();
        if (!flip || isFlippingRef.current) return;
        const cur = flip.getCurrentPageIndex();
        if (cur <= 0) return;
        acquireFlipLock();
        flip.flipPrev("top");
      },
      flipToPage: (targetPage: number) => {
        const flip = flipBookRef.current?.pageFlip?.();
        if (!flip || isFlippingRef.current) return;
        const total = flip.getPageCount();
        if (targetPage < 0 || targetPage >= total) return;

        const cur = flip.getCurrentPageIndex();
        const orientation = flip.getOrientation();
        if (orientation === "landscape") {
          if (Math.floor(cur / 2) === Math.floor(targetPage / 2)) return;
        } else if (cur === targetPage) {
          return;
        }

        acquireFlipLock();
        flip.flip(targetPage, "top");
      },
    };

    registerFlipController(controller);
    return () => registerFlipController(null);
  }, [registerFlipController, acquireFlipLock]);

  // Update PageFlip dimensions & orientation cleanly when spreadBounds changes
  useEffect(() => {
    const flip = flipBookRef.current?.pageFlip?.();
    if (!flip) {
      const targetPageW = spreadBounds.isPortrait ? spreadBounds.width : spreadBounds.width / 2;
      if (targetPageW > 0) setPageScale(targetPageW / LOGICAL_PAGE_WIDTH);
      return;
    }

    const nextW = Math.round(spreadBounds.width);
    const nextH = Math.round(spreadBounds.height);
    const prev = lastSizeRef.current;
    const changed =
      Math.abs(prev.width - nextW) > 2 ||
      Math.abs(prev.height - nextH) > 2 ||
      prev.isPortrait !== spreadBounds.isPortrait;

    if (!changed) return;
    lastSizeRef.current = { width: nextW, height: nextH, isPortrait: spreadBounds.isPortrait };

    try {
      const settings = flip.getSettings();
      settings.usePortrait = spreadBounds.isPortrait;
      settings.minWidth = portraitMinWidth;
      settings.maxWidth = Math.max(1000, portraitMinWidth);
      if (flip.getState() === "read") {
        flip.update();
      }
      setIsPortraitMode(flip.getOrientation() === "portrait");
      syncScaleFromFlipBook();
    } catch {
      // Ignore if flip instance is mid-teardown
    }
  }, [spreadBounds, portraitMinWidth, setIsPortraitMode, syncScaleFromFlipBook]);

  // Observe container resizes (only update when size actually changed and book is idle)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      const prev = lastSizeRef.current;
      if (Math.abs(prev.width - w) <= 2 && Math.abs(prev.height - h) <= 2) {
        return;
      }
      lastSizeRef.current = { ...prev, width: w, height: h };

      const flip = flipBookRef.current?.pageFlip?.();
      if (!flip) return;
      try {
        if (flip.getState() === "read") {
          flip.update();
        }
        syncScaleFromFlipBook();
      } catch {
        // Ignore
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [syncScaleFromFlipBook]);

  // Clean up PageFlip listeners and UI elements on unmount
  useEffect(() => {
    const handle = flipBookRef.current;
    return () => {
      clearFlipLock();
      const flip = handle?.pageFlip?.();
      if (flip) {
        try {
          flip.off("flip");
          flip.off("changeOrientation");
          flip.off("changeState");
          flip.off("init");
          flip.off("update");
          flip.getUI()?.destroy();
        } catch {
          // Safe teardown fallback
        }
      }
    };
  }, [clearFlipLock]);

  const handleSelectSpread = useCallback(
    (spreadIndex: number) => {
      const flip = flipBookRef.current?.pageFlip?.();
      if (!flip || isFlippingRef.current) return;
      const targetPage = spreadIndex * 2;
      const cur = flip.getCurrentPageIndex();
      const orientation = flip.getOrientation();
      if (orientation === "landscape") {
        if (Math.floor(cur / 2) === spreadIndex) return;
      } else if (cur === targetPage) {
        return;
      }
      acquireFlipLock();
      flip.flip(targetPage, "top");
    },
    [acquireFlipLock]
  );

  // Mobile medium-speed swipe support (complements PageFlip's 250ms fast-swipe detector and tap)
  const handleTouchStartCapture = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.changedTouches.length === 0) return;
    const target = e.target as HTMLElement | null;
    const ignored = Boolean(target?.closest("a, button"));
    const t = e.changedTouches[0];
    touchGestureRef.current = {
      x: t.clientX,
      y: t.clientY,
      time: Date.now(),
      ignored,
    };
  }, []);

  const handleTouchEndCapture = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchGestureRef.current;
      touchGestureRef.current = null;
      if (!start || start.ignored || e.changedTouches.length === 0) return;

      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const elapsed = Date.now() - start.time;

      // PageFlip already handles fast swipes (< 250ms). Handle deliberate swipes >= 240ms here.
      if (
        elapsed >= 240 &&
        elapsed < 750 &&
        Math.abs(dx) > 42 &&
        Math.abs(dx) > Math.abs(dy) * 1.35
      ) {
        const flip = flipBookRef.current?.pageFlip?.();
        if (!flip || isFlippingRef.current) return;

        const cur = flip.getCurrentPageIndex();
        const total = flip.getPageCount();
        const isLandscape = flip.getOrientation() === "landscape";

        if (dx < 0) {
          const canGoNext = isLandscape ? cur < total - 2 : cur < total - 1;
          if (!canGoNext) return;
          requestAnimationFrame(() => {
            if (isFlippingRef.current) return;
            try {
              flip.getRender()?.finishAnimation();
            } catch {
              // Ignore
            }
            acquireFlipLock();
            flip.flipNext("top");
          });
        } else {
          if (cur <= 0) return;
          requestAnimationFrame(() => {
            if (isFlippingRef.current) return;
            try {
              flip.getRender()?.finishAnimation();
            } catch {
              // Ignore
            }
            acquireFlipLock();
            flip.flipPrev("top");
          });
        }
      }
    },
    [acquireFlipLock]
  );

  const pageElements = useMemo(
    () =>
      buildResumePageElements({
        scale: pageScale,
        onSelectSpread: handleSelectSpread,
      }),
    [pageScale, handleSelectSpread]
  );

  const handleInit = useCallback(
    (e: { data: { page: number; mode: "portrait" | "landscape" } }) => {
      if (e?.data?.mode) {
        setIsPortraitMode(e.data.mode === "portrait");
      }
      if (typeof e?.data?.page === "number") {
        syncCurrentPage(e.data.page);
      }
      syncScaleFromFlipBook();
    },
    [setIsPortraitMode, syncCurrentPage, syncScaleFromFlipBook]
  );

  const handleFlip = useCallback(
    (e: { data: number }) => {
      if (wasUserFoldRef.current && !playedSoundForTurnRef.current) {
        audioManager.playPageFlip();
      }
      wasUserFoldRef.current = false;
      playedSoundForTurnRef.current = false;
      clearFlipLock();
      if (typeof e?.data === "number") {
        syncCurrentPage(e.data);
      }
    },
    [clearFlipLock, syncCurrentPage]
  );

  const handleChangeState = useCallback(
    (e: { data: string }) => {
      const state = e?.data;
      if (state === "flipping") {
        acquireFlipLock();
        if (!playedSoundForTurnRef.current) {
          audioManager.playPageFlip();
          playedSoundForTurnRef.current = true;
        }
      } else if (state === "user_fold") {
        wasUserFoldRef.current = true;
        playedSoundForTurnRef.current = false;
      } else if (state === "read") {
        wasUserFoldRef.current = false;
        playedSoundForTurnRef.current = false;
        clearFlipLock();
      }
    },
    [acquireFlipLock, clearFlipLock]
  );

  const handleChangeOrientation = useCallback(
    (e: { data: "portrait" | "landscape" }) => {
      setIsPortraitMode(e?.data === "portrait");
      syncScaleFromFlipBook();
    },
    [setIsPortraitMode, syncScaleFromFlipBook]
  );

  return (
    <div
      ref={containerRef}
      onTouchStartCapture={handleTouchStartCapture}
      onTouchEndCapture={handleTouchEndCapture}
      style={{
        left: `${spreadBounds.left}px`,
        top: `${spreadBounds.top}px`,
        width: `${spreadBounds.width}px`,
        height: `${spreadBounds.height}px`,
      }}
      className={`fixed z-20 touch-none transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <HTMLFlipBook
        ref={flipBookRef}
        className="w-full h-full"
        style={{ width: "100%", height: "100%" }}
        startPage={initialPageRef.current}
        size="stretch"
        width={LOGICAL_PAGE_WIDTH}
        height={LOGICAL_PAGE_HEIGHT}
        minWidth={portraitMinWidth}
        maxWidth={Math.max(1000, portraitMinWidth)}
        minHeight={280}
        maxHeight={1460}
        drawShadow={true}
        flippingTime={FLIP_DURATION_MS}
        usePortrait={spreadBounds.isPortrait}
        startZIndex={10}
        autoSize={false}
        maxShadowOpacity={0.45}
        showCover={false}
        mobileScrollSupport={true}
        clickEventForward={true}
        useMouseEvents={true}
        swipeDistance={25}
        showPageCorners={true}
        disableFlipByClick={false}
        onInit={handleInit}
        onFlip={handleFlip}
        onChangeState={handleChangeState}
        onChangeOrientation={handleChangeOrientation}
      >
        {pageElements}
      </HTMLFlipBook>

      {/* Subtle central spine gutter shadow overlay in 2-page spread mode */}
      {!spreadBounds.isPortrait ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-5 z-30"
          style={{
            background:
              "linear-gradient(to right, rgba(40,30,20,0) 0%, rgba(40,30,20,0.14) 45%, rgba(25,18,12,0.22) 50%, rgba(40,30,20,0.14) 55%, rgba(40,30,20,0) 100%)",
          }}
        />
      ) : null}
    </div>
  );
}

export default function InteriorFlipBook() {
  const { isBookOpen, isCoverReady, currentPage, spreadBounds } = useBook();

  if (!isBookOpen || !isCoverReady || !spreadBounds) {
    return null;
  }

  return <FlipBookCanvas spreadBounds={spreadBounds} initialPage={currentPage} />;
}
