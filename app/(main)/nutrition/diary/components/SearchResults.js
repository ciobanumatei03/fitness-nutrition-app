"use client";
import FoodCard from "./FoodCard";

export default function SearchResults({
  results,
  query,
  isLoading,
  onFoodSelect,
  loadingId,
}) {
  if (!query) return null;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin h-6 w-6 border-2 border-[var(--primary)] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <p className="text-center text-gray-500">
        No results for &quot;{query}&quot;
      </p>
    );
  }

  return (
    <ul className="mb-4 max-h-[40vh] overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100">
      {results.map((food) => (
        <FoodCard
          key={food.uniqueId}
          food={food}
          onSelect={onFoodSelect}
          isLoading={loadingId === food.uniqueId}
        />
      ))}
    </ul>
  );
}
