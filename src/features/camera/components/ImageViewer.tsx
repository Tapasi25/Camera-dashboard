// features/camera/components/ImageViewer.tsx

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";

import { TripImage } from "../types/camera.types";

import {
  IconPlayerSkipBack,
  IconPlayerPlay,
  IconPlayerPause,
  IconPlayerSkipForward,
  IconX,
  IconChevronLeft,
  IconChevronRight,
  IconAlertTriangle,
  IconMaximize,
} from "@tabler/icons-react";

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────

const SPEEDS = [0.5, 1, 1.5, 2, 4];

// ─────────────────────────────────────────────────────────────
// Lightbox
// ─────────────────────────────────────────────────────────────

interface LightboxProps {
  images: TripImage[];
  index: number;
  isPlaying: boolean;
  speed: number;
  onTogglePlay: () => void;
  onCycleSpeed: () => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onFirst: () => void;
  onLast: () => void;
}

const Lightbox = ({
  images,
  index,
  isPlaying,
  speed,
  onTogglePlay,
  onCycleSpeed,
  onClose,
  onPrev,
  onNext,
  onFirst,
  onLast,
}: LightboxProps) => {
  const img = images[index];

  if (!img) return null;

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }

      if (e.key === "ArrowLeft") {
        onPrev();
      }

      if (e.key === "ArrowRight") {
        onNext();
      }

      if (e.key === " ") {
        e.preventDefault();
        onTogglePlay();
      }
    };

    window.addEventListener("keydown", handler);

    return () => {
      window.removeEventListener("keydown", handler);
    };
  }, [onClose, onPrev, onNext, onTogglePlay]);

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/95 flex flex-col select-none"
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          {img.type === "ai" && (
            <span className="flex items-center gap-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              <IconAlertTriangle size={11} stroke={2} />
              {img.aiLabel}
            </span>
          )}

          <span className="text-white/60 text-[12px]">
            {img.displayDate} · {img.displayTime}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-white/50 text-[12px]">
            {index + 1} / {images.length}
          </span>

          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors p-1"
          >
            <IconX size={20} stroke={1.5} />
          </button>
        </div>
      </div>

      {/* Image */}
      <div
        className="flex-1 min-h-0 flex items-center justify-center relative px-12 sm:px-16 cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePlay();
        }}
      >
        <img
          src={img.url}
          alt={img.aiLabel ?? "Trip image"}
          className="max-w-full max-h-full object-contain rounded-lg"
          draggable={false}
        />
      </div>

      {/* Previous */}
      <button
        className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors disabled:opacity-20"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        disabled={index === 0}
      >
        <IconChevronLeft size={26} stroke={1.5} />
      </button>

      {/* Next */}
      <button
        className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-colors disabled:opacity-20"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        disabled={index === images.length - 1}
      >
        <IconChevronRight size={26} stroke={1.5} />
      </button>

      {/* Bottom controls */}
      <div
        className="flex-shrink-0 flex flex-wrap items-center justify-center gap-2 px-4 py-3 bg-black/60"
        onClick={(e) => e.stopPropagation()}
      >
        {/* First */}
        <button
          onClick={onFirst}
          disabled={index === 0}
          className="text-white/60 hover:text-white disabled:opacity-20 transition-colors"
        >
          <IconPlayerSkipBack size={18} stroke={1.5} />
        </button>

        {/* Previous */}
        <button
          onClick={onPrev}
          disabled={index === 0}
          className="text-white/60 hover:text-white disabled:opacity-20 transition-colors"
        >
          <IconChevronLeft size={18} stroke={1.5} />
        </button>

        {/* Play / Pause */}
        <button
          onClick={onTogglePlay}
          className="w-10 h-10 rounded-full bg-white flex items-center justify-center hover:bg-white/90 transition-colors"
        >
          {isPlaying ? (
            <IconPlayerPause
              size={18}
              className="text-[#161950]"
              stroke={2}
            />
          ) : (
            <IconPlayerPlay
              size={18}
              className="text-[#161950]"
              stroke={2}
            />
          )}
        </button>

        {/* Next */}
        <button
          onClick={onNext}
          disabled={index === images.length - 1}
          className="text-white/60 hover:text-white disabled:opacity-20 transition-colors"
        >
          <IconChevronRight size={18} stroke={1.5} />
        </button>

        {/* Last */}
        <button
          onClick={onLast}
          disabled={index === images.length - 1}
          className="text-white/60 hover:text-white disabled:opacity-20 transition-colors"
        >
          <IconPlayerSkipForward size={18} stroke={1.5} />
        </button>

        {/* Speed */}
        <button
          onClick={onCycleSpeed}
          className="ml-2 text-[11px] border border-white/20 rounded-full px-2.5 py-1 text-white/60 hover:text-white hover:border-white/40 transition-colors min-w-[62px]"
        >
          {speed}x Speed
        </button>

      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

interface ImageViewerProps {
  images: TripImage[];
  initialIndex?: number;
  onClose?: () => void;
}

const ImageViewer = ({
  images,
  initialIndex = 0,
  onClose,
}: ImageViewerProps) => {
  // SORT IMAGES OLDEST → NEWEST
  const sortedImages = useMemo(() => {
    return [...images].sort((a, b) => {
      const aDate = new Date(
        `${a.displayDate} ${a.displayTime}`
      ).getTime();

      const bDate = new Date(
        `${b.displayDate} ${b.displayTime}`
      ).getTime();

      return aDate - bDate;
    });
  }, [images]);

  const [currentIndex, setCurrentIndex] =
    useState(initialIndex);

  const [isPlaying, setIsPlaying] =
    useState(false);

  const [speedIndex, setSpeedIndex] =
    useState(1);

  const [lightboxOpen, setLightboxOpen] =
    useState(false);

  const intervalRef =
    useRef<ReturnType<typeof setInterval> | null>(
      null
    );

  const speed = SPEEDS[speedIndex];

  const totalImages = sortedImages.length;

  const current = sortedImages[currentIndex];

  // Sync initial index
  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  // Auto play
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= totalImages - 1) {
            setIsPlaying(false);
            return prev;
          }

          return prev + 1;
        });
      }, 1200 / speed);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, speed, totalImages]);

  // Navigation
  const goTo = useCallback(
    (idx: number) => {
      setCurrentIndex(
        Math.max(
          0,
          Math.min(totalImages - 1, idx)
        )
      );
    },
    [totalImages]
  );

  // NORMAL UX
  const goPrev = useCallback(() => {
    goTo(currentIndex - 1);
  }, [goTo, currentIndex]);

  const goNext = useCallback(() => {
    goTo(currentIndex + 1);
  }, [goTo, currentIndex]);

  const goFirst = useCallback(() => {
    goTo(0);
  }, [goTo]);

  const goLast = useCallback(() => {
    goTo(totalImages - 1);
  }, [goTo, totalImages]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const cycleSpeed = useCallback(() => {
    setSpeedIndex(
      (prev) => (prev + 1) % SPEEDS.length
    );
  }, []);

  const openLightbox = () => {
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setIsPlaying(false);
  };

  const progress =
    totalImages > 1
      ? (currentIndex / (totalImages - 1)) * 100
      : 0;

  if (!current || totalImages === 0) {
    return null;
  }

  return (
    <>
      {/* Strip */}
      <div className="bg-white dark:bg-dark-card border-t dark:border-dark-border p-2 sm:p-3 flex flex-col gap-2 sm:gap-3">
        {/* Thumbnail */}
        <div
          className="w-full sm:w-[110px] h-[90px] sm:h-[70px] rounded-lg overflow-hidden flex-shrink-0 relative cursor-pointer group"
          onClick={openLightbox}
        >
          <img
            src={current.thumbnail}
            alt="camera"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-center justify-center">
  <button
    onClick={(e) => {
      e.stopPropagation();
      togglePlay();
    }}
    className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center transition-colors"
  >
    {isPlaying ? (
      <IconPlayerPause
        size={20}
        className="text-white"
        stroke={2}
      />
    ) : (
      <IconPlayerPlay
        size={20}
        className="text-white"
        stroke={2}
      />
    )}
  </button>
</div>

          {current.type === "ai" && (
            <span className="absolute top-1 right-1 text-[9px] bg-amber-500 text-white font-bold px-1.5 py-0.5 rounded">
              AI
            </span>
          )}

          <div className="absolute bottom-1 left-1 bg-black/60 rounded px-1 py-0.5">
            <span className="text-[9px] text-white font-medium">
              {current.displayTime}
            </span>
          </div>

          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
            <IconMaximize
              size={20}
              className="text-white opacity-0 group-hover:opacity-100 transition-opacity"
              stroke={1.5}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex-1 min-w-0">
          {/* Info */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1.5">
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-[#161950] dark:text-white truncate">
                {current.displayDate} · {current.displayTime}
              </p>

              <p className="text-[10px] text-gray-400 font-mono">
                {current.lat.toFixed(4)},{" "}
                {current.lng.toFixed(4)}
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {current.type === "ai" && (
                <span className="flex items-center gap-1 text-[10px] bg-amber-50 text-amber-600 border border-amber-200 rounded-full px-2 py-0.5 font-semibold">
                  <IconAlertTriangle
                    size={10}
                    stroke={2}
                  />
                  {current.aiLabel}
                </span>
              )}

              <button
                onClick={openLightbox}
                className="text-gray-400 hover:text-[#161950] transition-colors p-0.5"
                title="Expand image"
              >
                <IconMaximize
                  size={14}
                  stroke={1.5}
                />
              </button>

              {onClose && (
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 p-0.5"
                >
                  <IconX
                    size={14}
                    stroke={1.5}
                  />
                </button>
              )}
            </div>
          </div>

          {/* Progress */}
          <div className="relative mb-2">
            <div className="w-full h-1.5 bg-gray-200 dark:bg-dark-border rounded-full">
              <div
                className="h-1.5 bg-[#161950] dark:bg-[#465FFF] rounded-full relative transition-all"
                style={{
                  width: `${progress}%`,
                }}
              >
                <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#161950] dark:bg-[#465FFF] rounded-full shadow-md block" />
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={totalImages - 1}
              step={1}
              value={currentIndex}
              onChange={(e) => {
                setIsPlaying(false);
                goTo(Number(e.target.value));
              }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <Lightbox
          images={sortedImages}
          index={currentIndex}
          isPlaying={isPlaying}
          speed={speed}
          onTogglePlay={togglePlay}
          onCycleSpeed={cycleSpeed}
          onClose={closeLightbox}
          onPrev={goPrev}
          onNext={goNext}
          onFirst={goFirst}
          onLast={goLast}
        />
      )}
    </>
  );
};

export default ImageViewer;