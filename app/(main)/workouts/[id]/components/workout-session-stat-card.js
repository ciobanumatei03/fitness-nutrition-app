export function WorkoutSessionStatCard({
  icon: Icon,
  label,
  value,
  bgColor,
  textColor,
  iconColor,
}) {
  return (
    <div
      className={`bg-gradient-to-br ${bgColor} rounded-2xl p-6 border ${textColor} shadow-sm hover:shadow-md transition-shadow`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className={`w-10 h-10 bg-white/80 rounded-xl flex items-center justify-center`}
        >
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <p className={`text-sm font-semibold text-gray-700`}>{label}</p>
      </div>
      <p className={`font-bold text-3xl text-gray-900`}>{value}</p>
    </div>
  );
}
