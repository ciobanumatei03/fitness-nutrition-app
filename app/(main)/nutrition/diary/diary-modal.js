"use client";
import { useState, useEffect, useTransition } from "react";
import { logMealAction } from "@/lib/actions";
import SearchView from "./components/SearchView";
import FoodDetailsView from "./components/FoodDetailsView";
import QRScanner from "./components/QRScanner";
import { useSearchParams } from "next/navigation";

export default function DiaryModal({ mealType, onClose }) {
  const searchParams = useSearchParams();
  const date = searchParams.get("date");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [view, setView] = useState("options");
  const [loadingId, setLoadingId] = useState(null);
  const [dataType, setDataType] = useState("Foundation");
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [isPending, startTransition] = useTransition();

  const handleSaveMeal = async (formData) => {
    if (selectedFoods.length > 0) {
      startTransition(async () => {
        formData.append("mealType", mealType);
        formData.append("foods", JSON.stringify(selectedFoods));

        const res = await logMealAction(formData, date);

        if (res.success) {
          onClose();
        } else {
          console.error("Failed to save meal:", res.error);
        }
      });
    }
  };

  const removeFood = (index) => {
    setSelectedFoods(selectedFoods.filter((_, i) => i !== index));
  };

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

  useEffect(() => {
    if (!query) {
      setResults([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        let endpoint;
        if (dataType === "Custom") {
          endpoint = `/api/custom-foods-search?q=${encodeURIComponent(query)}`;
        } else {
          endpoint = `/api/usda-search?q=${encodeURIComponent(
            query
          )}&dataType=${dataType}`;
        }

        const res = await fetch(endpoint);
        const data = await res.json();
        setResults(data);
      } catch (e) {
        console.error("Search error:", e);
      } finally {
        setIsLoading(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [query, dataType]);

  const handleFoodSelect = async (food) => {
    setLoadingId(food.uniqueId);
    try {
      if (dataType === "Custom") {
        setSelected(food);
      } else {
        const res = await fetch(
          `/api/usda-details?id=${food.uniqueId}&format=${
            dataType === "Foundation" ? "abridged" : ""
          }`
        );
        const data = await res.json();
        setSelected(data);
      }
      setView("details");
    } catch (e) {
      console.error("Food details error:", e);
    } finally {
      setLoadingId(null);
    }
  };

  const handleSearchOption = (type) => {
    setDataType(type);
    setView("search");
  };

  const handleBackToOptions = () => {
    setView("options");
    setQuery("");
    setResults([]);
    setSelected(null);
  };

  const renderOptionsView = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-2xl font-bold text-gray-900">
          Choose how to add food
        </h3>
        <p className="text-gray-600">
          Select from different food databases or scan a barcode
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          onClick={() => setView("qr")}
          className="group relative bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-100 rounded-2xl p-6 cursor-pointer hover:from-indigo-100 hover:to-purple-100 hover:border-indigo-200 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
              📷
            </div>
            <div className="text-center">
              <h4 className="font-semibold text-lg text-gray-900 mb-1">
                Scan Barcode
              </h4>
              <p className="text-sm text-gray-600">
                Quick scan of product barcodes
              </p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        <div
          onClick={() => handleSearchOption("Foundation")}
          className="group relative bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-100 rounded-2xl p-6 cursor-pointer hover:from-green-100 hover:to-emerald-100 hover:border-green-200 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
              🥬
            </div>
            <div className="text-center">
              <h4 className="font-semibold text-lg text-gray-900 mb-1">
                Foundation Foods
              </h4>
              <p className="text-sm text-gray-600">
                Nutrient-dense whole foods
              </p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        <div
          onClick={() => handleSearchOption("Branded")}
          className="group relative bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-100 rounded-2xl p-6 cursor-pointer hover:from-orange-100 hover:to-red-100 hover:border-orange-200 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
              🏷️
            </div>
            <div className="text-center">
              <h4 className="font-semibold text-lg text-gray-900 mb-1">
                Branded Foods
              </h4>
              <p className="text-sm text-gray-600">
                Packaged & commercial products
              </p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        <div
          onClick={() => handleSearchOption("Custom")}
          className="group relative bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-100 rounded-2xl p-6 cursor-pointer hover:from-blue-100 hover:to-cyan-100 hover:border-blue-200 transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center text-white text-3xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
              👨‍🍳
            </div>
            <div className="text-center">
              <h4 className="font-semibold text-lg text-gray-900 mb-1">
                My Foods
              </h4>
              <p className="text-sm text-gray-600">Your custom food entries</p>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-250 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-h-[90vh] max-w-lg lg:max-w-2xl bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fadeIn">
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 px-6 py-4 border-b border-gray-200/50">
          <div className="flex items-center justify-between">
            {(view === "details" || view === "qr" || view === "search") &&
            view !== "options" ? (
              <button
                type="button"
                onClick={
                  view === "details"
                    ? () => setView("search")
                    : view === "search"
                    ? handleBackToOptions
                    : handleBackToOptions
                }
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors group"
              >
                <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center transition-colors">
                  ←
                </div>
                <span className="font-medium">Back</span>
              </button>
            ) : (
              <h2 className="text-2xl font-bold text-gray-900">
                Add to{" "}
                <span className="capitalize text-indigo-600">{mealType}</span>
              </h2>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 min-h-0">
          {view === "options" && renderOptionsView()}

          {view === "search" && (
            <div className="flex flex-col h-full">
              <SearchView
                query={query}
                setQuery={setQuery}
                results={results}
                isLoading={isLoading}
                dataType={dataType}
                setDataType={setDataType}
                onFoodSelect={handleFoodSelect}
                loadingId={loadingId}
                mealType={mealType}
              />
            </div>
          )}

          {view === "details" && (
            <FoodDetailsView
              selected={selected}
              mealType={mealType}
              onBack={() => setView("search")}
              setSelectedFoods={setSelectedFoods}
            />
          )}

          {view === "qr" && (
            <QRScanner
              onClose={() => setView("options")}
              mealType={mealType}
              onFoodFound={(food) => {
                setSelectedFoods([...selectedFoods, food]);
                setView("options");
              }}
            />
          )}
        </div>

        {/* Fixed Selected Foods Section - Always visible at bottom when foods are selected */}
        {selectedFoods.length > 0 && (
          <div className="border-t border-gray-200 bg-white px-6 py-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm mr-2">
                {selectedFoods.length}
              </span>
              Selected Foods
            </h3>
            <div className="space-y-3 max-h-32 overflow-y-auto">
              {selectedFoods.map((food, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm">
                      {food.name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {food.servingSize}
                      {food.servingUnit} • {food.calories} cal
                    </p>
                  </div>
                  <button
                    onClick={() => removeFood(index)}
                    className="w-7 h-7 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center text-red-600 hover:text-red-700 transition-colors text-sm"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveMeal(new FormData(e.target));
              }}
              className="mt-4"
            >
              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isPending ? "Saving..." : `Save to ${mealType}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
