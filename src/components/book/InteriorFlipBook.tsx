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
  getSettings: () => { usePortrait: boolean; minWidth: number };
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

    try {
      const settings = flip.getSettings();
      settings.usePortrait = spreadBounds.isPortrait;
      settings.minWidth = spreadBounds.isPortrait ? 2000 : 120;
      flip.update();
      setIsPortraitMode(flip.getOrientation() === "portrait");
      syncScaleFromFlipBook();
    } catch {
      // Ignore if flip instance is mid-teardown
    }
  }, [spreadBounds, setIsPortraitMode, syncScaleFromFlipBook]);

  // Observe container resizes
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      const flip = flipBookRef.current?.pageFlip?.();
      if (!flip) return;
      try {
        flip.update();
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
      style={{
        left: `${spreadBounds.left}px`,
        top: `${spreadBounds.top}px`,
        width: `${spreadBounds.width}px`,
        height: `${spreadBounds.height}px`,
      }}
      className={`fixed z-20 transition-opacity duration-200 ${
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
        minWidth={spreadBounds.isPortrait ? 2000 : 120}
        maxWidth={1000}
        minHeight={300}
        maxHeight={1460}
        drawShadow={true}
        flippingTime={FLIP_DURATION_MS}
        usePortrait={spreadBounds.isPortrait}
        startZIndex={10}
        autoSize={false}
        maxShadowOpacity={0.45}
        showCover={false}
        mobileScrollSupport={false}
        clickEventForward={true}
        useMouseEvents={true}
        swipeDistance={30}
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
