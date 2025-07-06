"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { X, Camera, RefreshCw } from "lucide-react";
import QuantityDialog from "@/components/shared/QuantityDialog";
import { logMealAction } from "@/lib/actions";

let isDynamsoftInitialized = false;

export default function QRScanner({ onClose, mealType, onFoodFound }) {
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [scannedFood, setScannedFood] = useState(null);
  const [quantity, setQuantity] = useState("100");
  const lastScannedCodeRef = useRef(null);
  const [showQuantityDialog, setShowQuantityDialog] = useState(false);
  const [isLoggingMeal, setIsLoggingMeal] = useState(false);

  const searchParams = useSearchParams();
  const date = searchParams.get("date");

  const cameraViewRef = useRef(null);
  const routerRef = useRef(null);
  const cameraEnhancerRef = useRef(null);
  const observerRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    const initializeScanner = async () => {
      try {
        setIsLoading(true);
        setError(null);

        if (!mounted) return;

        // Initialize license once
        if (!isDynamsoftInitialized) {
          await Dynamsoft.License.LicenseManager.initLicense(
            process.env.NEXT_PUBLIC_BARCODE_SCANNER_KEY
          );
          await Dynamsoft.Core.CoreModule.loadWasm(["dbr"]);
          isDynamsoftInitialized = true;
        }

        if (!mounted) return;

        // Create scanner instances
        const cvRouter =
          await Dynamsoft.CVR.CaptureVisionRouter.createInstance();
        const cameraView = await Dynamsoft.DCE.CameraView.createInstance();
        const cameraEnhancer =
          await Dynamsoft.DCE.CameraEnhancer.createInstance(cameraView);

        routerRef.current = cvRouter;
        cameraEnhancerRef.current = cameraEnhancer;

        // Setup camera view with styling
        if (cameraViewRef.current && mounted) {
          // Clear any existing content first
          cameraViewRef.current.innerHTML = "";

          const cameraElement = cameraView.getUIElement();

          // Style the camera element
          cameraElement.style.width = "100%";
          cameraElement.style.height = "400px";
          cameraElement.style.borderRadius = "16px";
          cameraElement.style.overflow = "hidden";
          cameraElement.style.boxShadow =
            "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)";

          cameraViewRef.current.appendChild(cameraElement);

          // Style video and scan region
          const styleElements = () => {
            if (!mounted) return;
            const video = cameraElement.querySelector("video");
            if (video) {
              video.style.objectFit = "cover";
              video.style.width = "100%";
              video.style.height = "100%";
              video.style.borderRadius = "16px";
            }

            const scanRegion = cameraElement.querySelector(
              '[class*="dce-scanarea"]'
            );
            if (scanRegion) {
              scanRegion.style.borderColor = "#6366f1";
              scanRegion.style.borderWidth = "3px";
              scanRegion.style.borderRadius = "12px";
            }
          };

          // Apply styles immediately and watch for changes
          styleElements();
          const observer = new MutationObserver(styleElements);
          observer.observe(cameraElement, { childList: true, subtree: true });
          observerRef.current = observer;
        }

        if (!mounted) return;

        // Setup barcode detection
        cvRouter.setInput(cameraEnhancer);
        cvRouter.addResultReceiver({
          onCapturedResultReceived: async (result) => {
            if (!mounted) return;
            if (result.barcodeResultItems?.length) {
              for (let item of result.barcodeResultItems) {
                const barcode = item.text;
                if (barcode !== lastScannedCodeRef.current) {
                  lastScannedCodeRef.current = barcode;
                  await routerRef.current.stopCapturing();
                  handleBarcodeScanned(barcode);
                  break;
                }
              }
            }
          },
        });

        // Add deduplication filter
        const filter = new Dynamsoft.Utility.MultiFrameResultCrossFilter();
        filter.enableResultDeduplication("text", true);
        await cvRouter.addResultFilter(filter);

        // Start camera
        await cameraEnhancer.open();
        await cvRouter.startCapturing("ReadSingleBarcode");

        if (mounted) {
          setIsScanning(true);
          setIsLoading(false);
        }
      } catch (err) {
        console.error("Scanner error:", err);
        if (mounted) {
          setError("Failed to initialize scanner. Please try again.");
          setIsLoading(false);
        }
      }
    };

    initializeScanner();

    return () => {
      mounted = false;
      // Disconnect observer first
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }

      // Synchronous cleanup to prevent double cameras
      try {
        if (routerRef.current) {
          try {
            routerRef.current.stopCapturing();
          } catch (e) {
            // Ignore errors during unmount
          }
          try {
            routerRef.current.dispose();
          } catch (e) {
            // Ignore errors during unmount
          }
          routerRef.current = null;
        }

        if (cameraEnhancerRef.current) {
          try {
            cameraEnhancerRef.current.close();
          } catch (e) {
            // Ignore errors during unmount
          }
          try {
            cameraEnhancerRef.current.dispose();
          } catch (e) {
            // Ignore errors during unmount
          }
          cameraEnhancerRef.current = null;
        }

        // Clear the camera view container
        if (cameraViewRef.current) {
          cameraViewRef.current.innerHTML = "";
        }
      } catch (error) {
        // Ignore all errors during unmount
      }
    };
  }, []);

  const handleBarcodeScanned = async (barcode) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/nutrition/scan-qr?barcode=${barcode}`);
      const { success, food } = await response.json();

      if (success && food) {
        setScannedFood(food);
        setQuantity("100");
        setShowQuantityDialog(true);
      } else {
        setError("Food not found in database. Please try a different barcode.");
      }
    } catch (error) {
      console.error("Error scanning barcode:", error);
      setError("Failed to scan barcode. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = async () => {
    // Disconnect observer first
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    // Robust cleanup and close
    try {
      if (routerRef.current) {
        try {
          await routerRef.current.stopCapturing();
        } catch (e) {
          console.error("Stop capturing error:", e);
        }
        try {
          routerRef.current.dispose();
        } catch (e) {
          console.error("Router dispose error:", e);
        }
        routerRef.current = null;
      }

      if (cameraEnhancerRef.current) {
        try {
          await cameraEnhancerRef.current.close();
        } catch (e) {
          console.error("Camera close error:", e);
        }
        try {
          cameraEnhancerRef.current.dispose();
        } catch (e) {
          console.error("Camera dispose error:", e);
        }
        cameraEnhancerRef.current = null;
      }

      // Clear the camera view container to prevent double cameras
      if (cameraViewRef.current) {
        cameraViewRef.current.innerHTML = "";
      }
    } catch (error) {
      console.error("Cleanup error:", error);
    }
    onClose();
  };

  const handleQuantityDialogCancel = async () => {
    setShowQuantityDialog(false);
    await handleClose();
  };

  const handleQuantitySubmit = async (e) => {
    e.preventDefault();

    if (!scannedFood || !quantity || parseFloat(quantity) <= 0) {
      setError("Please enter a valid quantity");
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

      // Log the meal directly using the date from URL parameters
      const formData = new FormData();
      formData.append("mealType", mealType);
      formData.append("foods", JSON.stringify([foodData]));

      const result = await logMealAction(formData, date);

      if (result.success) {
        await handleClose();
        onFoodFound(foodData); // This will close the modal and refresh the diary
      } else {
        console.error("Failed to log meal:", result.error);
        setError("Failed to log meal. Please try again.");
      }
    } catch (error) {
      console.error("Error processing food:", error);
      setError("Failed to process food. Please try again.");
    } finally {
      setIsLoggingMeal(false);
    }
  };

  const handleRetry = async () => {
    lastScannedCodeRef.current = null;
    setScannedFood(null);
    setError(null);
    setShowQuantityDialog(false);
    if (routerRef.current) {
      await routerRef.current.startCapturing("ReadSingleBarcode");
      setIsScanning(true);
    }
  };

  if (showQuantityDialog && scannedFood) {
    return (
      <QuantityDialog
        food={scannedFood}
        onCancel={handleQuantityDialogCancel}
        onSubmit={handleQuantitySubmit}
        quantity={quantity}
        setQuantity={setQuantity}
        isLogging={isLoggingMeal}
        mealType={mealType}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Camera className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900">Scan Barcode</h3>
        <p className="text-gray-600">
          Point your camera at the barcode to scan it
        </p>
      </div>

      {isLoading && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
          <div className="animate-spin h-8 w-8 border-3 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-blue-800 font-medium">
            {isScanning ? "Initializing camera..." : "Processing barcode..."}
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <X className="w-6 h-6 text-red-500" />
          </div>
          <h4 className="font-semibold text-red-900 mb-2">Scanner Error</h4>
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="bg-gray-100 rounded-2xl p-4">
        <div
          ref={cameraViewRef}
          className="w-full min-h-[400px] bg-gray-200 rounded-xl flex items-center justify-center"
        >
          {!isScanning && !isLoading && !error && (
            <div className="text-center text-gray-500">
              <Camera className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Preparing camera...</p>
            </div>
          )}
        </div>
      </div>

      {isScanning && !isLoading && !error && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <h4 className="font-semibold text-green-900 mb-2">Scanner Ready</h4>
          <p className="text-green-700 text-sm">
            Hold your device steady and point the camera at the barcode
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleClose}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-xl transition-colors"
        >
          Cancel
        </button>
        {error && (
          <button
            onClick={handleRetry}
            className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105"
          >
            <RefreshCw className="w-4 h-4 mr-2 inline" />
            Retry Scan
          </button>
        )}
      </div>
    </div>
  );
}
