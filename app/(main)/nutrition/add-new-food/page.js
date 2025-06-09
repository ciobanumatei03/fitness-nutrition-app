"use client";

import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { addCustomFood } from "@/lib/actions";
import NutritionInput from "./components/NutritionInput";
import { Camera, Upload } from "lucide-react";
import { Toast, ToastTitle, ToastDescription } from "@/components/ui/toast";
import { useRef } from "react";

const MEASUREMENT_UNITS = [
  { value: "g", label: "grams (g)" },
  { value: "ml", label: "milliliters (ml)" },
  { value: "oz", label: "ounces (oz)" },
  { value: "fl_oz", label: "fluid ounces (fl oz)" },
  { value: "cup", label: "cups" },
  { value: "tbsp", label: "tablespoons (tbsp)" },
  { value: "tsp", label: "teaspoons (tsp)" },
];
//
export default function CreateCustomFood() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [measurementUnit, setMeasurementUnit] = useState("g");
  const [servingSize, setServingSize] = useState(100);
  const [showToast, setShowToast] = useState(false);
  const [state, formAction] = useActionState(addCustomFood, {
    name: "",
    brand: "",
    measurementUnit: measurementUnit,
    servingSize: servingSize,
    calories: "",
    protein: "",
    carbs: "",
    fats: "",
    fiber: "",
    sugar: "",
    errors: {},
  });
  const fileInputRef = useRef();

  useEffect(() => {
    if (state.successMessage) {
      setShowToast(true);
    }
  }, [state.successMessage]);

  return (
    <>
      {showToast && state.successMessage && (
        <Toast
          key={state.successMessage}
          duration={5000}
          onOpenChange={(open) => setShowToast(open)}
        >
          <ToastTitle>Success</ToastTitle>
          <ToastDescription>{state.successMessage}</ToastDescription>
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
            Create your own food item to use in your nutrition diary. You can
            also try extracting values from a food label using Google Vision!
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
                    value={state.name}
                    error={state.errors?.name}
                    placeholder="e.g. Homemade Chicken Salad"
                    type="text"
                  />
                </div>
                <div className="md:col-span-2">
                  <NutritionInput
                    label="Brand"
                    name="brand"
                    value={state.brand}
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
                      value={state.servingSize}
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
                    value={state.calories}
                    error={state.errors?.calories}
                    placeholder="e.g. 250"
                    unit="kcal"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Protein"
                    name="protein"
                    value={state.protein}
                    error={state.errors?.protein}
                    placeholder="e.g. 20"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Carbs"
                    name="carbs"
                    value={state.carbs}
                    error={state.errors?.carbs}
                    placeholder="e.g. 30"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Fat"
                    name="fats"
                    value={state.fats}
                    error={state.errors?.fats}
                    placeholder="e.g. 10"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Fiber"
                    name="fiber"
                    value={state.fiber}
                    error={state.errors?.fiber}
                    placeholder="e.g. 5"
                    unit="g"
                  />
                </div>
                <div>
                  <NutritionInput
                    label="Sugar"
                    name="sugar"
                    value={state.sugar}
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
              />
              <button
                type="button"
                className="flex items-center gap-3 px-6 py-3 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold text-lg shadow-lg transition-all duration-200 mb-4"
                onClick={() => fileInputRef.current?.click()}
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
            </aside>
          </div>
        </main>
      </div>
    </>
  );
}
