'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { QUICK_SEARCH_MAKES, type QuickSearchMake } from '@/config/makes';
import { BrandEmblem } from '@/components/BrandEmblems';

interface QuickSearchByMakeProps {
  /** Map of lowercase make name -> live InStock vehicle count from Firestore */
  inStockCountsByMake?: Record<string, number>;
}

const AUTO_SCROLL_PX_PER_SEC = 34;

export function QuickSearchByMake({
  inStockCountsByMake = {},
}: QuickSearchByMakeProps) {
  const headingId = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLUListElement>(null);

  const [userPaused, setUserPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const isHoveringRef = useRef(false);
  const isFocusedRef = useRef(false);
  const isPointerDownRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);
  const didDragRef = useRef(false);
  const nudgeResumeAtRef = useRef(0);

  // Respect user's prefers-reduced-motion setting dynamically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Seamless infinite horizontal auto-scroll via native scrollLeft so swipe, drag,
  // and chevron buttons all share the exact same scroll position with zero jump-back.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || prefersReducedMotion || userPaused) return;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let carry = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      const loopWidth = firstSetRef.current?.offsetWidth ?? 0;
      const shouldMove =
        loopWidth > 0 &&
        !isHoveringRef.current &&
        !isFocusedRef.current &&
        !isPointerDownRef.current &&
        now >= nudgeResumeAtRef.current;

      if (shouldMove) {
        carry += AUTO_SCROLL_PX_PER_SEC * dt;
        const delta = Math.trunc(carry);
        if (delta >= 1) {
          carry -= delta;
          scroller.scrollLeft += delta;
          if (scroller.scrollLeft >= loopWidth) {
            scroller.scrollLeft -= loopWidth;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, userPaused]);

  function handleNudge(direction: 'prev' | 'next') {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const loopWidth = firstSetRef.current?.offsetWidth ?? 0;
    const step = Math.min(360, Math.max(240, Math.round(scroller.clientWidth * 0.45)));

    // Pause auto-scroll briefly while smooth nudge settles
    nudgeResumeAtRef.current = performance.now() + 900;

    if (direction === 'prev' && loopWidth > 0 && scroller.scrollLeft < step) {
      scroller.scrollLeft += loopWidth;
    } else if (
      direction === 'next' &&
      loopWidth > 0 &&
      scroller.scrollLeft + step >= loopWidth * 1.5
    ) {
      scroller.scrollLeft -= loopWidth;
    }

    scroller.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  function renderBrandItem(make: QuickSearchMake, isDuplicate: boolean) {
    const count = inStockCountsByMake[make.toLowerCase()] ?? 0;
    const href = `/inventory?make=${encodeURIComponent(make)}`;
    const ariaLabel =
      count > 0
        ? `Browse ${count} used ${make} ${count === 1 ? 'vehicle' : 'vehicles'} in Surrey, BC`
        : `Browse used ${make} vehicles in Surrey, BC`;

    return (
      <li
        key={isDuplicate ? `${make}-dup` : make}
        className="shrink-0"
        aria-hidden={isDuplicate ? true : undefined}
      >
        <Link
          href={href}
          tabIndex={isDuplicate ? -1 : undefined}
          aria-label={isDuplicate ? undefined : ariaLabel}
          title={count > 0 ? `${make} — ${count} Available` : `Browse ${make}`}
          className="group relative flex h-[98px] w-[132px] flex-col items-center justify-center rounded-lg border border-transparent bg-transparent px-3 py-2.5 text-[#52525B] transition-all duration-200 hover:border-[#E5E7EB] hover:bg-white hover:text-[#C4161C] hover:shadow-xs focus-visible:border-[#C4161C] focus-visible:bg-white focus-visible:text-[#C4161C] sm:w-[144px]"
        >
          {/* Subtle Live In-Stock Indicator Dot + Hover Count Tooltip */}
          {count > 0 && (
            <>
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#C4161C]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0A0A0A] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white opacity-0 shadow-xs transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 tabular-nums"
              >
                {count} Available
              </span>
            </>
          )}

          <BrandEmblem
            make={make}
            decorative={isDuplicate}
            className="h-9 w-20 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105"
          />

          <span className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#18181B] transition-colors group-hover:text-[#C4161C] truncate max-w-full">
            {make}
          </span>
        </Link>
      </li>
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className="border-b border-[#E5E7EB] bg-[#F7F7F8] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Bold Showroom Heading + Accessible Pause Control */}
        <div className="relative flex items-center justify-center">
          <h2
            id={headingId}
            className="text-center font-display text-lg font-extrabold uppercase tracking-tight text-[#0A0A0A] sm:text-xl"
          >
            Quick Search by{' '}
            <span className="text-[#C4161C]">Make</span>
          </h2>

          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setUserPaused((prev) => !prev)}
              aria-label={
                userPaused
                  ? 'Play automatic brand logo scrolling'
                  : 'Pause automatic brand logo scrolling'
              }
              className="absolute right-0 inline-flex min-h-8 min-w-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#52525B] transition-colors hover:border-zinc-300 hover:text-[#0A0A0A]"
            >
              {userPaused ? (
                <>
                  <Play className="h-3 w-3 text-[#C4161C]" aria-hidden="true" />
                  <span className="hidden sm:inline">Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Seamless Scrolling Strip with Edge Fades & Desktop Chevrons */}
        <div
          className="relative mt-6"
          onMouseEnter={() => {
            isHoveringRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveringRef.current = false;
          }}
          onFocusCapture={() => {
            isFocusedRef.current = true;
          }}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              isFocusedRef.current = false;
            }
          }}
        >
          {/* Left / Right Subtle Edge Fade Gradients */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#F7F7F8] via-[#F7F7F8]/80 to-transparent sm:w-16"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#F7F7F8] via-[#F7F7F8]/80 to-transparent sm:w-16"
          />

          {/* Minimal Desktop Left / Right Nudge Chevron Controls */}
          <button
            type="button"
            onClick={() => handleNudge('prev')}
            aria-label="Scroll vehicle makes left"
            className="hidden md:inline-flex absolute left-1 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#0A0A0A] shadow-xs backdrop-blur-xs transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => handleNudge('next')}
            aria-label="Scroll vehicle makes right"
            className="hidden md:inline-flex absolute right-1 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white/95 text-[#0A0A0A] shadow-xs backdrop-blur-xs transition-colors hover:border-[#C4161C] hover:text-[#C4161C]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Native Horizontally Scrollable Strip (hidden scrollbar, drag/swipe friendly) */}
          <div
            ref={scrollerRef}
            onPointerDown={(e) => {
              isPointerDownRef.current = true;
              didDragRef.current = false;
              if (e.pointerType === 'mouse' && scrollerRef.current) {
                dragStartXRef.current = e.clientX;
                dragStartScrollLeftRef.current = scrollerRef.current.scrollLeft;
              }
            }}
            onPointerMove={(e) => {
              if (
                !isPointerDownRef.current ||
                e.pointerType !== 'mouse' ||
                !scrollerRef.current
              ) {
                return;
              }
              const dx = e.clientX - dragStartXRef.current;
              if (Math.abs(dx) > 6) {
                didDragRef.current = true;
                scrollerRef.current.scrollLeft =
                  dragStartScrollLeftRef.current - dx;
              }
            }}
            onPointerUp={() => {
              isPointerDownRef.current = false;
            }}
            onPointerCancel={() => {
              isPointerDownRef.current = false;
              didDragRef.current = false;
            }}
            onClickCapture={(e) => {
              if (didDragRef.current) {
                e.preventDefault();
                e.stopPropagation();
                didDragRef.current = false;
              }
            }}
            className="no-scrollbar flex cursor-grab active:cursor-grabbing select-none overflow-x-auto overscroll-x-contain py-3 md:px-10"
            style={{ touchAction: 'pan-x pan-y' }}
          >
            {/* Primary Semantic & Crawlable Brand List */}
            <ul
              ref={firstSetRef}
              className="flex shrink-0 items-center gap-2 pr-2 sm:gap-3 sm:pr-3"
            >
              {QUICK_SEARCH_MAKES.map((make) => renderBrandItem(make, false))}
            </ul>

            {/* Visual-Only Loop Continuation (hidden from assistive tech & tab order) */}
            {!prefersReducedMotion && (
              <ul
                aria-hidden="true"
                className="flex shrink-0 items-center gap-2 pr-2 sm:gap-3 sm:pr-3"
              >
                {QUICK_SEARCH_MAKES.map((make) => renderBrandItem(make, true))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
