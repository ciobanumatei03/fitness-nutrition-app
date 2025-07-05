"use client";

import { useState, useEffect, useRef } from "react";
import { logMealAction } from "@/lib/actions";
import { useRouter, useSearchParams } from "next/navigation";
import { X, Camera } from "lucide-react";
import QuantityDialog from "@/components/shared/QuantityDialog";

// Global flag to track if Dynamsoft has been initialized
let isDynamsoftInitialized = false;

export default function QRScanner({ onClose, mealType, onFoodFound }) {
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [scannedFood, setScannedFood] = useState(null);
  const [quantity, setQuantity] = useState("100");
  const [isLoggingMeal, setIsLoggingMeal] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState(null);
  const [showQuantityDialog, setShowQuantityDialog] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const date = searchParams.get("date");

  const cameraViewRef = useRef(null);
  const routerRef = useRef(null);
  const cameraEnhancerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    let resizeCleanup = null;

    const initializeScanner = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Load Dynamsoft library if not already loaded
        if (!window.Dynamsoft) {
          await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src =
              "https://cdn.jsdelivr.net/npm/dynamsoft-barcode-reader-bundle@10.5.3000/dist/dbr.bundle.js";
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
          });
        }

        if (!mounted) return;

        // Initialize license only once globally
        if (!isDynamsoftInitialized) {
          await Dynamsoft.License.LicenseManager.initLicense(
            process.env.NEXT_PUBLIC_BARCODE_SCANNER_KEY
          );
          await Dynamsoft.Core.CoreModule.loadWasm(["dbr"]);
          isDynamsoftInitialized = true;
        }

        if (!mounted) return;

        const cvRouter =
          await Dynamsoft.CVR.CaptureVisionRouter.createInstance();
        const cameraView = await Dynamsoft.DCE.CameraView.createInstance();
        const cameraEnhancer =
          await Dynamsoft.DCE.CameraEnhancer.createInstance(cameraView);

        routerRef.current = cvRouter;
        cameraEnhancerRef.current = cameraEnhancer;

        if (cameraViewRef.current) {
          const cameraElement = cameraView.getUIElement();

          // Style the camera view to fit the container properly
          const styleCameraView = () => {
            cameraElement.style.width = "100%";
            cameraElement.style.height = "100%";
            cameraElement.style.objectFit = "cover";
            cameraElement.style.borderRadius = "12px";
            cameraElement.style.display = "block";

            // Find the video element within the camera view and style it
            const videoElement = cameraElement.querySelector("video");
            if (videoElement) {
              videoElement.style.width = "100%";
              videoElement.style.height = "100%";
              videoElement.style.objectFit = "cover";
              videoElement.style.borderRadius = "12px";
            }
          };

          styleCameraView();

          // Add resize handler to maintain proper sizing
          const handleResize = () => {
            setTimeout(styleCameraView, 100);
          };

          window.addEventListener("resize", handleResize);
          window.addEventListener("orientationchange", handleResize);

          // Store cleanup function
          resizeCleanup = () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("orientationchange", handleResize);
          };

          cameraViewRef.current.appendChild(cameraElement);
        }

        cvRouter.setInput(cameraEnhancer);

        cvRouter.addResultReceiver({
          onCapturedResultReceived: (result) => {
            if (result.barcodeResultItems?.length) {
              for (let item of result.barcodeResultItems) {
                const barcode = item.text;

                if (barcode !== lastScannedCode) {
                  setLastScannedCode(barcode);
                  handleBarcodeScanned(barcode);
                  break;
                }
              }
            }
          },
        });

        const filter = new Dynamsoft.Utility.MultiFrameResultCrossFilter();
        filter.enableResultDeduplication("barcode", true);
        await cvRouter.addResultFilter(filter);

        await cameraEnhancer.open();
        await cvRouter.startCapturing("ReadSingleBarcode");

        setIsScanning(true);
        setIsLoading(false);
      } catch (err) {
        console.error("Scanner initialization error:", err);
        if (mounted) {
          setError("Failed to initialize scanner. Please try again.");
          setIsLoading(false);
        }
      }
    };

    initializeScanner();

    return () => {
      mounted = false;
      if (resizeCleanup) {
        resizeCleanup();
      }
      if (routerRef.current) {
        routerRef.current.dispose();
      }
      if (cameraEnhancerRef.current) {
        cameraEnhancerRef.current.dispose();
      }
    };
  }, []);

  const handleBarcodeScanned = async (barcode) => {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      console.log("🔍 Scanning barcode:", barcode);

      const response = await fetch(`/api/nutrition/scan-qr?barcode=${barcode}`);
      console.log("📡 API Response status:", response.status);

      if (!response.ok) {
        console.error(
          "❌ API Response not OK:",
          response.status,
          response.statusText
        );
        throw new Error(
          `API request failed: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("📦 API Response data:", data);

      if (data.success && data.food) {
        console.log("✅ Food found:", data.food.name);
        setScannedFood(data.food);
        setQuantity("100");
        setShowQuantityDialog(true);

        if (routerRef.current) {
          await routerRef.current.stopCapturing();
        }
      } else {
        console.error("❌ Food not found or API error:", data);
        setError(data.error || "Food not found in database");
      }
    } catch (err) {
      console.error("💥 Error fetching food data:", err);
      setError(`Failed to fetch food data: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const cleanupScanner = () => {
    if (routerRef.current) {
      routerRef.current.dispose();
      routerRef.current = null;
    }
    if (cameraEnhancerRef.current) {
      cameraEnhancerRef.current.dispose();
      cameraEnhancerRef.current = null;
    }
  };

  const handleClose = () => {
    cleanupScanner();
    onClose();
  };

  const handleRetry = () => {
    setScannedFood(null);
    setError(null);
    setLastScannedCode(null);
    setShowQuantityDialog(false);

    if (routerRef.current) {
      routerRef.current.startCapturing("ReadSingleBarcode");
    }
  };

  const handleQuantityDialogCancel = () => {
    setShowQuantityDialog(false);
    cleanupScanner();
    onClose();
  };

  const handleQuantitySubmit = async (e) => {
    e.preventDefault();

    if (!scannedFood || !quantity || parseFloat(quantity) <= 0) {
      alert("Please enter a valid quantity");
      return;
    }

    setIsLoggingMeal(true);

    try {
      const multiplier = parseFloat(quantity) / scannedFood.servingSize;
      const foodData = {
        name: scannedFood.name,
        brand: scannedFood.brand,
        servingSize: parseFloat(quantity),
        servingUnit: scannedFood.servingUnit,
        calories: Math.round(scannedFood.calories * multiplier * 100) / 100,
        protein: Math.round(scannedFood.protein * multiplier * 100) / 100,
        carbs: Math.round(scannedFood.carbs * multiplier * 100) / 100,
        fats: Math.round(scannedFood.fats * multiplier * 100) / 100,
        fiber: Math.round(scannedFood.fiber * multiplier * 100) / 100,
        sugar: Math.round(scannedFood.sugar * multiplier * 100) / 100,
        source: "qr_scan",
        barcode: scannedFood.barcode,
      };

      const formData = new FormData();
      formData.append("mealType", mealType);
      formData.append("foods", JSON.stringify([foodData]));

      const result = await logMealAction(formData, date);

      if (result.success) {
        cleanupScanner();
        onClose();
        router.refresh();
      } else {
        setError(result.error || "Failed to log meal");
      }
    } catch (err) {
      console.error("Error logging meal:", err);
      setError("Failed to log meal. Please try again.");
    } finally {
      setIsLoggingMeal(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[250] flex items-center justify-center p-2 sm:p-4">
      <div className="absolute inset-0" onClick={handleClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full h-full sm:h-auto sm:max-w-lg sm:max-h-[95vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] p-4 rounded-t-2xl flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Camera className="w-6 h-6 text-white" />
            <h3 className="text-lg font-bold text-white">Scan Barcode</h3>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-4 sm:p-6 h-full sm:h-auto">
          {!scannedFood && (
            <>
              <div className="mb-4">
                <div
                  ref={cameraViewRef}
                  className="w-full bg-gray-100 rounded-xl overflow-hidden relative"
                  style={{
                    height: "min(calc(100vh - 200px), 400px)",
                    minHeight: "300px",
                  }}
                >
                  {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                      <div className="text-center">
                        <div className="w-8 h-8 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                        <p className="text-gray-600">Initializing scanner...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {isScanning && (
                <div className="text-center mb-4">
                  <p className="text-gray-600 mb-2 text-sm sm:text-base">
                    Point your camera at a barcode
                  </p>
                  <p className="text-gray-500 text-xs sm:text-sm mb-2">
                    Hold your phone steady and ensure good lighting
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-green-600">Scanning...</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-red-700 text-sm">{error}</p>
                  <button
                    onClick={handleRetry}
                    className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
                  >
                    Try again
                  </button>
                </div>
              )}
            </>
          )}

          {scannedFood && !showQuantityDialog && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✅</span>
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">
                Food Found!
              </h4>
              <p className="text-gray-600 mb-4">{scannedFood.name}</p>
              <p className="text-sm text-gray-500">
                Opening quantity dialog...
              </p>
            </div>
          )}
        </div>
      </div>

      {showQuantityDialog && scannedFood && (
        <QuantityDialog
          food={scannedFood}
          quantity={quantity}
          setQuantity={setQuantity}
          onSubmit={handleQuantitySubmit}
          onCancel={handleQuantityDialogCancel}
          isLogging={isLoggingMeal}
          mealType={mealType}
        />
      )}
    </div>
  );
}
