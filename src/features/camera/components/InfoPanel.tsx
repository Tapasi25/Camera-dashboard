// features/camera/components/InfoPanel.tsx

import { useState } from "react";
import { Trip, TripImage } from "../types/camera.types";

import {
  IconX,
  IconAlertTriangle,
  IconMaximize,
} from "@tabler/icons-react";

// ─────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────
interface InfoPanelProps {
  trip: Trip;
  vehicleId: string;
  onImageClick: (
    image: TripImage
  ) => void;

  onShowAllImages: () => void;
}
// ─────────────────────────────────────────────────────────────
// UI Components
// ─────────────────────────────────────────────────────────────

const Row = ({
  label,
  value,
}: {
  label: string;
  value: string;
}) => (
  <div className="flex items-start justify-between gap-3 py-2 border-b border-gray-50 dark:border-dark-border last:border-0">
    <span className="text-[11px] text-gray-400 dark:text-gray-500">
      {label}
    </span>

    <span className="min-w-0 text-right text-[11px] font-semibold text-[#161950] dark:text-gray-200 break-words">
      {value}
    </span>
  </div>
);

const PanelCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border px-4 py-3">
    <p className="text-[13px] font-bold text-[#161950] dark:text-white mb-3">
      {title}
    </p>

    {children}
  </div>
);

// ─────────────────────────────────────────────────────────────
// Human Detection Gallery Modal
// ─────────────────────────────────────────────────────────────

interface AiGalleryModalProps {
  images: TripImage[];
  onClose: () => void;
}

const AiGalleryModal = ({
  images,
  onClose,
}: AiGalleryModalProps) => {
  const [selectedImage, setSelectedImage] =
  useState<TripImage | null>(null);

const [displayCount, setDisplayCount] =
  useState(50);

const visibleImages =
  images.slice(0, displayCount);

  return (
    <>
      {/* Gallery Modal */}
      <div
        className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-7xl bg-white dark:bg-dark-card rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-dark-border"
          onClick={(e) =>
            e.stopPropagation()
          }
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-dark-border">
            <div className="flex items-center gap-2">
              <IconAlertTriangle
                size={20}
                className="text-amber-500"
              />

              <h2 className="text-xl font-bold text-[#161950] dark:text-white">
                Human Detections (
                {images.length})
              </h2>
            </div>

           <div className="flex items-center gap-3">

  <div className="flex items-center gap-2">
    <span className="text-xs text-gray-500">
      Show
    </span>

    <select
      value={displayCount}
      onChange={(e) =>
        setDisplayCount(
          Number(e.target.value)
        )
      }
      className="border border-gray-200 rounded-lg px-2 py-1 text-sm bg-white dark:bg-dark-card"
    >
      <option value={50}>50</option>
      <option value={100}>100</option>
      <option value={200}>200</option>
      <option value={300}>300</option>
      <option value={400}>400</option>
      <option value={500}>500</option>
      <option value={999999}>All</option>
    </select>
  </div>

  <button
    onClick={onClose}
    className="w-9 h-9 rounded-full hover:bg-gray-100 dark:hover:bg-dark-border transition-colors flex items-center justify-center"
  >
    <IconX
      size={20}
      className="text-gray-500"
    />
  </button>

</div>
          </div>

          {/* Gallery */}
          <div className="p-5">

  <div className="mb-4 text-sm text-gray-500">
    Showing{" "}
    {Math.min(
      displayCount,
      images.length
    )}{" "}
    of {images.length} detections
  </div>
            {images.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">
                No human detections found
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[70vh] overflow-y-auto pr-1">
                {visibleImages.map((image) => (
                  <button
                    key={image.id}
                    onClick={() =>
                      setSelectedImage(
                        image
                      )
                    }
                    className="group relative overflow-hidden rounded-2xl bg-black aspect-video shadow-sm hover:shadow-xl transition-all duration-300"
                  >
                    {/* Image */}
                    <img
                      src={image.thumbnail}
                      alt="Human Detection"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />

                    {/* Expand Icon */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border border-white/30">
                        <IconMaximize
                          size={22}
                          className="text-white"
                        />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Image Preview */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[10000] bg-black/95 flex items-center justify-center p-4"
          onClick={() =>
            setSelectedImage(null)
          }
        >
          {/* Close */}
          <button
            onClick={() =>
              setSelectedImage(null)
            }
            className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur flex items-center justify-center transition-colors"
          >
            <IconX
              size={22}
              className="text-white"
            />
          </button>

          {/* Large Image */}
          <img
            src={selectedImage.url}
            alt="Preview"
            className="max-w-full max-h-full object-contain rounded-xl"
            onClick={(e) =>
              e.stopPropagation()
            }
          />
        </div>
      )}
    </>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

const InfoPanel = ({
  trip,
  vehicleId,
  onShowAllImages,
}: InfoPanelProps) => {
  const [
    showAiGallery,
    setShowAiGallery,
  ] = useState(false);
  const [
  showAllGallery,
  setShowAllGallery,
] = useState(false);

  // Human detected images only
  const aiImages =
    trip.images?.filter(
      (img) => img.type === "ai"
    ) || [];

  const previewAiImages =
    aiImages.slice(0, 2);

  const remainingAi =
    aiImages.length -
    previewAiImages.length;

  return (
    <>
      <div className="w-full xl:w-[280px] xl:min-w-[280px] grid grid-cols-1 sm:grid-cols-2 xl:flex xl:flex-col gap-3 overflow-visible xl:overflow-y-auto">

        {/* Device Info */}
        <PanelCard title="Device INFO">
          <Row
            label="Device"
            value={
              trip.device?.qr || "NA"
            }
          />

          <Row
            label="IMEI"
            value={
              trip.device?.imei ||
              "NA"
            }
          />
        </PanelCard>

        {/* Trip Details */}
        <PanelCard title="Trip Details">
          <Row
            label="Trip No"
            value={
              trip.name || "-"
            }
          />

          <Row
            label="Vehicle"
            value={vehicleId}
          />

          <Row
            label="Trip Start"
            value={
              trip.startTime
                ? new Date(
                    trip.startTime
                  ).toLocaleString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month:
                        "short",
                      year: "numeric",
                      hour:
                        "2-digit",
                      minute:
                        "2-digit",
                    }
                  )
                : "-"
            }
          />

          <Row
            label="Trip End"
            value={
              trip.endTime &&
              trip.endTime !== "--"
                ? new Date(
                    trip.endTime
                  ).toLocaleString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month:
                        "short",
                      year: "numeric",
                      hour:
                        "2-digit",
                      minute:
                        "2-digit",
                    }
                  )
                : "-"
            }
          />
        </PanelCard>

        {/* Image Counts */}
        <PanelCard title="Image Counts">
          <div className="grid grid-cols-2 gap-3">

            {/* Total */}
            <div className="text-center">
              <p className="text-[24px] font-bold text-[#161950] dark:text-white">
                {
                  trip.images
                    ?.length || 0
                }
              </p>

              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                Total
              </p>
            </div>

            {/* Human */}
            <div className="text-center">
              <p className="text-[24px] font-bold text-red-500">
                {aiImages.length}
              </p>

              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                AI Detected
              </p>
            </div>

          </div>
        </PanelCard>

        {/* Human Detection */}
        <PanelCard title="Human Detection">
          {aiImages.length === 0 ? (
            <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center py-4">
              No human detections found
            </p>
          ) : (
            <div className="space-y-3">

              {/* Preview Images */}
              <div className="grid grid-cols-2 gap-2">

                {previewAiImages.map(
                  (img) => (
                    <button
                      key={img.id}
                      onClick={() =>
                        setShowAiGallery(
                          true
                        )
                      }
                      className="group relative overflow-hidden rounded-xl aspect-video bg-black"
                    >
                      <img
                        src={
                          img.thumbnail
                        }
                        alt="AI Detection"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors" />

                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border border-white/30">
                          <IconMaximize
                            size={18}
                            className="text-white"
                          />
                        </div>
                      </div>
                    </button>
                  )
                )}

              </div>

              {/* View More */}
              <div className="space-y-2">

  <button
    onClick={() =>
      setShowAiGallery(
        true
      )
    }
    className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-border hover:bg-gray-100 dark:hover:bg-dark-border/70 transition-colors text-[12px] font-semibold text-[#161950] dark:text-white"
  >
    View All Human Detections (
    {aiImages.length})
  </button>

  <button
   onClick={() =>
  setShowAllGallery(true)
}
    className="w-full py-2.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-colors text-[12px] font-semibold text-blue-700"
  >
    Show All Images (
    {trip.images?.length || 0}
    )
  </button>

</div>
            </div>
          )}
        </PanelCard>
      </div>

      {/* Modal */}
      {showAiGallery && (
        <AiGalleryModal
          images={aiImages}
          onClose={() =>
            setShowAiGallery(
              false
            )
          }
        />
      )}
      {showAllGallery && (
  <AiGalleryModal
    images={trip.images || []}
    onClose={() =>
      setShowAllGallery(false)
    }
  />
)}
    </>
  );
};

export default InfoPanel;