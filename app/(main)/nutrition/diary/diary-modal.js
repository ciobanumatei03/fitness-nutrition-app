"use client";
import { useState, useEffect } from "react";
import { logMealAction } from "@/lib/actions";

export default function DiaryModal({ mealType, onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("g");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [view, setView] = useState("search");
  const [selectedIdLoading, setSelectedIdLoading] = useState(null);

  const handleSubmit = async (formData) => {
    const res = await logMealAction(formData);
    if (res.success) {
      onClose();
    }
  };

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    const delay = setTimeout(async () => {
      try {
        const res = await fetch(`/api/usda-search?q=${query}`);
        const data = await res.json();

        const resultsWithId = data.map((food, index) => ({
          ...food,
          uniqueId: food.id || `${food.name}-${food.brand || ""}-${index}`,
        }));
        setResults(resultsWithId);
      } catch (error) {
        console.error("Error fetching food data:", error);
      } finally {
        setIsLoading(false);
      }
    }, 500);

    return () => clearTimeout(delay);
  }, [query]);

  const handleFoodSelect = async (food) => {
    try {
      setIsLoadingDetails(true);
      setSelectedIdLoading(food.id);
      const res = await fetch(`/api/usda-details?id=${food.id}`);
      const fullData = await res.json();
      console.log("fullData", fullData);
      setSelected(fullData);
      setView("details");
    } catch (error) {
      console.error("Error fetching food details:", error);
    } finally {
      setIsLoadingDetails(false);
      setSelectedIdLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 pt-[128px]">
      <div className="absolute inset-0" onClick={onClose} />
      <form
        action={handleSubmit}
        className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-4 md:p-6 relative border border-gray-200 animate-fadeIn max-h-[calc(100vh-140px)] overflow-y-auto"
      >
        <div className="sticky top-0 bg-white z-10 pb-2 mb-2 border-b border-gray-100">
          <div className="flex items-center justify-between">
            {view === "details" ? (
              <button
                type="button"
                className="text-gray-600 hover:text-gray-800"
                onClick={() => setView("search")}
              >
                ← Back to search
              </button>
            ) : (
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                <span className="bg-[var(--primary-light)] text-[var(--primary)] w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full mr-2 md:mr-3">
                  🍽️
                </span>
                Add to <span className="capitalize ml-1">{mealType}</span>
              </h2>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex flex-col h-full">
          {view === "search" && (
            <div className="flex-1">
              <div className="relative mb-4">
                <input
                  type="text"
                  placeholder="Search for food..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full border-2 border-gray-200 px-3 py-2 rounded-xl focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-light)] transition-all outline-none text-sm md:text-base"
                />
                {isLoading && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="animate-spin h-4 w-4 border-2 border-[var(--primary)] border-t-transparent rounded-full"></div>
                  </div>
                )}
              </div>

              {results.length > 0 && (
                <ul className="mb-4 max-h-[40vh] overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100">
                  {results.map((food, idx) => (
                    <li
                      key={food.uniqueId || idx}
                      onClick={() => handleFoodSelect(food)}
                      className="cursor-pointer p-3 transition hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex justify-between items-center"
                      disabled={isLoading}
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-start">
                          <span className="font-medium text-gray-800 text-sm">
                            {food.name}
                          </span>
                          {food.brand && (
                            <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 ml-1">
                              {food.brand}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1 mt-1">
                          <span className="bg-gray-100 px-1.5 py-0.5 rounded-full text-xs text-gray-600">
                            {food.calories || 0} kcal
                          </span>
                          {food.servingSize && (
                            <span className="bg-gray-100 px-1.5 py-0.5 rounded-full text-xs text-gray-600">
                              {food.servingSize}
                              {food.servingUnit || "g"}
                            </span>
                          )}
                        </div>
                      </div>

                      {selectedIdLoading === food.id && (
                        <div className="animate-spin h-4 w-4 border-2 border-[var(--primary)] border-t-transparent rounded-full"></div>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {!isLoading && query && results.length === 0 && (
                <div className="text-center py-6 border border-dashed border-gray-200 rounded-xl mb-4">
                  <p className="text-gray-500 text-sm">
                    No foods found matching &quot;{query}&quot;
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Try a different search term
                  </p>
                </div>
              )}
            </div>
          )}

          {view === "details" && selected && (
            <div className="flex-1">
              <div className="mb-4">
                <div className="mb-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="font-medium text-lg">{selected.name}</div>
                  {selected.brand && (
                    <div className="text-sm text-gray-600 mt-1">
                      {selected.brand}
                    </div>
                  )}

                  <div className="mt-3 p-2 bg-white rounded-lg border border-gray-100">
                    <div className="text-xs text-gray-500 mb-1">
                      Nutritional values
                      {selected.servingSize && (
                        <span>
                          {" "}
                          (per {selected.servingSize}
                          {selected.servingUnit || "g"})
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-xs">
                      <div className="bg-blue-50 p-2 rounded-lg text-center">
                        <span className="text-blue-800 font-medium text-sm">
                          {selected.calories || "N/A"}
                        </span>
                        <span className="text-blue-500 block text-[10px]">
                          kcal
                        </span>
                      </div>
                      <div className="bg-red-50 p-2 rounded-lg text-center">
                        <span className="text-red-800 font-medium text-sm">
                          {selected.protein || "0"}g
                        </span>
                        <span className="text-red-500 block text-[10px]">
                          protein
                        </span>
                      </div>
                      <div className="bg-yellow-50 p-2 rounded-lg text-center">
                        <span className="text-yellow-800 font-medium text-sm">
                          {selected.carbs || "0"}g
                        </span>
                        <span className="text-yellow-500 block text-[10px]">
                          carbs
                        </span>
                      </div>
                      <div className="bg-green-50 p-2 rounded-lg text-center">
                        <span className="text-green-800 font-medium text-sm">
                          {selected.fats || "0"}g
                        </span>
                        <span className="text-green-500 block text-[10px]">
                          fats
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {(selected.ingredients || selected.fullDescription) && (
                  <div className="space-y-3 mb-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                    {selected.ingredients && (
                      <div>
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                          <span className="w-5 h-5 inline-flex items-center justify-center bg-amber-100 text-amber-800 rounded-full text-xs">
                            🥣
                          </span>
                          Ingredients
                        </label>
                        <p className="text-sm text-gray-600 mt-1 pl-6 leading-relaxed">
                          {selected.ingredients}
                        </p>
                      </div>
                    )}

                    {selected.fullDescription && (
                      <div>
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                          <span className="w-5 h-5 inline-flex items-center justify-center bg-blue-100 text-blue-800 rounded-full text-xs">
                            📝
                          </span>
                          Description
                        </label>
                        <p className="text-sm text-gray-600 mt-1 pl-6 leading-relaxed">
                          {selected.fullDescription}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700">
                    Quantity
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      name="quantity"
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full border px-3 py-2 rounded-lg focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary-light)] transition-all outline-none text-sm"
                      placeholder="Enter amount"
                    />
                    <select
                      name="unit"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="border px-2 py-2 rounded-lg focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary-light)] transition-all outline-none text-sm"
                    >
                      <option value="g">g</option>
                      <option value="ml">ml</option>
                      <option value="pieces">pieces</option>
                      <option value="servings">servings</option>
                    </select>
                  </div>
                </div>
              </div>

              <input type="hidden" name="mealType" value={mealType} />
              <input type="hidden" name="name" value={selected.name} />
              <input type="hidden" name="brand" value={selected.brand || ""} />
              <input type="hidden" name="uniqueId" value={selected.uniqueId} />
              <input type="hidden" name="calories" value={selected.calories} />
              <input
                type="hidden"
                name="protein"
                value={selected.protein || 0}
              />
              <input type="hidden" name="carbs" value={selected.carbs || 0} />
              <input type="hidden" name="fats" value={selected.fats || 0} />
            </div>
          )}

          <div className="sticky bottom-0 pt-2 bg-white border-t border-gray-100 mt-2">
            {view === "search" ? (
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm"
                >
                  Cancel
                </button>
                {selected && (
                  <button
                    type="button"
                    onClick={() => setView("details")}
                    className="px-4 py-2 rounded-lg bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] transition-colors text-sm"
                  >
                    Continue with {selected.name.substring(0, 15)}
                    {selected.name.length > 15 ? "..." : ""}
                  </button>
                )}
              </div>
            ) : (
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setView("search")}
                  className="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors text-sm"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!quantity}
                  className="px-3 py-2 rounded-lg bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 text-sm"
                >
                  <span>Add to {mealType}</span>
                  {quantity && (
                    <span>
                      ({quantity}
                      {unit})
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
