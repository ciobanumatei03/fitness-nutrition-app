"use client";

import QuantityDialog from "@/components/shared/quantity-dialog";
import { Toast, ToastDescription, ToastTitle } from "@/components/ui/toast";
import { Camera, Upload } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { logMealAction } from "../actions";
import { addCustomFood } from "./actions";
import NutritionInput from "./components/NutritionInput";
import getCroppedImg from "./utils/cropped-image";

const MEASUREMENT_UNITS = [
  { value: "g", label: "grams (g)" },
  { value: "ml", label: "milliliters (ml)" },
  { value: "oz", label: "ounces (oz)" },
  { value: "fl_oz", label: "fluid ounces (fl oz)" },
  { value: "cup", label: "cups" },
  { value: "tbsp", label: "tablespoons (tbsp)" },
  { value: "tsp", label: "teaspoons (tsp)" },
];

export default function CreateCustomFood() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mealType = searchParams.get("mealType");
  const date = searchParams.get("date");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [measurementUnit, setMeasurementUnit] = useState("g");
  const [servingSize, setServingSize] = useState(100);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fats, setFats] = useState("");
  const [fiber, setFiber] = useState("");
  const [sugar, setSugar] = useState("");
  const [imageForCropping, setImageForCropping] = useState(null);
  const [showCropModal, setShowCropModal] = useState(false);

  const [showQuantityDialog, setShowQuantityDialog] = useState(false);
  const [createdFood, setCreatedFood] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [isLoggingMeal, setIsLoggingMeal] = useState(false);

  const [state, formAction] = useActionState(addCustomFood, {
    name: "",
    brand: "",
    measurementUnit: "g",
    servingSize: 100,
    calories: calories,
    protein: protein,
    carbs: carbs,
    fats: fats,
    fiber: fiber,
    sugar: sugar,
    errors: {},
  });

  const fileInputRef = useRef();
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingError, setProcessingError] = useState(null);

  useEffect(() => {
    if (state.successMessage && state.createdFood) {
      if (mealType) {
        setCreatedFood(state.createdFood);
        setQuantity(state.createdFood.servingSize.toString());
        setShowQuantityDialog(true);
      } else {
        setToastMessage(state.successMessage);
        setShowToast(true);
      }

      setCalories("");
      setProtein("");
      setCarbs("");
      setFats("");
      setFiber("");
      setSugar("");
      setServingSize(100);
      setMeasurementUnit("g");
    }
  }, [state.successMessage, state.createdFood, mealType]);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageForCropping(reader.result);
      setShowCropModal(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCroppedImage = async (croppedBlob) => {
    setShowCropModal(false);
    setIsProcessing(true);
    setProcessingError(null);
    try {
      const formData = new FormData();
      formData.append("image", croppedBlob);

      const response = await fetch("/api/nutrition/scan-label", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process image");
      }

      if (data.nutritionValues) {
        const {
          calories,
          protein,
          carbs,
          fats,
          fiber,
          sugar,
          servingSize,
          measurementUnit,
        } = data.nutritionValues;

        setCalories(
          calories !== null && calories !== undefined
            ? parseFloat(calories)
            : ""
        );
        setProtein(
          protein !== null && protein !== undefined ? parseFloat(protein) : ""
        );
        setCarbs(
          carbs !== null && carbs !== undefined ? parseFloat(carbs) : ""
        );
        setFats(fats !== null && fats !== undefined ? parseFloat(fats) : "");
        setFiber(
          fiber !== null && fiber !== undefined ? parseFloat(fiber) : ""
        );
        setSugar(
          sugar !== null && sugar !== undefined ? parseFloat(sugar) : ""
        );
        setServingSize(servingSize || 100);
        setMeasurementUnit(measurementUnit || "g");
      }
    } catch (error) {
      console.error("Error processing image:", error);
      setProcessingError(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuantitySubmit = async (e) => {
    e.preventDefault();

    if (!quantity || parseFloat(quantity) <= 0) {
      alert("Please enter a valid quantity");
      return;
    }

    setIsLoggingMeal(true);

    try {
      const multiplier = parseFloat(quantity) / createdFood.servingSize;
      const foodData = {
        foodId: createdFood.id.toString(),
        name: createdFood.name,
        brand: createdFood.brand || "",
        servingSize: parseFloat(quantity),
        servingUnit: createdFood.servingUnit,
        calories: Math.round(createdFood.calories * multiplier * 100) / 100,
        protein: Math.round(createdFood.protein * multiplier * 100) / 100,
        carbs: Math.round(createdFood.carbs * multiplier * 100) / 100,
        fats: Math.round(createdFood.fats * multiplier * 100) / 100,
        fiber: Math.round(createdFood.fiber * multiplier * 100) / 100,
        sugar: Math.round(createdFood.sugar * multiplier * 100) / 100,
        isCustom: true,
      };

      const formData = new FormData();
      formData.append("mealType", mealType);
      formData.append("foods", JSON.stringify([foodData]));

      const result = await logMealAction(formData, date);

      if (result.success) {
        setToastMessage(`${createdFood.name} added to ${mealType}!`);
        setShowToast(true);
        setTimeout(() => {
          router.push(`/nutrition/diary${date ? `?date=${date}` : ""}`);
        }, 1500);
      } else {
        console.error("Failed to log meal:", result.error);
        alert("Failed to log meal. Please try again.");
      }
    } catch (error) {
      console.error("Error logging meal:", error);
      alert("Failed to log meal. Please try again.");
    } finally {
      setIsLoggingMeal(false);
    }
  };

  return (
    <>
      {showCropModal && (
        <CropModal
          imageSrc={imageForCropping}
          onComplete={handleCroppedImage}
          onCancel={() => setShowCropModal(false)}
        />
      )}

      {showQuantityDialog && createdFood && (
        <QuantityDialog
          food={createdFood}
          quantity={quantity}
          setQuantity={setQuantity}
          onSubmit={handleQuantitySubmit}
          onCancel={() => {
            setShowQuantityDialog(false);
            router.push(`/nutrition/diary${date ? `?date=${date}` : ""}`);
          }}
          isLogging={isLoggingMeal}
          mealType={mealType}
        />
      )}

      {showToast && toastMessage && (
        <Toast
          key={toastMessage}
          duration={5000}
          onOpenChange={(open) => setShowToast(open)}
        >
          <ToastTitle>Success</ToastTitle>
          <ToastDescription>{toastMessage}</ToastDescription>
        </Toast>
      )}

      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-cyan-100 to-purple-100 flex flex-col pt-[128px]">
        <header className="w-full py-10 px-4 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] flex flex-col items-center justify-center shadow-lg">
          <div className="flex items-center gap-3">
            <span className="bg-white/20 p-3 rounded-full backdrop-blur-md">
              <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
                <path
                  fill="#fff"
                  d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
                />
              </svg>
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white drop-shadow-lg">
              Add Custom Food
            </h1>
          </div>
          <p className="text-white/80 text-lg mt-2 max-w-xl text-center">
            {mealType
              ? `Create your custom food and add it to ${mealType.toLowerCase()}`
              : "Create your own food item to use in your nutrition diary. You can also try extracting values from a food label using Google Vision!"}
          </p>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
          <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="backdrop-blur-xl bg-white/70 border border-white/40 shadow-2xl rounded-3xl p-8 flex flex-col justify-center relative">
              <form
                action={formAction}
                className="space-y-6 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="md:col-span-2">
                  <NutritionInput
                    label="Food Name"
                    name="name"
                    error={state.errors?.name}
                    placeholder="e.g. Homemade Chicken Salad"
                    type="text"
                  />
                </div>
                <div className="md:col-span-2">
                  <NutritionInput
                    label="Brand"
                    name="brand"
                    error={state.errors?.brand}
                    placeholder="e.g. My Kitchen"
                    type="text"
                    required={false}
                  />
                </div>
                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="measurementUnit"
                      className="block text-sm font-medium mb-2 text-gray-700"
                    >
                      Measurement Unit *
                    </label>
                    <select
                      id="measurementUnit"
                      name="measurementUnit"
                      value={measurementUnit}
                      onChange={(e) => setMeasurementUnit(e.target.value)}
                      required
                      className="w-full border-2 border-gray-200 px-4 py-3 rounded-xl focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-light)] outline-none text-sm transition-all duration-200"
                    >
                      {MEASUREMENT_UNITS.map((unit) => (
                        <option key={unit.value} value={unit.value}>
                          {unit.label}
                        </option>
                      ))}
                    </select>
                    {state.errors?.measurementUnit && (
                      <p className="mt-1 text-sm text-red-500">
                        {state.errors.measurementUnit}
                      </p>
                    )}
                  </div>
                  <div>
                    <NutritionInput
                      label="Serving Size"
                      name="servingSize"
                      value={servingSize}
                      onChange={(e) => setServingSize(e.target.value)}
                      error={state.errors?.servingSize}
                      placeholder="e.g. 100"
                      unit={measurementUnit}
                    />
                  </div>
                </div>
                <div>
                  <NutritionInput
                    label="Calories"
                    name="calories"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    error={state.errors?.calories}
                    placeholder="e.g. 250"
                    unit="kcal"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Protein"
                    name="protein"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                    error={state.errors?.protein}
                    placeholder="e.g. 20"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Carbs"
                    name="carbs"
                    value={carbs}
                    onChange={(e) => setCarbs(e.target.value)}
                    error={state.errors?.carbs}
                    placeholder="e.g. 30"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Fat"
                    name="fats"
                    value={fats}
                    onChange={(e) => setFats(e.target.value)}
                    error={state.errors?.fats}
                    placeholder="e.g. 10"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Fiber"
                    name="fiber"
                    value={fiber}
                    onChange={(e) => setFiber(e.target.value)}
                    error={state.errors?.fiber}
                    placeholder="e.g. 5"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Sugar"
                    name="sugar"
                    value={sugar}
                    onChange={(e) => setSugar(e.target.value)}
                    error={state.errors?.sugar}
                    placeholder="e.g. 2"
                    unit="g"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end gap-3 mt-6 border-t border-[hsl(0,5%,85%)] pt-2">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="px-5 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-3 bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50 shadow-md disabled:shadow-none"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Creating...
                      </span>
                    ) : mealType ? (
                      "Create & Continue"
                    ) : (
                      "Create Food"
                    )}
                  </button>
                </div>
              </form>
            </section>

            <aside className="relative flex flex-col items-center justify-center rounded-3xl p-8 bg-gradient-to-br from-purple-200/60 via-cyan-100/60 to-blue-100/60 border border-white/40 shadow-xl min-h-[500px]">
              <div className="w-40 h-40 rounded-2xl bg-white/60 border-2 border-dashed border-[var(--primary)] flex items-center justify-center mb-6 shadow-inner">
                <Camera className="text-[var(--primary)] text-5xl opacity-70" />
              </div>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                ref={fileInputRef}
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                type="button"
                className="flex items-center gap-3 px-6 py-3 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold text-lg shadow-lg transition-all duration-200 mb-4"
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.value = null;
                    fileInputRef.current.click();
                  }
                }}
              >
                <Upload className="text-xl" />
                Upload or Capture Label
              </button>
              <p className="text-gray-700 text-center text-base max-w-xs">
                Use your phone or computer to upload a photo of a food label.
                Soon, Google Vision will extract nutrition values for you
                automatically!
              </p>
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)] rounded-full blur-2xl opacity-30 z-0" />
              <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-gradient-to-br from-purple-400 to-cyan-400 rounded-full blur-2xl opacity-20 z-0" />
              {processingError && (
                <p className="text-red-500 text-sm mt-2">{processingError}</p>
              )}
              {isProcessing && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="h-4 w-4 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></span>
                  <span className="text-sm text-gray-600">
                    Processing image...
                  </span>
                </div>
              )}
            </aside>
          </div>
        </main>
      </div>
    </>
  );
}

function CropModal({ imageSrc, onComplete, onCancel }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [aspectRatio, setAspectRatio] = useState(undefined); // Free crop by default
  const [cropSize, setCropSize] = useState({ width: 300, height: 200 });

  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    const originalPosition = document.body.style.position;
    const scrollY = window.scrollY;

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalStyle;
      document.body.style.position = originalPosition;
      document.body.style.top = "";
      document.body.style.width = "";
      document.documentElement.style.overflow = "";
      window.scrollTo(0, scrollY);
    };
  }, []);

  const handleCropComplete = (croppedArea, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const handleDone = async () => {
    const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
    onComplete(croppedBlob);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex flex-col">
      <div className="flex-shrink-0 p-4 bg-black/50 text-white">
        <div className="text-center mb-3">
          <h3 className="text-lg font-semibold mb-1">Crop Food Label</h3>
          <p className="text-sm text-gray-300">
            Focus on the nutrition facts table for best results
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 justify-center items-center">
          {/* Aspect Ratio Controls */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-300">Aspect:</span>
            <select
              value={aspectRatio || "free"}
              onChange={(e) => {
                const value = e.target.value;
                setAspectRatio(
                  value === "free" ? undefined : parseFloat(value)
                );
              }}
              className="bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-sm text-white"
            >
              <option value="free">Free</option>
              <option value="1">Square (1:1)</option>
              <option value="1.5">Landscape (3:2)</option>
              <option value="0.75">Portrait (3:4)</option>
              <option value="2">Wide (2:1)</option>
            </select>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-300">Zoom:</span>
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
              className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              -
            </button>
            <span className="text-sm text-white min-w-[3rem] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(5, zoom + 0.2))}
              className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              +
            </button>
          </div>

          {/* Reset Button */}
          <button
            onClick={() => {
              setCrop({ x: 0, y: 0 });
              setZoom(1);
              setAspectRatio(undefined);
            }}
            className="px-3 py-1 bg-white/10 border border-white/20 rounded-lg text-sm text-white hover:bg-white/20 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="flex-1 relative min-h-0 p-4">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={aspectRatio}
          minZoom={0.5}
          maxZoom={5}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
          showGrid={true}
          zoomWithScroll={true}
          cropShape="rect"
          objectFit="contain"
          style={{
            containerStyle: {
              width: "100%",
              height: "100%",
              backgroundColor: "#000",
            },
            cropAreaStyle: {
              border: "2px solid #fff",
              boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.5)",
            },
            mediaStyle: {
              width: "100%",
              height: "100%",
              objectFit: "contain",
            },
          }}
        />
      </div>

      <div className="flex-shrink-0 p-4 flex gap-4 justify-center">
        <button
          onClick={onCancel}
          className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-xl text-sm font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleDone}
          disabled={!croppedAreaPixels}
          className="bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white px-6 py-3 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          <span>📷</span>
          <span>Extract Nutrition Data</span>
        </button>
      </div>
    </div>
  );
}
