// features/camera/components/InfoPanel.tsx

import { useState } from "react";
import { Trip, TripImage } from "../types/camera.types";
import { IconX, IconAlertTriangle } from "@tabler/icons-react";

// ─── Props ─────────────────────────────────────────────

interface InfoPanelProps {
  trip: Trip;
  vehicleId: string;
  onImageClick: (image: TripImage) => void;
}

// ─── UI Components ─────────────────────────────────────

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-3 py-2 border-b border-gray-50 dark:border-dark-border last:border-0">
    <span className="text-[11px] text-gray-400 dark:text-gray-500">{label}</span>
    <span className="min-w-0 text-right text-[11px] font-semibold text-[#161950] dark:text-gray-200 break-words">{value}</span>
  </div>
);

const PanelCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border px-4 py-3">
    <p className="text-[13px] font-bold text-[#161950] dark:text-white mb-2">{title}</p>
    {children}
  </div>
);

// ─── AI Gallery Modal ───────────────────────────────────

interface AiGalleryModalProps {
  images: TripImage[];
  onClose: () => void;
  onImageClick: (img: TripImage) => void;
}

const AiGalleryModal = ({ images, onClose, onImageClick }: AiGalleryModalProps) => (
  <div
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50"
    onClick={onClose}
  >
    <div
      className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl max-w-[800px] w-full mx-4 max-h-[80vh] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-dark-border">
        <div className="flex items-center gap-2">
          <IconAlertTriangle size={16} className="text-amber-500" />
          <p className="text-[14px] font-bold text-[#161950] dark:text-white">
            AI Detections ({images.length})
          </p>
        </div>

        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
          <IconX size={18} />
        </button>
      </div>

      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto">
        {images.map((img) => (
          <div
            key={img.id}
            className="relative cursor-pointer rounded-xl overflow-hidden border dark:border-dark-border"
            onClick={() => { onImageClick(img); onClose(); }}
          >
            <img src={img.thumbnail} alt={img.aiLabel} className="w-full h-[120px] object-cover" />
            <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/60">
              <p className="text-[10px] text-white">{img.aiLabel}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Main Component ─────────────────────────────────────

const InfoPanel = ({ trip, vehicleId, onImageClick }: InfoPanelProps) => {
  const [showAiGallery, setShowAiGallery] = useState(false);

  const aiImages   = trip.images?.filter((img) => img.type === "ai")   || [];
  const liveImages = trip.images?.filter((img) => img.type === "live") || [];
  const previewAiImages = aiImages.slice(0, 2);
  const remainingAi = aiImages.length - previewAiImages.length;

  return (
    <>
      <div className="w-full xl:w-[240px] xl:min-w-[240px] grid grid-cols-1 sm:grid-cols-2 xl:flex xl:flex-col gap-3 overflow-visible xl:overflow-y-auto">

        <PanelCard title="Device INFO">
          <Row label="Device" value={trip.device?.qr || "NA"} />
          <Row label="IMEI"   value={trip.device?.imei || "NA"} />
        </PanelCard>

        <PanelCard title="Trip Details">
          <Row label="Trip No"    value={trip.name || "-"} />
          <Row label="Vehicle"    value={vehicleId} />
          <Row
  label="Trip Start"
  value={
    trip.startTime
      ? new Date(trip.startTime).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-"
  }
/>

<Row
  label="Trip End"
  value={
    trip.endTime && trip.endTime !== "--"
      ? new Date(trip.endTime).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-"
  }
/>
        </PanelCard>

        {/* Image Counts */}
        <PanelCard title="Image Counts">
          <div className="flex">
            <div className="flex-1 text-center">
              <p className="text-[20px] font-bold dark:text-white">{trip.images?.length || 0}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">Total</p>
            </div>
            <div className="flex-1 text-center">
              <p className="text-[20px] font-bold text-green-500">{liveImages.length}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">Live</p>
            </div>
            <div className="flex-1 text-center">
              <p className="text-[20px] font-bold text-red-500">{aiImages.length}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">AI</p>
            </div>
          </div>
        </PanelCard>

        {/* AI Detection */}
        <PanelCard title="AI Detection">
          {aiImages.length === 0 ? (
            <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center py-3">
              No AI alerts detected
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {previewAiImages.map((img) => (
                <div key={img.id} className="cursor-pointer" onClick={() => onImageClick(img)}>
                  <img src={img.thumbnail} className="rounded-lg h-[70px] w-full object-cover" />
                </div>
              ))}

              {remainingAi > 0 && (
                <button
                  onClick={() => setShowAiGallery(true)}
                  className="bg-gray-700 dark:bg-dark-border text-white text-sm rounded-lg"
                >
                  +{remainingAi}
                </button>
              )}
            </div>
          )}
        </PanelCard>
      </div>

      {/* Modal */}
      {showAiGallery && (
        <AiGalleryModal
          images={aiImages}
          onClose={() => setShowAiGallery(false)}
          onImageClick={onImageClick}
        />
      )}
    </>
  );
};

export default InfoPanel;
