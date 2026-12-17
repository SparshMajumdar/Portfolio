"use client";

import React from "react";
import { resumeData } from "@/data/resumeData";

export const LOGICAL_PAGE_WIDTH = 560;
export const LOGICAL_PAGE_HEIGHT = 818;

interface PageWrapperProps {
  side: "left" | "right";
  scale: number;
  pageNumber?: number;
  runningHeader?: string;
  children: React.ReactNode;
}

const PageShell = React.forwardRef<HTMLDivElement, PageWrapperProps>(
  ({ side, scale, pageNumber, runningHeader, children }, ref) => {
    const isLeft = side === "left";

    return (
      <div
        ref={ref}
        className="relative w-full h-full overflow-hidden select-none bg-[#EDE5D5]"
        data-density="soft"
      >
        {/* Scaled canonical editorial page canvas (560x818) */}
        <div
          style={{
            width: `${LOGICAL_PAGE_WIDTH}px`,
            height: `${LOGICAL_PAGE_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            background: isLeft
              ? "linear-gradient(135deg, #F3EDE0 0%, #EDE5D5 70%, #E2D7C3 100%)"
              : "linear-gradient(135deg, #E2D7C3 0%, #EDE5D5 30%, #F3EDE0 100%)",
          }}
          className="relative flex flex-col justify-between text-[#181614]"
        >
          {/* Subtle paper grain texture */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-[0.03]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 128 128' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            }}
          />

          {/* Center Spine Crease Fold Shadow */}
          {isLeft ? (
            <>
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 bottom-0 w-[48px] pointer-events-none z-20"
                style={{
                  background:
                    "linear-gradient(to right, rgba(50,40,30,0) 0%, rgba(50,40,30,0.11) 70%, rgba(50,40,30,0.30) 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 bottom-0 w-[16px] pointer-events-none z-20"
                style={{
                  background:
                    "linear-gradient(to right, rgba(50,40,30,0.08) 0%, rgba(50,40,30,0) 100%)",
                }}
              />
            </>
          ) : (
            <>
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 bottom-0 w-[48px] pointer-events-none z-20"
                style={{
                  background:
                    "linear-gradient(to right, rgba(50,40,30,0.30) 0%, rgba(50,40,30,0.11) 30%, rgba(50,40,30,0) 100%)",
                }}
              />
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 bottom-0 w-[16px] pointer-events-none z-20"
                style={{
                  background:
                    "linear-gradient(to right, rgba(50,40,30,0) 0%, rgba(50,40,30,0.08) 100%)",
                }}
              />
            </>
          )}

          {/* Main editorial content box */}
          <div
            className="relative z-10 flex flex-col h-full"
            style={{
              paddingTop: "38px",
              paddingBottom: "30px",
              paddingLeft: isLeft ? "48px" : "62px",
              paddingRight: isLeft ? "62px" : "48px",
            }}
          >
            {/* Running Header */}
            {runningHeader ? (
              <div className="mb-3.5 shrink-0">
                <div className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#8C8275] uppercase">
                  {runningHeader}
                </div>
                <div className="mt-2 h-[1px] w-full bg-[#D8D0C3]" />
              </div>
            ) : null}

            {/* Page Body */}
            <div className="flex-1 flex flex-col min-h-0">{children}</div>

            {/* Bottom Page Number */}
            {typeof pageNumber === "number" ? (
              <div className="pt-2 shrink-0 text-center font-serif text-[12px] font-semibold text-[#7A7266]">
                — {pageNumber} —
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }
);
PageShell.displayName = "PageShell";

interface ChapterTitleContentProps {
  chapterNumber: string;
  title: string;
  subtitle: string;
}

function ChapterTitleContent({ chapterNumber, title, subtitle }: ChapterTitleContentProps) {
  return (
    <div className="flex-1 flex flex-col justify-between py-5">
      <div />
      <div className="my-auto">
        <div className="font-mono text-[13px] font-semibold tracking-[0.22em] text-[#A85324] uppercase">
          {chapterNumber}
        </div>
        <div className="mt-3 mb-5 h-[2.5px] w-[46px] bg-[#A85324]" />
        <h2 className="font-serif text-[38px] font-bold leading-[1.12] tracking-[0.01em] text-[#181614] whitespace-pre-line">
          {title}
        </h2>
        <p className="mt-4 font-serif italic text-[18.5px] leading-[1.42] text-[#4A453E]">
          {subtitle}
        </p>
      </div>
      <div className="text-center font-serif text-[14px] tracking-[0.25em] text-[#B3A898] pb-6">
        ✦ &nbsp; ◆ &nbsp; ✦
      </div>
    </div>
  );
}

function stopFlipPropagation(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export interface ResumePagesProps {
  scale: number;
  onSelectSpread: (spreadIndex: number) => void;
}

/**
 * Generates the 18 HTML page elements (9 two-page spreads) for react-pageflip,
 * matching the updated resume with enlarged, comfortable editorial typography.
 */
export function buildResumePageElements({ scale, onSelectSpread }: ResumePagesProps): React.ReactElement[] {
  const { author, tableOfContents, chapters } = resumeData;
  const [ticketFlow, pipelinePilot, cloudScanner] = chapters.projects.items;

  return [
    // Page 0 (Spread 0 Left): Ex Libris / Inside Front Cover
    <PageShell key="page-0" side="left" scale={scale}>
      <div className="flex-1 flex items-center justify-center">
        <div className="w-[238px] h-[196px] border border-[#DDD5C7] p-2 flex items-center justify-center">
          <div className="w-full h-full border border-[#EAE2D4] flex flex-col items-center justify-center text-center px-4">
            <div className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[#8C8275]">
              EX LIBRIS
            </div>
            <div className="mt-3 font-serif italic text-[23px] text-[#2E2A25]">
              Sparsh Majumdar
            </div>
            <div className="mt-1.5 font-sans text-[13px] text-[#6E665A]">Edition 2026</div>
            <div className="mt-4 font-serif text-[12px] text-[#B3A898]">✦</div>
          </div>
        </div>
      </div>
    </PageShell>,

    // Page 1 (Spread 0 Right): Author Page
    <PageShell key="page-1" side="right" scale={scale} pageNumber={author.pageNumber}>
      <div className="flex-1 flex flex-col items-center justify-center text-center px-3">
        <div className="font-mono text-[13px] font-semibold tracking-[0.35em] text-[#A85324]">
          A U T H O R
        </div>
        <div className="mt-3 mb-4 h-[2px] w-[38px] bg-[#A85324]" />
        <h1 className="font-serif text-[36px] font-bold tracking-[0.03em] leading-[1.12] text-[#161412]">
          {author.name}
        </h1>
        <p className="mt-3.5 font-sans text-[16px] tracking-[0.03em] text-[#5E564B]">
          {author.tagline}
        </p>
        <div className="my-6 font-serif text-[13px] tracking-[0.25em] text-[#C2B7A6]">
          ✦ &nbsp; ◆ &nbsp; ✦
        </div>
        <blockquote className="font-serif italic text-[17.5px] leading-[1.45] text-[#332F2A] max-w-[360px]">
          {author.quote}
        </blockquote>
      </div>
    </PageShell>,

    // Page 2 (Spread 1 Left): Table of Contents Title
    <PageShell key="page-2" side="left" scale={scale} pageNumber={2} runningHeader="TABLE OF CONTENTS">
      <ChapterTitleContent
        chapterNumber={tableOfContents.title}
        title={"A GUIDE TO\nMY STORY"}
        subtitle={`“${tableOfContents.description}”`}
      />
    </PageShell>,

    // Page 3 (Spread 1 Right): Table of Contents Entries
    <PageShell key="page-3" side="right" scale={scale} pageNumber={3} runningHeader="CHAPTER INDEX">
      <div className="flex-1 flex flex-col justify-start pt-5">
        <div className="space-y-4">
          {tableOfContents.entries.map((entry) => {
            const pageStr = entry.pageNumber < 10 ? `0${entry.pageNumber}` : `${entry.pageNumber}`;
            return (
              <button
                key={entry.chapterNum}
                type="button"
                onMouseDown={stopFlipPropagation}
                onTouchStart={stopFlipPropagation}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSpread(entry.spreadIndex);
                }}
                className="group w-full text-left pb-3.5 border-b border-[#E8E1D4] flex items-baseline gap-3 cursor-pointer transition-colors hover:border-[#A85324]/50 focus:outline-none"
              >
                <span className="pointer-events-none font-mono text-[14px] font-semibold tracking-[0.1em] text-[#A85324] shrink-0">
                  {entry.chapterNum}
                </span>
                <span className="pointer-events-none font-serif text-[17.5px] font-semibold text-[#181614] group-hover:text-[#A85324] transition-colors shrink-0">
                  {entry.title}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none flex-1 border-b border-dotted border-[#C2B8A8] mx-1 translate-y-[-3px]"
                />
                <span className="pointer-events-none font-mono text-[14px] font-semibold text-[#3A352F] group-hover:text-[#A85324] shrink-0">
                  {pageStr}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-7 font-serif italic text-[13px] text-[#6E665A]">
          Click any entry to jump directly to that chapter.
        </p>
      </div>
    </PageShell>,

    // Page 4 (Spread 2 Left): Chapter 01 Introduction Title
    <PageShell
      key="page-4"
      side="left"
      scale={scale}
      pageNumber={chapters.introduction.left.pageNumber}
      runningHeader="RESUME & PORTFOLIO"
    >
      <ChapterTitleContent
        chapterNumber={chapters.introduction.left.number}
        title={chapters.introduction.left.title}
        subtitle={chapters.introduction.left.subtitle}
      />
    </PageShell>,

    // Page 5 (Spread 2 Right): Chapter 01 Introduction Content
    <PageShell
      key="page-5"
      side="right"
      scale={scale}
      pageNumber={chapters.introduction.right.pageNumber}
      runningHeader="PROFESSIONAL SUMMARY"
    >
      <div className="flex-1 flex flex-col justify-start pt-1 space-y-5">
        <section>
          <h3 className="font-mono text-[11.5px] font-semibold tracking-[0.16em] text-[#A85324] uppercase mb-2">
            01.1 / SUMMARY
          </h3>
          <p className="font-sans text-[13.8px] leading-[1.52] text-[#221F1C]">
            {chapters.introduction.right.professionalSummary}
          </p>
        </section>

        <div className="h-[1px] w-full bg-[#E4DCD0]" />

        <section>
          <h3 className="font-mono text-[11.5px] font-semibold tracking-[0.16em] text-[#A85324] uppercase mb-2">
            01.2 / CORE DEVOPS & CLOUD FOCUS
          </h3>
          <ul className="space-y-1.5">
            {chapters.introduction.right.coreFocus.map((item) => (
              <li key={item} className="font-sans text-[13px] leading-[1.44] text-[#332F2A] pl-1">
                — {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="font-mono text-[11.5px] font-semibold tracking-[0.16em] text-[#A85324] uppercase mb-2">
            01.3 / SYSTEMS & AUTOMATION FOUNDATION
          </h3>
          <ul className="space-y-1.5">
            {chapters.introduction.right.engineeringFoundation.map((item) => (
              <li key={item} className="font-sans text-[13px] leading-[1.44] text-[#332F2A] pl-1">
                — {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>,

    // Page 6 (Spread 3 Left): Chapter 02 Education Title
    <PageShell
      key="page-6"
      side="left"
      scale={scale}
      pageNumber={chapters.education.left.pageNumber}
      runningHeader="RESUME & PORTFOLIO"
    >
      <ChapterTitleContent
        chapterNumber={chapters.education.left.number}
        title={chapters.education.left.title}
        subtitle={chapters.education.left.subtitle}
      />
    </PageShell>,

    // Page 7 (Spread 3 Right): Chapter 02 Education, Achievements & Certifications
    <PageShell
      key="page-7"
      side="right"
      scale={scale}
      pageNumber={chapters.education.right.pageNumber}
      runningHeader="ACADEMICS, BADMINTON & CERTIFICATIONS"
    >
      <div className="flex-1 flex flex-col justify-start pt-0.5 space-y-3.5">
        <section>
          <h3 className="font-mono text-[10.8px] font-semibold tracking-[0.16em] text-[#A85324] uppercase mb-1.5">
            UNDERGRADUATE DEGREE
          </h3>
          <div className="font-serif text-[18.5px] font-bold leading-[1.22] text-[#181614]">
            {chapters.education.right.degree}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-sans text-[14px] font-semibold text-[#3E3831]">
              {chapters.education.right.institution}
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#A85324] shrink-0">
              {chapters.education.right.cgpa}
            </span>
          </div>
          <div className="mt-0.5 font-mono text-[10.8px] text-[#6E665A]">
            {chapters.education.right.location} &nbsp;•&nbsp; {chapters.education.right.period}
          </div>
        </section>

        <div className="h-[1px] w-full bg-[#E4DCD0]" />

        <section>
          <h3 className="font-mono text-[10.8px] font-semibold tracking-[0.16em] text-[#A85324] uppercase mb-1.5">
            SECONDARY EDUCATION
          </h3>
          <div className="space-y-1.5">
            {chapters.education.right.schooling.map((school) => (
              <div key={school.credential} className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-sans text-[12.5px] font-semibold text-[#221F1C]">
                    {school.institution}
                  </span>
                  <span className="font-sans text-[12px] text-[#4A453E]">
                    {" "}
                    — {school.credential}
                  </span>
                </div>
                <span className="font-mono text-[10.8px] text-[#6E665A] shrink-0">
                  {school.period}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="h-[1px] w-full bg-[#E4DCD0]" />

        <section>
          <h3 className="font-mono text-[10.8px] font-semibold tracking-[0.16em] text-[#A85324] uppercase mb-1.5">
            BADMINTON ACHIEVEMENTS
          </h3>
          <ul className="space-y-1.5">
            {chapters.education.right.badmintonAchievements.map((ach) => (
              <li key={ach.title} className="flex items-baseline justify-between gap-2">
                <div className="font-sans text-[12.2px] leading-[1.36] text-[#262320]">
                  <span className="font-semibold text-[#181614]">• {ach.title}:</span>{" "}
                  {ach.description}
                </div>
                <span className="font-mono text-[10.5px] text-[#6E665A] shrink-0">
                  {ach.year}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="h-[1px] w-full bg-[#E4DCD0]" />

        <section>
          <h3 className="font-mono text-[10.8px] font-semibold tracking-[0.16em] text-[#A85324] uppercase mb-1.5">
            CERTIFICATIONS
          </h3>
          <div className="font-sans text-[13px] font-medium text-[#262320]">
            {chapters.education.right.certifications.join("   ✦   ")}
          </div>
        </section>
      </div>
    </PageShell>,

    // Page 8 (Spread 4 Left): Chapter 03 Projects Title
    <PageShell
      key="page-8"
      side="left"
      scale={scale}
      pageNumber={chapters.projects.left.pageNumber}
      runningHeader="RESUME & PORTFOLIO"
    >
      <ChapterTitleContent
        chapterNumber={chapters.projects.left.number}
        title={chapters.projects.left.title}
        subtitle={chapters.projects.left.subtitle}
      />
    </PageShell>,

    // Page 9 (Spread 4 Right): Project 01 — TicketFlow
    <PageShell
      key="page-9"
      side="right"
      scale={scale}
      pageNumber={chapters.projects.pageNumbers.first}
      runningHeader="PROJECT 01 / DEVOPS IMPLEMENTATION"
    >
      <div className="flex-1 flex flex-col justify-between py-0.5">
        <div className="space-y-3">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-serif text-[20px] font-bold leading-[1.2] text-[#181614]">
                {ticketFlow.title}
              </h3>
              <span className="font-mono text-[11.5px] font-semibold text-[#A85324] shrink-0">
                {ticketFlow.year}
              </span>
            </div>
            <div className="mt-0.5 font-serif italic text-[13.5px] text-[#A85324]">
              {ticketFlow.subtitle}
            </div>
            <div className="mt-1.5 font-mono text-[10.8px] font-semibold tracking-[0.04em] text-[#5E564B]">
              {ticketFlow.stackSummary}
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#E4DCD0]" />

          <ul className="space-y-2">
            {ticketFlow.highlights.map((item) => (
              <li key={item} className="font-sans text-[12.4px] leading-[1.42] text-[#2A2622]">
                • &nbsp;{item}
              </li>
            ))}
          </ul>
        </div>

        {ticketFlow.githubUrl ? (
          <div className="pt-2 flex items-center gap-3">
            <a
              href={ticketFlow.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseDown={stopFlipPropagation}
              onTouchStart={stopFlipPropagation}
              onClick={stopFlipPropagation}
              className="inline-flex items-center justify-center px-4 py-2 bg-[#A85324] hover:bg-[#8E431B] text-white font-mono text-[10.5px] font-semibold tracking-[0.06em] transition-colors shrink-0"
            >
              <span className="pointer-events-none">VIEW ON GITHUB ↗</span>
            </a>
            <span className="font-mono text-[10px] text-[#6E665A] truncate">
              {ticketFlow.githubUrl.replace("https://", "")}
            </span>
          </div>
        ) : null}
      </div>
    </PageShell>,

    // Page 10 (Spread 5 Left): Project 02 — PipelinePilot AI
    <PageShell
      key="page-10"
      side="left"
      scale={scale}
      pageNumber={chapters.projects.pageNumbers.second}
      runningHeader="PROJECT 02 / AGENTIC AI CI/CD"
    >
      <div className="flex-1 flex flex-col justify-between py-0.5">
        <div className="space-y-2.5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-serif text-[20px] font-bold leading-[1.2] text-[#181614]">
                {pipelinePilot.title}
              </h3>
              <span className="font-mono text-[11.5px] font-semibold text-[#A85324] shrink-0">
                {pipelinePilot.year}
              </span>
            </div>
            <div className="mt-0.5 font-serif italic text-[13.5px] text-[#A85324]">
              {pipelinePilot.subtitle}
            </div>
            <div className="mt-1.5 font-mono text-[10.8px] font-semibold tracking-[0.04em] text-[#5E564B]">
              {pipelinePilot.stackSummary}
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#E4DCD0]" />

          <ul className="space-y-1.5">
            {pipelinePilot.highlights.map((item) => (
              <li key={item} className="font-sans text-[12.1px] leading-[1.39] text-[#2A2622]">
                • &nbsp;{item}
              </li>
            ))}
          </ul>

          {pipelinePilot.stackNote ? (
            <div className="pt-1 font-mono text-[11px] font-medium text-[#4A453E]">
              {pipelinePilot.stackNote}
            </div>
          ) : null}
        </div>

        {pipelinePilot.githubUrl ? (
          <div className="pt-2 flex items-center gap-3">
            <a
              href={pipelinePilot.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseDown={stopFlipPropagation}
              onTouchStart={stopFlipPropagation}
              onClick={stopFlipPropagation}
              className="inline-flex items-center justify-center px-4 py-2 bg-[#A85324] hover:bg-[#8E431B] text-white font-mono text-[10.5px] font-semibold tracking-[0.06em] transition-colors shrink-0"
            >
              <span className="pointer-events-none">VIEW ON GITHUB ↗</span>
            </a>
            <span className="font-mono text-[10px] text-[#6E665A] truncate">
              {pipelinePilot.githubUrl.replace("https://", "")}
            </span>
          </div>
        ) : null}
      </div>
    </PageShell>,

    // Page 11 (Spread 5 Right): Project 03 — Automated Cloud Misconfiguration Scanner
    <PageShell
      key="page-11"
      side="right"
      scale={scale}
      pageNumber={chapters.projects.pageNumbers.third}
      runningHeader="PROJECT 03 / AZURE CLOUD SECURITY"
    >
      <div className="flex-1 flex flex-col justify-between py-0.5">
        <div className="space-y-4">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-serif text-[20.5px] font-bold leading-[1.2] text-[#181614]">
                {cloudScanner.title}
              </h3>
              <span className="font-mono text-[11.5px] font-semibold text-[#A85324] shrink-0">
                {cloudScanner.year}
              </span>
            </div>
            <div className="mt-1 font-serif italic text-[14px] text-[#A85324]">
              {cloudScanner.subtitle}
            </div>
            <div className="mt-2 font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#5E564B]">
              {cloudScanner.stackSummary}
            </div>
          </div>

          <div className="h-[1px] w-full bg-[#E4DCD0]" />

          <ul className="space-y-3">
            {cloudScanner.highlights.map((item) => (
              <li key={item} className="font-sans text-[13.5px] leading-[1.5] text-[#2A2622]">
                • &nbsp;{item}
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <div className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[#6E665A] uppercase mb-1.5">
              SERVICES & ARCHITECTURE
            </div>
            <div className="font-mono text-[11.5px] leading-[1.5] text-[#221F1C]">
              {cloudScanner.technologies.join("  •  ")}
            </div>
          </div>
        </div>

        {cloudScanner.githubUrl ? (
          <div className="pt-2 flex items-center gap-3">
            <a
              href={cloudScanner.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseDown={stopFlipPropagation}
              onTouchStart={stopFlipPropagation}
              onClick={stopFlipPropagation}
              className="inline-flex items-center justify-center px-4 py-2 bg-[#A85324] hover:bg-[#8E431B] text-white font-mono text-[10.5px] font-semibold tracking-[0.06em] transition-colors shrink-0"
            >
              <span className="pointer-events-none">VIEW ON GITHUB ↗</span>
            </a>
            <span className="font-mono text-[10px] text-[#6E665A] truncate">
              {cloudScanner.githubUrl.replace("https://", "")}
            </span>
          </div>
        ) : null}
      </div>
    </PageShell>,

    // Page 12 (Spread 6 Left): Chapter 04 Skills Title
    <PageShell
      key="page-12"
      side="left"
      scale={scale}
      pageNumber={chapters.skills.left.pageNumber}
      runningHeader="RESUME & PORTFOLIO"
    >
      <ChapterTitleContent
        chapterNumber={chapters.skills.left.number}
        title={chapters.skills.left.title}
        subtitle={chapters.skills.left.subtitle}
      />
    </PageShell>,

    // Page 13 (Spread 6 Right): Chapter 04 Technical Skills (9 groups)
    <PageShell
      key="page-13"
      side="right"
      scale={scale}
      pageNumber={chapters.skills.right.pageNumber}
      runningHeader="TECHNICAL SKILLS"
    >
      <div className="flex-1 flex flex-col justify-start pt-0.5 space-y-1.5">
        {chapters.skills.right.groups.map((group) => (
          <section key={group.groupName} className="pb-1.5 border-b border-[#E8E1D4]">
            <h3 className="font-mono text-[10.2px] font-semibold tracking-[0.14em] text-[#A85324] uppercase mb-0.5">
              {group.groupName}
            </h3>
            <p className="font-sans text-[11.8px] leading-[1.34] text-[#221F1C]">
              {group.skills.join("  •  ")}
            </p>
          </section>
        ))}
      </div>
    </PageShell>,

    // Page 14 (Spread 7 Left): Chapter 05 Contact Title
    <PageShell
      key="page-14"
      side="left"
      scale={scale}
      pageNumber={chapters.contact.left.pageNumber}
      runningHeader="RESUME & PORTFOLIO"
    >
      <ChapterTitleContent
        chapterNumber={chapters.contact.left.number}
        title={chapters.contact.left.title}
        subtitle={chapters.contact.left.subtitle}
      />
    </PageShell>,

    // Page 15 (Spread 7 Right): Chapter 05 Contact Content
    <PageShell
      key="page-15"
      side="right"
      scale={scale}
      pageNumber={chapters.contact.right.pageNumber}
      runningHeader="COMMUNICATION CHANNELS"
    >
      <div className="flex-1 flex flex-col justify-start pt-1">
        <p className="font-serif italic text-[14.5px] leading-[1.48] text-[#2E2A25] mb-5">
          {chapters.contact.right.invitation}
        </p>

        <div className="space-y-3.5">
          {[
            {
              label: "01 / PHONE",
              value: chapters.contact.right.phone,
              buttonText: "CALL ↗",
              href: `tel:${chapters.contact.right.phone}`,
              external: false,
            },
            {
              label: "02 / ELECTRONIC MAIL",
              value: chapters.contact.right.email,
              buttonText: "SEND EMAIL ↗",
              href: `mailto:${chapters.contact.right.email}`,
              external: false,
            },
            {
              label: "03 / LINKEDIN NETWORK",
              value: chapters.contact.right.linkedin,
              buttonText: "OPEN LINKEDIN ↗",
              href: chapters.contact.right.linkedinUrl,
              external: true,
            },
            {
              label: "04 / SOURCE CODE ARCHIVE (GITHUB)",
              value: chapters.contact.right.github,
              buttonText: "OPEN GITHUB ↗",
              href: chapters.contact.right.githubUrl,
              external: true,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="pb-3.5 border-b border-[#E4DCD0] flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[#A85324] uppercase">
                  {item.label}
                </div>
                <div className="mt-1 font-sans text-[13px] font-semibold text-[#181614] truncate">
                  {item.value}
                </div>
              </div>
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                onMouseDown={stopFlipPropagation}
                onTouchStart={stopFlipPropagation}
                onClick={stopFlipPropagation}
                className="inline-flex items-center justify-center px-3.5 py-2 bg-[#A85324] hover:bg-[#8E431B] text-white font-mono text-[9.5px] font-semibold tracking-[0.06em] transition-colors shrink-0"
              >
                <span className="pointer-events-none">{item.buttonText}</span>
              </a>
            </div>
          ))}
        </div>

        <p className="mt-5 font-serif italic text-[12px] text-[#6E665A]">
          Click any channel above to connect or send a message directly.
        </p>
      </div>
    </PageShell>,

    // Page 16 (Spread 8 Left): Chapter 06 Be a Co-Author Title
    <PageShell
      key="page-16"
      side="left"
      scale={scale}
      pageNumber={chapters.coAuthor.left.pageNumber}
      runningHeader="RESUME & PORTFOLIO"
    >
      <ChapterTitleContent
        chapterNumber={chapters.coAuthor.left.number}
        title={chapters.coAuthor.left.title}
        subtitle={chapters.coAuthor.left.subtitle}
      />
    </PageShell>,

    // Page 17 (Spread 8 Right): Chapter 06 Be a Co-Author Content
    <PageShell
      key="page-17"
      side="right"
      scale={scale}
      pageNumber={chapters.coAuthor.right.pageNumber}
      runningHeader="COLLABORATION INVITATION"
    >
      <div className="flex-1 flex flex-col justify-start pt-1">
        <h3 className="font-serif text-[23px] font-bold leading-[1.2] text-[#181614]">
          {chapters.coAuthor.right.heading}
        </h3>
        <p className="mt-2.5 font-sans text-[13.5px] leading-[1.45] text-[#2E2A25]">
          {chapters.coAuthor.right.invitation}
        </p>

        <div className="mt-5 space-y-3.5">
          {chapters.coAuthor.right.opportunities.map((opp) => (
            <div key={opp.title}>
              <div className="font-serif text-[14px] font-semibold text-[#A85324]">
                ✦ &nbsp;{opp.title}
              </div>
              <p className="mt-0.5 pl-4 font-sans text-[12.5px] leading-[1.4] text-[#3E3831]">
                {opp.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <a
            href={chapters.coAuthor.right.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            onMouseDown={stopFlipPropagation}
            onTouchStart={stopFlipPropagation}
            onClick={stopFlipPropagation}
            className="inline-flex items-center justify-center py-2.5 bg-[#A85324] hover:bg-[#8E431B] text-white font-mono text-[11.5px] font-semibold tracking-[0.08em] transition-colors"
          >
            <span className="pointer-events-none">LINKEDIN ↗</span>
          </a>
          <a
            href={chapters.coAuthor.right.emailUrl}
            onMouseDown={stopFlipPropagation}
            onTouchStart={stopFlipPropagation}
            onClick={stopFlipPropagation}
            className="inline-flex items-center justify-center py-2.5 bg-[#2E2A25] hover:bg-[#181614] text-white font-mono text-[11.5px] font-semibold tracking-[0.08em] transition-colors"
          >
            <span className="pointer-events-none">SEND EMAIL ↗</span>
          </a>
        </div>

        <div className="mt-5 text-center space-y-1.5">
          <p className="font-serif italic text-[11.5px] text-[#6E665A]">
            Click either button above to connect on LinkedIn or send an email.
          </p>
          <p className="font-serif italic font-semibold text-[14px] text-[#A85324] pt-1">
            “The book is not finished yet!”
          </p>
          <p className="font-sans text-[11.5px] text-[#8C8275]">
            New milestones, architectures, and chapters are constantly being written.
          </p>
        </div>
      </div>
    </PageShell>,
  ];
}
