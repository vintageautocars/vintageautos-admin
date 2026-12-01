import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/utils';
import type { VehiclePhoto } from '@/types/vehicle';

interface PhotoGalleryProps {
  photos: VehiclePhoto[];
  vehicleName: string;
}

interface LightboxProps {
  photos: VehiclePhoto[];
  currentIndex: number;
  vehicleName: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJump: (i: number) => void;
}

function Lightbox({ photos, currentIndex, vehicleName, onClose, onPrev, onNext, onJump }: LightboxProps) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onPrev, onNext, onClose]);

  useEffect(() => {
    const saved = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = saved;
    };
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex h-12 shrink-0 items-center justify-between px-4 text-sm text-white/60">
        <span className="tabular-nums">
          {currentIndex + 1} / {photos.length}
        </span>
        <button
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-1.5 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden select-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={currentIndex}
            src={photos[currentIndex].url}
            alt={`${vehicleName} — photo ${currentIndex + 1}`}
            className="max-h-full max-w-full object-contain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            draggable={false}
          />
        </AnimatePresence>

        {photos.length > 1 && (
          <>
            <button
              onClick={onPrev}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              onClick={onNext}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex shrink-0 items-center justify-center gap-1.5 py-4">
          {photos.map((_, i) => (
            <button
              key={i}
              onClick={() => onJump(i)}
              aria-label={`Go to photo ${i + 1}`}
              className={cn(
                'rounded-full transition-all duration-200',
                i === currentIndex ? 'h-1.5 w-5 bg-primary' : 'size-1.5 bg-white/30 hover:bg-white/60',
              )}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

export function PhotoGallery({ photos, vehicleName }: PhotoGalleryProps) {
  const sorted = [...photos].sort((a, b) => a.order - b.order);
  const primaryIndex = sorted.findIndex((p) => p.isPrimary);
  const initial = primaryIndex >= 0 ? primaryIndex : 0;

  const [mainIndex, setMainIndex] = useState(initial);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  if (sorted.length === 0) {
    return <EmptyState icon={ImageOff} title="No photos uploaded" />;
  }

  const main = sorted[mainIndex];

  function openLightbox(index: number) {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }

  function lightboxPrev() {
    setLightboxIndex((i) => (i - 1 + sorted.length) % sorted.length);
  }

  function lightboxNext() {
    setLightboxIndex((i) => (i + 1) % sorted.length);
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <button
        className="relative w-full overflow-hidden rounded-lg border bg-muted"
        style={{ aspectRatio: '16/9' }}
        onClick={() => openLightbox(mainIndex)}
        aria-label="Open lightbox"
      >
        <img
          src={main.url}
          alt={`${vehicleName} — main photo`}
          className="size-full object-cover"
          loading="lazy"
        />
      </button>

      {/* Thumbnails */}
      {sorted.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {sorted.map((photo, i) => (
            <button
              key={photo.id}
              onClick={() => setMainIndex(i)}
              className={cn(
                'size-16 shrink-0 overflow-hidden rounded border-2 transition-colors',
                i === mainIndex ? 'border-primary' : 'border-transparent hover:border-muted-foreground/40',
              )}
              aria-label={`View photo ${i + 1}`}
            >
              <img
                src={photo.url}
                alt={`${vehicleName} — thumbnail ${i + 1}`}
                className="size-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <Lightbox
            photos={sorted}
            currentIndex={lightboxIndex}
            vehicleName={vehicleName}
            onClose={() => setLightboxOpen(false)}
            onPrev={lightboxPrev}
            onNext={lightboxNext}
            onJump={(i) => setLightboxIndex(i)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
