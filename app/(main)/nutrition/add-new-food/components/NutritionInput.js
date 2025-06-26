"use client";

export default function NutritionInput({
  label,
  name,
  value,
  error,
  placeholder,
  unit,
  type = "number",
  required = true,
  onChange,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium mb-2 text-gray-700"
      >
        {label} {required && "*"}
      </label>
      <div className="relative">
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          required={required}
          onChange={onChange}
          step="0.1"
          min={type === "number" ? "0" : undefined}
          className="w-full border-2 border-gray-200 px-4 py-3 rounded-xl focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-light)] outline-none text-sm transition-all duration-200"
          placeholder={placeholder}
        />
        {unit && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs">
            {unit}
          </span>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
