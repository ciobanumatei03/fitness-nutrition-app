"use client";

import { Calendar, CheckCircle, XCircle } from "lucide-react";

export default function MealConsistencyCard({ consistencyData }) {
  const { weeklyData, score } = consistencyData;

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreGradient = (score) => {
    if (score >= 80) return "from-green-500 to-emerald-500";
    if (score >= 60) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  return (
    <div className="card relative">
      <Calendar className="absolute right-4 top-4 text-purple-500 text-4xl opacity-60" />
      <h3 className="text-lg font-bold text-purple-600 mb-2">
        Meal Consistency
      </h3>

      {/* Consistency Score Circle */}
      <div className="relative flex items-center justify-center mb-4">
        <svg width="80" height="80">
          <circle
            cx="40"
            cy="40"
            r="34"
            stroke="#e5e7eb"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="40"
            cy="40"
            r="34"
            stroke="url(#consistencyGradient)"
            strokeWidth="8"
            fill="none"
            strokeDasharray={2 * Math.PI * 34}
            strokeDashoffset={2 * Math.PI * 34 * (1 - score / 100)}
            strokeLinecap="round"
          />
          <defs>
            <linearGradient
              id="consistencyGradient"
              x1="0"
              y1="0"
              x2="80"
              y2="80"
            >
              <stop
                offset="0%"
                stopColor={
                  score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444"
                }
              />
              <stop
                offset="100%"
                stopColor={
                  score >= 80 ? "#059669" : score >= 60 ? "#d97706" : "#dc2626"
                }
              />
            </linearGradient>
          </defs>
        </svg>
        <span className={`absolute text-xl font-bold ${getScoreColor(score)}`}>
          {score}%
        </span>
      </div>

      {/* Score Description */}
      <div className="text-sm text-gray-600 mb-3 text-center">
        <div className={`font-semibold ${getScoreColor(score)}`}>
          {score >= 80 ? "Excellent!" : score >= 60 ? "Good" : "Needs Work"}
        </div>
        <div className="text-xs text-gray-400">Weekly meal consistency</div>
      </div>

      {/* Weekly Calendar View */}
      <div className="space-y-2">
        <div className="text-xs text-gray-500 font-medium">Last 7 Days:</div>
        <div className="grid grid-cols-7 gap-1">
          {weeklyData.map((day, idx) => (
            <div key={idx} className="text-center">
              <div className="text-xs text-gray-500 mb-1">{day.dayName}</div>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                  day.hasAllMeals
                    ? "bg-green-100 text-green-700 border-2 border-green-300"
                    : day.mealsLogged > 0
                    ? "bg-yellow-100 text-yellow-700 border-2 border-yellow-300"
                    : "bg-gray-100 text-gray-500 border-2 border-gray-300"
                }`}
              >
                {day.hasAllMeals ? (
                  <CheckCircle size={16} />
                ) : day.mealsLogged > 0 ? (
                  day.mealsLogged
                ) : (
                  <XCircle size={16} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="text-xs text-gray-500 space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-100 border border-green-300"></div>
            <span>All meals logged</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-100 border border-yellow-300"></div>
            <span>Some meals logged</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-100 border border-gray-300"></div>
            <span>No meals logged</span>
          </div>
        </div>
      </div>

      {/* Tips */}
      {score < 80 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="text-xs text-gray-600 bg-blue-50 p-2 rounded">
            <strong>Tip:</strong> Try to log at least 3 meals daily for better
            consistency tracking!
          </div>
        </div>
      )}
    </div>
  );
}
