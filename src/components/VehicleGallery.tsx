'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { VehicleImage } from '@/types/vehicle';

interface VehicleGalleryProps {
  images: VehicleImage[];
  vehicleTitle: string;
}

export function VehicleGallery({ images, vehicleTitle }: VehicleGalleryProps) {
  const galleryImages: VehicleImage[] =
    images.length > 0
      ? images
      : [
          {
            url: '/vehicle-placeholder.svg',
            alt: `${vehicleTitle} - Surrey BC`,
            width: 1600,
            height: 1000,
            isPrimary: true,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lightboxTitleId = useId();

  const current = galleryImages[activeIndex] || galleryImages[0];

  const showPrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  const showNext = () => {
    setActiveIndex((prev) =>
      prev === galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  const openLightbox = () => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeLightbox = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  };

  // Fallback for backdrop click light-dismiss in browsers without native `closedby="any"`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <div className="space-y-3">
      {/* Main LCP Photo Container */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0A]">
        <img
          src={current.url}
          alt={current.alt}
          width={current.width || 1600}
          height={current.height || 1000}
          fetchPriority="high"
          className="h-full w-full object-cover"
        />

        {galleryImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous vehicle photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0A0A0A]/80 text-white hover:bg-[#0A0A0A] transition-colors"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next vehicle photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0A0A0A]/80 text-white hover:bg-[#0A0A0A] transition-colors"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <span className="rounded bg-[#0A0A0A]/80 px-2.5 py-1 text-xs font-medium text-white tabular-nums">
            {activeIndex + 1} / {galleryImages.length}
          </span>
          <button
            type="button"
            onClick={openLightbox}
            aria-label={`Inspect ${vehicleTitle} photo full screen`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded bg-[#0A0A0A]/80 px-3 py-1 text-xs font-semibold text-white hover:bg-[#C4161C] transition-colors"
          >
            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zoom</span>
          </button>
        </div>
      </div>

      {/* SSR-rendered Thumbnail Strip */}
      {galleryImages.length > 1 && (
        <ul
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-6"
          aria-label="Vehicle photo gallery thumbnails"
        >
          {galleryImages.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <li key={`${img.url}-${idx}`}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-current={isSelected ? 'true' : undefined}
                  aria-label={`Show photo ${idx + 1} of ${galleryImages.length}: ${img.alt}`}
                  className={`relative block aspect-[16/10] w-full overflow-hidden rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-[#C4161C]'
                      : 'border-white/15 opacity-70 hover:border-white/35 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt}
                    width={320}
                    height={200}
                    loading="lazy"
                    fetchPriority="low"
                    className="h-full w-full object-cover"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Native <dialog> Lightbox Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={lightboxTitleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="lightbox-dialog text-white"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <h1 id={lightboxTitleId} className="font-display text-base font-semibold">
            {vehicleTitle} — Photo {activeIndex + 1} of {galleryImages.length}
          </h1>
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close photo lightbox"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative bg-black p-2 sm:p-4">
          <img
            src={current.url}
            alt={current.alt}
            width={current.width || 1600}
            height={current.height || 1000}
            className="mx-auto max-h-[75vh] w-auto rounded object-contain"
          />

          {galleryImages.length > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={showPrev}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={showNext}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
