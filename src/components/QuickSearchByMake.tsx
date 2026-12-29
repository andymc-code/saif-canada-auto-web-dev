'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  QUICK_SEARCH_MAKE_CATALOG,
  type QuickSearchMakeItem,
} from '@/config/makes';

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
    const step = Math.min(
      380,
      Math.max(260, Math.round(scroller.clientWidth * 0.45))
    );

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

  function renderBrandItem(item: QuickSearchMakeItem, isDuplicate: boolean) {
    const count = inStockCountsByMake[item.name.toLowerCase()] ?? 0;
    const href = `/inventory?make=${encodeURIComponent(item.name)}`;
    const ariaLabel =
      count > 0
        ? `Browse ${count} used ${item.name} ${count === 1 ? 'vehicle' : 'vehicles'} in Surrey, BC`
        : `Browse used ${item.name} vehicles in Surrey, BC`;

    return (
      <li
        key={isDuplicate ? `${item.slug}-dup` : item.slug}
        className="shrink-0"
        aria-hidden={isDuplicate ? true : undefined}
      >
        <Link
          href={href}
          tabIndex={isDuplicate ? -1 : undefined}
          aria-label={isDuplicate ? undefined : ariaLabel}
          title={
            count > 0
              ? `${item.name} — ${count} Available`
              : `Browse ${item.name}`
          }
          className="group relative flex h-24 w-36 items-center justify-center rounded-xl border border-transparent bg-transparent px-4 py-3 transition-all duration-200 hover:border-white/15 hover:bg-white/[0.04] hover:shadow-[0_10px_28px_rgba(0,0,0,0.45)] focus-visible:border-[#C4161C] focus-visible:bg-white/[0.05] sm:h-24 sm:w-40"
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
                className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#C4161C] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 tabular-nums"
              >
                {count} Available
              </span>
            </>
          )}

          <span className="flex h-14 w-28 items-center justify-center sm:h-16 sm:w-32">
            <img
              src={item.logoSrc}
              alt={isDuplicate ? '' : `${item.name} logo`}
              width={item.width}
              height={item.height}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`max-h-full max-w-full object-contain motion-safe:transition-all motion-safe:duration-200 motion-safe:group-hover:scale-105 ${item.darkClassName ?? ''}`}
            />
          </span>
        </Link>
      </li>
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className="border-y border-white/10 bg-[#0F0F12] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Bold Showroom Heading + Accessible Pause Control */}
        <div className="relative flex items-center justify-center">
          <h2
            id={headingId}
            className="text-center font-display text-lg font-extrabold uppercase tracking-tight text-white sm:text-xl"
          >
            Quick Search by <span className="text-[#C4161C]">Make</span>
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
              className="absolute right-0 inline-flex min-h-8 min-w-8 items-center gap-1 rounded-md border border-white/15 bg-[#18181B] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA] transition-colors hover:border-white/30 hover:text-white"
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
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#0F0F12] via-[#0F0F12]/80 to-transparent sm:w-16"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0F0F12] via-[#0F0F12]/80 to-transparent sm:w-16"
          />

          {/* Minimal Desktop Left / Right Nudge Chevron Controls */}
          <button
            type="button"
            onClick={() => handleNudge('prev')}
            aria-label="Scroll vehicle makes left"
            className="hidden md:inline-flex absolute left-1 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#18181B]/95 text-white shadow-md backdrop-blur-xs transition-colors hover:border-[#C4161C] hover:bg-[#C4161C]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => handleNudge('next')}
            aria-label="Scroll vehicle makes right"
            className="hidden md:inline-flex absolute right-1 top-1/2 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#18181B]/95 text-white shadow-md backdrop-blur-xs transition-colors hover:border-[#C4161C] hover:bg-[#C4161C]"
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
              className="flex shrink-0 items-center gap-3 pr-3 sm:gap-4 sm:pr-4"
            >
              {QUICK_SEARCH_MAKE_CATALOG.map((item) =>
                renderBrandItem(item, false)
              )}
            </ul>

            {/* Visual-Only Loop Continuation (hidden from assistive tech & tab order) */}
            {!prefersReducedMotion && (
              <ul
                aria-hidden="true"
                className="flex shrink-0 items-center gap-3 pr-3 sm:gap-4 sm:pr-4"
              >
                {QUICK_SEARCH_MAKE_CATALOG.map((item) =>
                  renderBrandItem(item, true)
                )}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
