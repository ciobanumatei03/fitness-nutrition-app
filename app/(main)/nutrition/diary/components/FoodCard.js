"use client";

export default function FoodCard({ food, onSelect, isLoading }) {
  return (
    <li
      onClick={() => onSelect(food)}
      className="cursor-pointer p-3 hover:bg-gray-50 flex justify-between items-center"
    >
      <div>
        <div className="font-medium text-gray-800 text-sm">{food.name}</div>
        {food.brand && (
          <div className="text-xs text-gray-600">{food.brand}</div>
        )}
        <div className="flex gap-2 text-xs mt-1">
          <span>{food.calories} kcal</span>
          <span>
            {food.servingSize}
            {food.servingUnit}
          </span>
        </div>
      </div>
      {isLoading && (
        <div className="animate-spin h-4 w-4 border-2 border-[var(--primary)] border-t-transparent rounded-full"></div>
      )}
    </li>
  );
}
