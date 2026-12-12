"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { audioManager } from "@/lib/audioManager";

export interface SpreadBounds {
  left: number;
  top: number;
  width: number;
  height: number;
  isPortrait: boolean;
}

export interface FlipController {
  flipNext: () => void;
  flipPrev: () => void;
  flipToPage: (pageIndex: number) => void;
}

interface BookContextType {
  isBookOpen: boolean;
  isCoverReady: boolean;
  currentPage: number;
  totalPages: number;
  currentSpread: number;
  totalSpreads: number;
  isPortraitMode: boolean;
  spreadBounds: SpreadBounds | null;
  isMuted: boolean;
  openBook: () => void;
  closeBook: () => void;
  toggleOpen: () => void;
  nextPage: () => void;
  prevPage: () => void;
  goToPage: (pageIndex: number) => void;
  goToSpread: (spreadIndex: number) => void;
  syncCurrentPage: (pageIndex: number) => void;
  setCoverReady: (ready: boolean) => void;
  setSpreadBounds: (bounds: SpreadBounds) => void;
  setIsPortraitMode: (portrait: boolean) => void;
  registerFlipController: (controller: FlipController | null) => void;
  toggleMute: () => void;
}

const TOTAL_SPREADS = 9;
const TOTAL_PAGES = TOTAL_SPREADS * 2; // 18 pages (0 to 17)

const BookContext = createContext<BookContextType | undefined>(undefined);

export function BookProvider({ children }: { children: React.ReactNode }) {
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isCoverReady, setIsCoverReady] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPortraitMode, setIsPortraitMode] = useState(false);
  const [spreadBounds, setSpreadBoundsState] = useState<SpreadBounds | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const flipControllerRef = useRef<FlipController | null>(null);
  const isBookOpenRef = useRef(isBookOpen);
  isBookOpenRef.current = isBookOpen;

  const isCoverReadyRef = useRef(isCoverReady);
  isCoverReadyRef.current = isCoverReady;

  const isPortraitRef = useRef(isPortraitMode);
  isPortraitRef.current = isPortraitMode;

  const currentSpread = Math.floor(currentPage / 2);

  useEffect(() => {
    setIsMuted(audioManager.getIsMuted());
  }, []);

  const registerFlipController = useCallback((controller: FlipController | null) => {
    flipControllerRef.current = controller;
  }, []);

  const setCoverReady = useCallback((ready: boolean) => {
    setIsCoverReady(ready);
  }, []);

  const setSpreadBounds = useCallback((bounds: SpreadBounds) => {
    setSpreadBoundsState((prev) => {
      if (
        prev &&
        Math.abs(prev.left - bounds.left) < 0.5 &&
        Math.abs(prev.top - bounds.top) < 0.5 &&
        Math.abs(prev.width - bounds.width) < 0.5 &&
        Math.abs(prev.height - bounds.height) < 0.5 &&
        prev.isPortrait === bounds.isPortrait
      ) {
        return prev;
      }
      return bounds;
    });
  }, []);

  const syncCurrentPage = useCallback((pageIndex: number) => {
    if (pageIndex >= 0 && pageIndex < TOTAL_PAGES) {
      setCurrentPage(pageIndex);
    }
  }, []);

  const openBook = useCallback(() => {
    if (isBookOpenRef.current) return;
    setIsCoverReady(false);
    setIsBookOpen(true);
    audioManager.playBookOpen();
  }, []);

  const closeBook = useCallback(() => {
    if (!isBookOpenRef.current) return;
    setIsCoverReady(false);
    setIsBookOpen(false);
    audioManager.playBookClose();
  }, []);

  const toggleOpen = useCallback(() => {
    if (isBookOpenRef.current) {
      closeBook();
    } else {
      openBook();
    }
  }, [closeBook, openBook]);

  const nextPage = useCallback(() => {
    if (!isBookOpenRef.current) return;
    if (flipControllerRef.current && isCoverReadyRef.current) {
      flipControllerRef.current.flipNext();
      return;
    }
    setCurrentPage((prev) => {
      if (isPortraitRef.current) {
        return prev < TOTAL_PAGES - 1 ? prev + 1 : prev;
      }
      const nextSpread = Math.floor(prev / 2) + 1;
      return nextSpread < TOTAL_SPREADS ? nextSpread * 2 : prev;
    });
  }, []);

  const prevPage = useCallback(() => {
    if (!isBookOpenRef.current) return;
    if (flipControllerRef.current && isCoverReadyRef.current) {
      flipControllerRef.current.flipPrev();
      return;
    }
    setCurrentPage((prev) => {
      if (isPortraitRef.current) {
        return prev > 0 ? prev - 1 : prev;
      }
      const prevSpread = Math.floor(prev / 2) - 1;
      return prevSpread >= 0 ? prevSpread * 2 : prev;
    });
  }, []);

  const goToPage = useCallback((pageIndex: number) => {
    if (pageIndex < 0 || pageIndex >= TOTAL_PAGES) return;
    if (!isBookOpenRef.current) {
      setCurrentPage(pageIndex);
      setIsCoverReady(false);
      setIsBookOpen(true);
      audioManager.playBookOpen();
      return;
    }
    if (flipControllerRef.current && isCoverReadyRef.current) {
      flipControllerRef.current.flipToPage(pageIndex);
      return;
    }
    setCurrentPage(pageIndex);
  }, []);

  const goToSpread = useCallback(
    (spreadIndex: number) => {
      if (spreadIndex < 0 || spreadIndex >= TOTAL_SPREADS) return;
      goToPage(spreadIndex * 2);
    },
    [goToPage]
  );

  const toggleMute = useCallback(() => {
    const newMuted = audioManager.toggleMute();
    setIsMuted(newMuted);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }

      if (!isBookOpenRef.current) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeBook();
      } else if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        nextPage();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prevPage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextPage, prevPage, closeBook]);

  return (
    <BookContext.Provider
      value={{
        isBookOpen,
        isCoverReady,
        currentPage,
        totalPages: TOTAL_PAGES,
        currentSpread,
        totalSpreads: TOTAL_SPREADS,
        isPortraitMode,
        spreadBounds,
        isMuted,
        openBook,
        closeBook,
        toggleOpen,
        nextPage,
        prevPage,
        goToPage,
        goToSpread,
        syncCurrentPage,
        setCoverReady,
        setSpreadBounds,
        setIsPortraitMode,
        registerFlipController,
        toggleMute,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

export function useBook() {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error("useBook must be used within a BookProvider");
  }
  return context;
}
