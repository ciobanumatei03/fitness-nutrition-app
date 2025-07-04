"use client";

import { useEffect, useRef } from "react";

export default function SimpleScannerPage() {
  const scannerRef = useRef(null);

  useEffect(() => {
    const loadAndStartScanner = async () => {
      console.log("🔍 Loading simple CDN scanner...");

      // Load v10 from CDN (much simpler!)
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

      try {
        // Initialize license
        await Dynamsoft.License.LicenseManager.initLicense(
          process.env.NEXT_PUBLIC_BARCODE_SCANNER_KEY
        );

        // Load WASM (CDN handles paths automatically)
        await Dynamsoft.Core.CoreModule.loadWasm(["dbr"]);

        // Create components
        const cvRouter =
          await Dynamsoft.CVR.CaptureVisionRouter.createInstance();
        const cameraView = await Dynamsoft.DCE.CameraView.createInstance();
        const cameraEnhancer =
          await Dynamsoft.DCE.CameraEnhancer.createInstance(cameraView);

        // Setup UI
        scannerRef.current.appendChild(cameraView.getUIElement());
        cvRouter.setInput(cameraEnhancer);

        // Handle results
        cvRouter.addResultReceiver({
          onCapturedResultReceived: (result) => {
            if (result.barcodeResultItems?.length) {
              for (let item of result.barcodeResultItems) {
                console.log(
                  "✅ Scanned:",
                  `${item.formatString}: ${item.text}`
                );
                alert(`Scanned: ${item.text}`);
                cvRouter.stopCapturing();
                cameraEnhancer.close();
              }
            }
          },
        });

        // Add deduplication filter
        const filter = new Dynamsoft.Utility.MultiFrameResultCrossFilter();
        filter.enableResultDeduplication("barcode", true);
        await cvRouter.addResultFilter(filter);

        // Start scanning
        await cameraEnhancer.open();
        await cvRouter.startCapturing("ReadSingleBarcode");

        console.log("🎉 Simple scanner active!");
      } catch (error) {
        console.error("💥 Error:", error);
        alert("Scanner failed to load: " + error.message);
      }
    };

    loadAndStartScanner();
  }, []);

  return (
    <main>
      <h1>📷 Simple Scanner (CDN v10)</h1>
      <div ref={scannerRef} style={{ width: "100%", height: "500px" }} />
      <p>
        This version uses CDN and &quot;just works&quot; without local file
        complexity!
      </p>
    </main>
  );
}
