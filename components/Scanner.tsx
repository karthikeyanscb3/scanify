
import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { ICONS } from '../constants';

interface ScannerProps {
  onScan: (barcode: string) => void;
  onError: (error: string) => void;
}

const Scanner: React.FC<ScannerProps> = ({ onScan, onError }) => {
  const [isReady, setIsReady] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const scannerId = "reader";
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const html5QrCode = new Html5Qrcode(scannerId);
    html5QrCodeRef.current = html5QrCode;

    const config = { 
      fps: 15, 
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1.0
    };

    // Start the camera specifically in 'environment' mode (back camera)
    html5QrCode.start(
      { facingMode: "environment" },
      config,
      (decodedText) => {
        // Success: stop scanning and return data
        html5QrCode.stop().then(() => {
          onScan(decodedText);
        }).catch(() => {
          onScan(decodedText);
        });
      },
      undefined // ignore errors for smoother performance
    )
    .then(() => {
      setIsReady(true);
    })
    .catch((err) => {
      console.error("Camera start error:", err);
      setPermissionError(true);
      onError("Camera access denied or not available. Please check permissions.");
    });

    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch(console.error);
      }
    };
  }, [onScan, onError]);

  return (
    <div className="w-full flex flex-col items-center gap-6 p-4">
      <div className="relative w-full max-w-sm aspect-square overflow-hidden rounded-[2.5rem] border-4 border-white shadow-2xl bg-black group">
        {/* The Camera Feed */}
        <div id={scannerId} className="w-full h-full object-cover"></div>

        {/* Custom UI Overlay */}
        {isReady && (
          <div className="absolute inset-0 pointer-events-none z-10">
            {/* Darkened mask around the scan area */}
            <div className="absolute inset-0 bg-black/30"></div>
            
            {/* The Scanning Box */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] border-2 border-white/20 rounded-2xl overflow-hidden">
              {/* Corner Brackets */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-500 rounded-tl-lg"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-indigo-500 rounded-tr-lg"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-indigo-500 rounded-bl-lg"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-500 rounded-br-lg"></div>
              
              {/* Animated Scanning Line */}
              <div className="w-full h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_15px_rgba(79,70,229,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
            </div>
          </div>
        )}

        {/* Loading / Error States */}
        {!isReady && !permissionError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 text-white z-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4"></div>
            <p className="text-sm font-medium animate-pulse text-gray-400">Initializing camera...</p>
          </div>
        )}

        {permissionError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 text-white p-8 text-center z-20">
            <div className="mb-4 text-red-500">{ICONS.Error}</div>
            <p className="text-lg font-bold mb-2">Camera Blocked</p>
            <p className="text-sm text-gray-400">Please enable camera permissions in your browser settings to scan products.</p>
          </div>
        )}
      </div>
      
      <div className="text-center space-y-2">
        <p className="text-gray-500 font-medium">Position the code inside the square</p>
        <div className="flex items-center justify-center gap-2 text-indigo-600 text-xs font-semibold bg-indigo-50 px-4 py-2 rounded-full">
          {ICONS.Info}
          <span>Supports Barcodes & QR Codes</span>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          50% { transform: translateY(246px); }
          100% { transform: translateY(0); }
        }
        #reader video {
          object-fit: cover !important;
          width: 100% !important;
          height: 100% !important;
        }
      `}</style>
    </div>
  );
};

export default Scanner;
