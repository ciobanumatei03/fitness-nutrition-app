"use client";

export function WorkoutSessionButton({
  onClick,
  children,
  variant = "primary",
  size = "md",
  className = "",
}) {
  const baseClasses =
    "rounded-xl font-medium transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105";
  const variants = {
    primary:
      "bg-white text-blue-600 hover:bg-blue-50 border-2 border-white hover:border-blue-100",
    success:
      "bg-white text-green-600 hover:bg-green-50 border-2 border-white hover:border-green-100",
    warning:
      "bg-white text-orange-600 hover:bg-orange-50 border-2 border-white hover:border-orange-100",
    danger:
      "bg-white text-red-600 hover:bg-red-50 border-2 border-white hover:border-red-100",
    secondary:
      "bg-white text-purple-600 hover:bg-purple-50 border-2 border-white hover:border-purple-100",
  };
  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3",
    lg: "px-8 py-4 text-lg",
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}
