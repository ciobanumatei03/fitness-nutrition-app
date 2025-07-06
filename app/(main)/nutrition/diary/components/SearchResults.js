"use client";
import FoodCard from "./FoodCard";

export default function SearchResults({
  results,
  query,
  isLoading,
  onFoodSelect,
  loadingId,
}) {
  if (!query) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <p className="text-gray-500 text-lg">
          Start typing to search for foods
        </p>
        <p className="text-gray-400 text-sm mt-2">
          Enter at least 3 characters to begin searching
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center py-16">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full mb-4"></div>
        <p className="text-gray-600 text-lg font-medium">Searching foods...</p>
        <p className="text-gray-400 text-sm mt-1">
          Please wait while we find matching results
        </p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <p className="text-gray-600 text-lg font-medium mb-2">
          No results found
        </p>
        <p className="text-gray-500">
          No foods found for{" "}
          <span className="font-medium">&quot;{query}&quot;</span>
        </p>
        <p className="text-gray-400 text-sm mt-2">
          Try adjusting your search terms or check for typos
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-semibold text-gray-900">
          {results.length} result{results.length !== 1 ? "s" : ""} for &quot;
          {query}&quot;
        </h4>
        <div className="text-sm text-gray-500">
          {results.length > 10 ? "Showing first 10" : "All results"}
        </div>
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-100">
          {results.map((food, index) => (
            <FoodCard
              key={food.uniqueId}
              food={food}
              onSelect={onFoodSelect}
              isLoading={loadingId === food.uniqueId}
              isFirst={index === 0}
              isLast={index === results.length - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
