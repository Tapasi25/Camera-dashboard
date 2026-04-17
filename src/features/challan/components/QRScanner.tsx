// src/features/challan/components/QRScanner.tsx
// Uses html5-qrcode for reliable QR scanning across all modern browsers.

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { IconQrcode, IconX, IconAlertCircle } from "@tabler/icons-react";

interface QRScannerProps {
  onDetected: (value: string) => void;
  onClose: () => void;
}

const SCANNER_ID = "qr-scanner-region";

const QRScanner = ({ onDetected, onClose }: QRScannerProps) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    let scanner: Html5Qrcode | null = null;

    const start = async () => {
      try {
        scanner = new Html5Qrcode(SCANNER_ID);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            // QR detected — stop scanner and return value
            scanner!.stop().catch(() => {});
            onDetected(decodedText);
          },
          () => {
            // scan frame with no QR — silently ignore
          }
        );

        setStarted(true);
      } catch (err: any) {
        const msg =
          err?.message?.toLowerCase().includes("permission")
          || err?.name === "NotAllowedError"
            ? "Camera access denied. Please allow camera permission in your browser and try again."
            : err?.message?.toLowerCase().includes("not found")
            ? "No camera found on this device."
            : "Could not start camera. Please check browser permissions.";
        setError(msg);
      }
    };

    start();

    return () => {
      // Cleanup on unmount
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [onDetected]);

  const handleClose = () => {
    if (scannerRef.current) {
      scannerRef.current.stop().catch(() => {});
      scannerRef.current = null;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b dark:border-dark-border">
          <div className="flex items-center gap-2 text-[#161950] dark:text-white font-semibold text-sm">
            <IconQrcode size={18} />
            Scan Camera QR Code
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
          >
            <IconX size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          {/* Error state */}
          {error ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <IconAlertCircle size={32} className="text-red-400" />
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={handleClose}
                className="text-sm text-[#465FFF] hover:underline"
              >
                Enter Camera ID manually
              </button>
            </div>
          ) : (
            <>
              {/* Scanner viewport — html5-qrcode renders into this div */}
              <div className="rounded-xl overflow-hidden bg-black">
                <div id={SCANNER_ID} className="w-full" />
              </div>

              {!started && (
                <p className="text-xs text-center text-gray-400 dark:text-gray-500">
                  Starting camera...
                </p>
              )}

              {started && (
                <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                  Point camera at the QR code on the device
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
