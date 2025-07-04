"use client";
import { useRouter, useSearchParams } from "next/navigation";
import SearchResults from "./SearchResults";
import Link from "next/link";

export default function SearchView({
  query,
  setQuery,
  results,
  isLoading,
  dataType,
  setDataType,
  onFoodSelect,
  loadingId,
  mealType,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const date = searchParams.get("date");

  const handleQueryChange = (e) => {
    const value = e.target.value;
    setQuery(value);
  };

  const getAddFoodUrl = () => {
    const params = new URLSearchParams();
    if (mealType) params.append("mealType", mealType);
    if (date) params.append("date", date);
    return `/nutrition/add-new-food?${params.toString()}`;
  };

  return (
    <div className="flex-1">
      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setDataType("Foundation")}
          className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
            dataType === "Foundation"
              ? "bg-[var(--primary)] text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Foundation
        </button>
        <button
          type="button"
          onClick={() => setDataType("Branded")}
          className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
            dataType === "Branded"
              ? "bg-[var(--primary)] text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Branded
        </button>
        <button
          type="button"
          onClick={() => setDataType("Custom")}
          className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
            dataType === "Custom"
              ? "bg-[var(--primary)] text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          My Foods
        </button>
      </div>

      {dataType === "Custom" && (
        <Link
          href={getAddFoodUrl()}
          className="w-full mb-4 px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm hover:bg-[var(--primary-dark)] transition-colors inline-block text-center"
        >
          + Add Custom Food
        </Link>
      )}

      <div className="relative mb-4">
        <input
          type="text"
          placeholder={`Search ${
            dataType === "Foundation"
              ? "foundation"
              : dataType === "Branded"
              ? "branded"
              : "my"
          } foods...`}
          value={query}
          onChange={handleQueryChange}
          className="w-full border-2 border-gray-200 px-3 py-2 rounded-xl focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-light)] outline-none text-sm transition-all duration-200"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin h-4 w-4 border-2 border-[var(--primary)] border-t-transparent rounded-full"></div>
        )}
      </div>

      <SearchResults
        results={results}
        query={query}
        isLoading={isLoading}
        onFoodSelect={onFoodSelect}
        loadingId={loadingId}
      />
    </div>
  );
}
