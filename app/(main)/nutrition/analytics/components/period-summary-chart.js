import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function PeriodSummaryChart({ data }) {
  const chartData = [
    {
      name: "Protein",
      value: Math.round(data.averages.protein),
      goal: Math.round(
        (data.averages.protein * 100) / data.goalAchievement.protein
      ),
    },
    {
      name: "Carbs",
      value: Math.round(data.averages.carbs),
      goal: Math.round(
        (data.averages.carbs * 100) / data.goalAchievement.carbs
      ),
    },
    {
      name: "Fats",
      value: Math.round(data.averages.fats),
      goal: Math.round((data.averages.fats * 100) / data.goalAchievement.fats),
    },
    {
      name: "Fiber",
      value: Math.round(data.averages.fiber),
      goal: Math.round(
        (data.averages.fiber * 100) / data.goalAchievement.fiber
      ),
    },
  ];

  return (
    <div className="mt-6">
      <h3 className="text-md font-semibold mb-2">Nutrient Averages vs Goals</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="goal" fill="#d1d5db" name="Goal" />
          <Bar dataKey="value" fill="#3b82f6" name="Actual" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
