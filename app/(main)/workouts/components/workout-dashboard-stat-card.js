export function WorkoutDashboardStatCard({
  icon: Icon,
  label,
  value,
  bgColor,
  textColor,
  iconColor,
}) {
  return (
    <div
      className={`bg-gradient-to-br ${bgColor} rounded-xl p-4 border ${textColor}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        <p className={`text-sm font-medium`}>{label}</p>
      </div>
      <p className={`font-bold text-2xl`}>{value}</p>
    </div>
  );
}
