// features/camera/components/ImageViewer.tsx
import { useState, useEffect, useCallback, useRef } from "react";
import { TripImage } from "../types/camera.types";
import {
  IconPlayerSkipBack,
  IconPlayerTrackPrev,
  IconPlayerPlay,
  IconPlayerPause,
  IconPlayerTrackNext,
  IconPlayerSkipForward,
  IconX,
  IconChevronLeft,
  IconChevronRight,
  IconAlertTriangle,
} from "@tabler/icons-react";

// ─── Props ────────────────────────────────────────────────────────────────────

interface ImageViewerProps {
  images: TripImage[];
  initialIndex?: number;
  onClose?: () => void; // if provided, shows as a lightbox
}

// ─── Speed options ────────────────────────────────────────────────────────────
const SPEEDS = [0.5, 1, 1.5, 2, 4];

// ─── Lightbox overlay ─────────────────────────────────────────────────────────
const Lightbox = ({
  images,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  images: TripImage[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) => {
  const img = images[index];
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, onPrev, onNext]);

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
        onClick={onClose}
      >
        <IconX size={28} stroke={1.5} />
      </button>

      <button
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors bg-black/40 rounded-full p-2"
        onClick={(e) => { e.stopPropagation(); onPrev(); }}
      >
        <IconChevronLeft size={28} stroke={1.5} />
      </button>

      <div className="max-w-[1000px] w-full mx-4 sm:mx-16" onClick={(e) => e.stopPropagation()}>
        <img
          src={img.url}
          alt={img.aiLabel ?? "Trip image"}
          className="w-full max-h-[80vh] object-contain rounded-lg"
        />
        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div>
            <p className="text-white text-[14px] font-semibold">
              {img.displayDate} · {img.displayTime}
            </p>
            <p className="text-gray-400 text-[12px] font-mono">
              {img.lat.toFixed(4)}, {img.lng.toFixed(4)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {img.type === "ai" && (
              <span className="flex items-center gap-1.5 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full px-3 py-1 text-[11px] font-semibold">
                <IconAlertTriangle size={12} stroke={1.5} />
                {img.aiLabel}
              </span>
            )}
            <span className="text-gray-400 text-[12px]">
              {index + 1} / {images.length}
            </span>
          </div>
        </div>
      </div>

      <button
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors bg-black/40 rounded-full p-2"
        onClick={(e) => { e.stopPropagation(); onNext(); }}
      >
        <IconChevronRight size={28} stroke={1.5} />
      </button>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const ImageViewer = ({ images, initialIndex = 0, onClose }: ImageViewerProps) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1); // default 1×
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const speed = SPEEDS[speedIndex];
  const totalImages = images.length;
  const current = images[currentIndex];

  // Sync when initialIndex changes (e.g. clicking AI detection)
  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  // Auto-play
  useEffect(() => {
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
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, speed, totalImages]);

  const goTo = useCallback((idx: number) => {
    setCurrentIndex(Math.max(0, Math.min(totalImages - 1, idx)));
  }, [totalImages]);

  const goFirst = () => goTo(0);
  const goPrev  = () => goTo(currentIndex - 1);
  const goNext  = () => goTo(currentIndex + 1);
  const goLast  = () => goTo(totalImages - 1);
  const togglePlay = () => setIsPlaying((p) => !p);
  const cycleSpeed = () => setSpeedIndex((i) => (i + 1) % SPEEDS.length);

  const progress = totalImages > 1 ? (currentIndex / (totalImages - 1)) * 100 : 0;

  if (!current || totalImages === 0) return null;

  return (
    <>
      <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border p-3 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 flex-shrink-0">
        {/* Thumbnail — click to open lightbox */}
        <div
          className="w-full sm:w-[130px] h-[160px] sm:h-[78px] rounded-lg overflow-hidden flex-shrink-0 relative cursor-pointer group"
          onClick={() => setLightboxOpen(true)}
        >
          <img
            src={current.thumbnail}
            alt="camera"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {current.type === "ai" && (
            <div className="absolute inset-0 bg-amber-500/20 flex items-center justify-center">
              <span className="text-[9px] bg-amber-500 text-white font-bold px-1.5 py-0.5 rounded absolute top-1 right-1">
                AI
              </span>
            </div>
          )}
          <div className="absolute bottom-1 left-1 bg-black/60 rounded px-1 py-0.5">
            <span className="text-[9px] text-white font-medium">{current.displayTime}</span>
          </div>
          {/* play icon overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white text-[20px]">⤢</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#161950] dark:text-white">
                {current.displayDate} · {current.displayTime}
              </p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                {current.lat.toFixed(4)}, {current.lng.toFixed(4)}
              </p>
            </div>
            {current.type === "ai" && (
              <span className="flex items-center gap-1 text-[10px] bg-amber-50 text-amber-600 border border-amber-200 rounded-full px-2 py-0.5 font-semibold">
                <IconAlertTriangle size={10} stroke={2} />
                {current.aiLabel}
              </span>
            )}
          </div>

          {/* Scrubber */}
          <div className="relative mb-2.5">
            {/* Progress track */}
            <div className="w-full h-1.5 bg-gray-200 dark:bg-dark-border rounded-full">
              <div
                className="h-1.5 bg-[#161950] dark:bg-[#465FFF] rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#161950] dark:bg-[#465FFF] rounded-full shadow-md block" />
              </div>
            </div>
            {/* Invisible range input for scrubbing */}
            <input
              type="range"
              min={0}
              max={totalImages - 1}
              step={1}
              value={currentIndex}
              onChange={(e) => { setIsPlaying(false); goTo(Number(e.target.value)); }}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </div>

          {/* Playback buttons + counter + speed */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {[
                { icon: <IconPlayerSkipBack  size={13} stroke={1.5} />, action: goFirst,   label: "first"   },
                { icon: <IconPlayerTrackPrev size={13} stroke={1.5} />, action: goPrev,    label: "prev"    },
                {
                  icon: isPlaying
                    ? <IconPlayerPause size={13} stroke={1.5} />
                    : <IconPlayerPlay  size={13} stroke={1.5} />,
                  action: togglePlay,
                  label: "play",
                  primary: true,
                },
                { icon: <IconPlayerTrackNext size={13} stroke={1.5} />, action: goNext,   label: "next"    },
                { icon: <IconPlayerSkipForward size={13} stroke={1.5} />, action: goLast, label: "last"    },
              ].map(({ icon, action, label, primary }) => (
                <button
                  key={label}
                  onClick={action}
                  className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
                    primary
                      ? "bg-[#161950] dark:bg-[#465FFF] border-[#161950] dark:border-[#465FFF] text-white hover:bg-[#0e1340] dark:hover:bg-[#3550ee]"
                      : "border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-hover"
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-2">
              <span className="text-[11px] text-gray-400 dark:text-gray-500">
                {currentIndex + 1} / {totalImages}
              </span>
              <button
                onClick={cycleSpeed}
                className="text-[11px] border border-gray-200 dark:border-dark-border rounded-[5px] px-2 py-0.5 text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-hover font-medium transition-colors min-w-[56px]"
              >
                {speed}× Speed
              </button>
            </div>
          </div>
        </div>

        {/* Close button (when used as a lightbox trigger from InfoPanel) */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
          >
            <IconX size={16} stroke={1.5} />
          </button>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <Lightbox
          images={images}
          index={currentIndex}
          onClose={() => setLightboxOpen(false)}
          onPrev={goPrev}
          onNext={goNext}
        />
      )}
    </>
  );
};

export default ImageViewer;
