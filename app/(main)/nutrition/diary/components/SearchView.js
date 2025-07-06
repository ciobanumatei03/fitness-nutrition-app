"use client";
import { useSearchParams } from "next/navigation";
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

  const getDataTypeInfo = () => {
    switch (dataType) {
      case "Foundation":
        return {
          title: "Foundation Foods",
          description: "Nutrient-dense whole foods",
          icon: "🥬",
          color: "from-green-500 to-emerald-600",
          bgColor: "from-green-50 to-emerald-50",
          borderColor: "border-green-200",
        };
      case "Branded":
        return {
          title: "Branded Foods",
          description: "Packaged & commercial products",
          icon: "🏷️",
          color: "from-orange-500 to-red-600",
          bgColor: "from-orange-50 to-red-50",
          borderColor: "border-orange-200",
        };
      case "Custom":
        return {
          title: "My Foods",
          description: "Your custom food entries",
          icon: "👨‍🍳",
          color: "from-blue-500 to-cyan-600",
          bgColor: "from-blue-50 to-cyan-50",
          borderColor: "border-blue-200",
        };
      default:
        return {
          title: "Search Foods",
          description: "",
          icon: "🔍",
          color: "from-gray-500 to-gray-600",
          bgColor: "from-gray-50 to-gray-50",
          borderColor: "border-gray-200",
        };
    }
  };

  const typeInfo = getDataTypeInfo();

  return (
    <div className="flex-1 space-y-6">
      <div
        className={`bg-gradient-to-r ${typeInfo.bgColor} ${typeInfo.borderColor} border-2 rounded-2xl p-6`}
      >
        <div className="flex items-center space-x-4">
          <div
            className={`w-12 h-12 bg-gradient-to-r ${typeInfo.color} rounded-xl flex items-center justify-center text-white text-2xl shadow-lg`}
          >
            {typeInfo.icon}
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {typeInfo.title}
            </h3>
            <p className="text-gray-600">{typeInfo.description}</p>
          </div>
        </div>
      </div>

      {dataType === "Custom" && (
        <Link
          href={getAddFoodUrl()}
          className="block w-full p-4 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 text-center shadow-lg hover:shadow-xl"
        >
          <span className="flex items-center justify-center space-x-2">
            <span className="text-xl">+</span>
            <span>Add New Custom Food</span>
          </span>
        </Link>
      )}

      <div className="relative">
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
          <svg
            className="w-5 h-5"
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
        <input
          type="text"
          placeholder={`Search ${
            dataType === "Foundation"
              ? "foundation foods"
              : dataType === "Branded"
              ? "branded foods"
              : "my foods"
          }...`}
          value={query}
          onChange={handleQueryChange}
          className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-2xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none text-lg transition-all duration-200 bg-white shadow-sm hover:shadow-md"
        />
        {isLoading && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>

      <div className="flex-1">
        <SearchResults
          results={results}
          query={query}
          isLoading={isLoading}
          onFoodSelect={onFoodSelect}
          loadingId={loadingId}
        />
      </div>
    </div>
  );
}
