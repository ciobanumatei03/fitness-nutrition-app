import { CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function WorkoutBuilderRadioOption({
  value,
  label,
  selected,
  onChange,
  disabled = false,
  className = "",
}) {
  const isSelected = selected === value;

  return (
    <label
      className={cn(
        "relative flex items-center space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
        isSelected
          ? "border-blue-500 bg-blue-50 shadow-lg scale-[1.02]"
          : "border-gray-200 hover:border-gray-300 bg-white",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <input
        type="radio"
        value={value}
        checked={isSelected}
        onChange={onChange}
        disabled={disabled}
        className="sr-only"
      />
      <div
        className={cn(
          "w-4 h-4 border-2 rounded-full flex items-center justify-center flex-shrink-0",
          isSelected
            ? "border-blue-500 bg-blue-500"
            : "border-gray-300 bg-transparent"
        )}
      >
        {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
      </div>
      <span className="text-sm font-medium text-gray-900 flex-1">{label}</span>
      {isSelected && (
        <CheckCircle className="w-4 h-4 text-blue-500 flex-shrink-0 animate-in fade-in-0 zoom-in-95 duration-200" />
      )}
    </label>
  );
}
