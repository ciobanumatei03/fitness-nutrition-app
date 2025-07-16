"use client";

export default function FoodCard({
  food,
  onSelect,
  isLoading,
  isFirst,
  isLast,
}) {
  console.log("food", food);
  return (
    <div
      onClick={() => onSelect(food)}
      className={`
        cursor-pointer p-6 hover:bg-gray-50 transition-all duration-200 
        flex justify-between items-center group
        ${isFirst ? "rounded-t-2xl" : ""}
        ${isLast ? "rounded-b-2xl" : ""}
        ${isLoading ? "bg-indigo-50 border-l-4 border-indigo-500" : ""}
      `}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 text-base group-hover:text-indigo-600 transition-colors leading-tight">
              {food.name}
            </h4>
            {food.brand && (
              <p className="text-sm text-gray-600 mt-1 font-medium">
                {food.brand}
              </p>
            )}
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                <span className="text-sm font-medium text-gray-700">
                  {food.calories} kcal
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                <span className="text-sm text-gray-600">
                  {food.servingSize}
                  {food.servingUnit}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center ml-4">
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
                <span className="text-sm text-indigo-600 font-medium">
                  Loading...
                </span>
              </div>
            ) : (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="w-8 h-8 rounded-full bg-indigo-100 group-hover:bg-indigo-200 flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-indigo-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
