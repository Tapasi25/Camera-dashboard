// src/features/challan/pages/ChallanPage.tsx
// Challan creation with QR-based camera tracking link generation.

import { useState } from "react";
import {
  IconQrcode,
  IconLink,
  IconCheck,
  IconAlertCircle,
  IconExternalLink,
  IconCopy,
  IconArrowLeft,
  IconLoader2,
  IconMapPin,
  IconTruck,
} from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../../components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import QRScanner from "../components/QRScanner";
import { generateTrackingLink } from "@/api/trackingLink";
import type { ChallanFormData, ChallanFormErrors } from "../types/challan.types";

const FIELD_LABELS: Record<keyof ChallanFormData, string> = {
  cameraId: "Camera ID",
  vehicleNumber: "Vehicle Number",
  sourceLocation: "Source Location",
  destinationLocation: "Destination Location",
};

const validate = (data: ChallanFormData): ChallanFormErrors => {
  const errors: ChallanFormErrors = {};
  if (!data.cameraId.trim()) errors.cameraId = "Camera ID is required";
  if (!data.vehicleNumber.trim()) errors.vehicleNumber = "Vehicle number is required";
  if (!data.sourceLocation.trim()) errors.sourceLocation = "Source location is required";
  if (!data.destinationLocation.trim()) errors.destinationLocation = "Destination location is required";
  return errors;
};

const ChallanPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState<ChallanFormData>({
    cameraId: "",
    vehicleNumber: "",
    sourceLocation: "",
    destinationLocation: "",
  });
  const [errors, setErrors] = useState<ChallanFormErrors>({});
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [trackingUrl, setTrackingUrl] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleChange = (field: keyof ChallanFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleQRDetected = (value: string) => {
    setShowScanner(false);
    setForm((prev) => ({ ...prev, cameraId: value }));
    if (errors.cameraId) setErrors((prev) => ({ ...prev, cameraId: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setTrackingUrl(null);

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setLoading(true);
      const response = await generateTrackingLink({
        cameraId: form.cameraId.trim(),
        vehicleNumber: form.vehicleNumber.trim(),
        sourceLocation: form.sourceLocation.trim(),
        destinationLocation: form.destinationLocation.trim(),
      });

      if (!response.status) {
        setApiError(response.message || "Failed to generate tracking link.");
        return;
      }

      setTrackingUrl(response.trackingUrl);
    } catch (err: any) {
      setApiError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!trackingUrl) return;
    await navigator.clipboard.writeText(trackingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setForm({ cameraId: "", vehicleNumber: "", sourceLocation: "", destinationLocation: "" });
    setErrors({});
    setTrackingUrl(null);
    setApiError(null);
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <DashboardLayout>
      {/* Top Bar */}
      <div className="
        bg-white dark:bg-dark-card rounded-xl border border-gray-100 dark:border-dark-border
        px-5 py-4 flex items-center gap-3
        transition-all duration-300 ease-in-out
        hover:shadow-lg hover:-translate-y-[2px]
      ">
        <button
          onClick={() => navigate("/dashboard")}
          className="text-gray-400 hover:text-[#161950] dark:hover:text-white transition"
        >
          <IconArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-[#161950] dark:text-white leading-tight">
            Create Challan
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Scan camera QR code to generate a vehicle tracking link
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="max-w-2xl mx-auto space-y-5">

          {/* Success result card */}
          {trackingUrl && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700/50 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-400 font-semibold text-sm">
                <IconCheck size={18} />
                Tracking link generated successfully
              </div>
              <div className="flex items-center gap-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-lg px-3 py-2.5">
                <IconLink size={14} className="text-gray-400 shrink-0" />
                <span className="text-sm text-gray-700 dark:text-gray-200 truncate flex-1 font-mono">
                  {trackingUrl}
                </span>
                <button
                  onClick={handleCopy}
                  title="Copy URL"
                  className="text-gray-400 hover:text-[#465FFF] dark:hover:text-[#465FFF] transition shrink-0"
                >
                  {copied ? (
                    <IconCheck size={15} className="text-green-500" />
                  ) : (
                    <IconCopy size={15} />
                  )}
                </button>
                <a
                  href={trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-[#465FFF] transition shrink-0"
                  title="Open link"
                >
                  <IconExternalLink size={15} />
                </a>
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleReset}
                  className="text-xs"
                >
                  Create another
                </Button>
              </div>
            </div>
          )}

          {/* API error banner */}
          {apiError && (
            <div className="flex items-start gap-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 rounded-xl px-4 py-3 text-red-600 dark:text-red-400 text-sm">
              <IconAlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Form */}
          {!trackingUrl && (
            <form onSubmit={handleSubmit} noValidate>
              <div className="bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border rounded-xl p-6 space-y-5">

                {/* Camera ID */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#161950] dark:text-gray-200">
                    {FIELD_LABELS.cameraId}
                    <span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <Input
                        value={form.cameraId}
                        onChange={(e) => handleChange("cameraId", e.target.value)}
                        placeholder="e.g. CAM123456"
                        className={errors.cameraId ? "border-red-400 focus-visible:ring-red-400" : ""}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowScanner(true)}
                      title="Scan QR code"
                      className="shrink-0 gap-1.5"
                    >
                      <IconQrcode size={16} />
                      Scan QR
                    </Button>
                  </div>
                  {errors.cameraId && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <IconAlertCircle size={12} /> {errors.cameraId}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    Scan the QR code on the camera device or enter the ID manually
                  </p>
                </div>

                {/* Vehicle Number */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#161950] dark:text-gray-200">
                    {FIELD_LABELS.vehicleNumber}
                    <span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <div className="relative">
                    <IconTruck
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                    <Input
                      value={form.vehicleNumber}
                      onChange={(e) =>
                        handleChange("vehicleNumber", e.target.value.toUpperCase())
                      }
                      placeholder="e.g. MH12AB1234"
                      className={`pl-8 ${errors.vehicleNumber ? "border-red-400 focus-visible:ring-red-400" : ""}`}
                    />
                  </div>
                  {errors.vehicleNumber && (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <IconAlertCircle size={12} /> {errors.vehicleNumber}
                    </p>
                  )}
                </div>

                {/* Source / Destination — side by side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Source Location */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#161950] dark:text-gray-200">
                      {FIELD_LABELS.sourceLocation}
                      <span className="text-red-500 ml-0.5">*</span>
                    </label>
                    <div className="relative">
                      <IconMapPin
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500 pointer-events-none"
                      />
                      <Input
                        value={form.sourceLocation}
                        onChange={(e) => handleChange("sourceLocation", e.target.value)}
                        placeholder="e.g. Mumbai Warehouse"
                        className={`pl-8 ${errors.sourceLocation ? "border-red-400 focus-visible:ring-red-400" : ""}`}
                      />
                    </div>
                    {errors.sourceLocation && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <IconAlertCircle size={12} /> {errors.sourceLocation}
                      </p>
                    )}
                  </div>

                  {/* Destination Location */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#161950] dark:text-gray-200">
                      {FIELD_LABELS.destinationLocation}
                      <span className="text-red-500 ml-0.5">*</span>
                    </label>
                    <div className="relative">
                      <IconMapPin
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none"
                      />
                      <Input
                        value={form.destinationLocation}
                        onChange={(e) => handleChange("destinationLocation", e.target.value)}
                        placeholder="e.g. Pune Hub"
                        className={`pl-8 ${errors.destinationLocation ? "border-red-400 focus-visible:ring-red-400" : ""}`}
                      />
                    </div>
                    {errors.destinationLocation && (
                      <p className="text-xs text-red-500 flex items-center gap-1">
                        <IconAlertCircle size={12} /> {errors.destinationLocation}
                      </p>
                    )}
                  </div>
                </div>

                {/* Request preview */}
                {form.cameraId && form.vehicleNumber && (
                  <div className="bg-gray-50 dark:bg-dark-hover rounded-lg px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    <span className="text-gray-400">POST</span>{" "}
                    <span className="text-[#465FFF]">/api/camera/tracking-link</span>
                    <br />
                    {"{"} <br />
                    {`  "cameraId": `}
                    <span className="text-green-600 dark:text-green-400">"{form.cameraId}"</span>,
                    <br />
                    {`  "vehicleNumber": `}
                    <span className="text-green-600 dark:text-green-400">"{form.vehicleNumber}"</span>
                    {form.sourceLocation || form.destinationLocation ? "," : ""}
                    <br />
                    {form.sourceLocation && (
                      <>
                        {`  "sourceLocation": `}
                        <span className="text-green-600 dark:text-green-400">"{form.sourceLocation}"</span>
                        {form.destinationLocation ? "," : ""}
                        <br />
                      </>
                    )}
                    {form.destinationLocation && (
                      <>
                        {`  "destinationLocation": `}
                        <span className="text-green-600 dark:text-green-400">"{form.destinationLocation}"</span>
                        <br />
                      </>
                    )}
                    {"}"}
                  </div>
                )}

                {/* Submit */}
                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    disabled={loading}
                  >
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-gradient-to-br from-[#465FFF] to-[#073D93] text-white hover:opacity-90 gap-2"
                  >
                    {loading ? (
                      <>
                        <IconLoader2 size={15} className="animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <IconLink size={15} />
                        Generate Tracking Link
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          )}

          {/* Info box */}
          <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-700/30 rounded-xl px-4 py-3 text-xs text-blue-600 dark:text-blue-400 space-y-1">
            <p className="font-semibold">How it works</p>
            <ol className="list-decimal list-inside space-y-0.5 text-blue-500 dark:text-blue-400">
              <li>Scan the QR code on the camera device or enter the Camera ID manually</li>
              <li>Fill in the vehicle number and trip route details</li>
              <li>Submit to generate a unique tracking URL</li>
              <li>The URL provides live camera feed and GPS tracking for the trip</li>
            </ol>
          </div>

        </div>
      </div>

      {/* QR Scanner modal */}
      {showScanner && (
        <QRScanner
          onDetected={handleQRDetected}
          onClose={() => setShowScanner(false)}
        />
      )}
    </DashboardLayout>
  );
};

export default ChallanPage;
