"use client";

import { useState, useTransition } from "react";
import { Droplets, Plus } from "lucide-react";
import { addHydrationLog } from "@/app/(main)/actions";

export default function HydrationCard({ hydrationData }) {
  const [isPending, startTransition] = useTransition();
  const [showAddForm, setShowAddForm] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const { total, goal, logs } = hydrationData;
  const percentage = Math.min(100, Math.round((total / goal) * 100));

  const handleAddWater = (quickAmount) => {
    setError("");
    startTransition(async () => {
      const result = await addHydrationLog(quickAmount);
      if (!result.success) {
        setError(result.error);
      } else {
        setShowAddForm(false);
        setAmount("");
      }
    });
  };

  const handleCustomAdd = () => {
    if (amount && parseFloat(amount) > 0) {
      handleAddWater(parseFloat(amount));
    } else {
      setError("Please enter a valid amount");
    }
  };

  const quickAmounts = [250, 500, 750];

  return (
    <div className="card relative">
      <Droplets className="absolute right-4 top-4 text-blue-500 text-4xl opacity-60" />
      <h3 className="text-lg font-bold text-blue-600 mb-2">Hydration</h3>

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
            stroke="url(#waterGradient)"
            strokeWidth="8"
            fill="none"
            strokeDasharray={2 * Math.PI * 34}
            strokeDashoffset={2 * Math.PI * 34 * (1 - percentage / 100)}
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="waterGradient" x1="0" y1="0" x2="80" y2="80">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
        </svg>
        <span className="absolute text-xl font-bold text-blue-600">
          {percentage}%
        </span>
      </div>

      <div className="text-sm text-gray-600 mb-3">
        <div>
          <b>{total}ml</b> / {goal}ml
        </div>
        <div className="text-xs text-gray-400">
          {Math.max(0, goal - total)}ml remaining
        </div>
      </div>

      {error && (
        <div className="mb-3 p-2 bg-red-100 border border-red-300 rounded text-xs text-red-700">
          {error}
        </div>
      )}

      {!showAddForm ? (
        <div className="space-y-2">
          <div className="flex gap-1">
            {quickAmounts.map((quickAmount) => (
              <button
                key={quickAmount}
                onClick={() => handleAddWater(quickAmount)}
                disabled={isPending}
                className="flex-1 px-2 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded transition-colors disabled:opacity-50"
              >
                +{quickAmount}ml
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setShowAddForm(true);
              setError("");
            }}
            className="w-full px-3 py-2 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors flex items-center justify-center gap-1"
          >
            <Plus size={16} /> Custom
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-1">
            <input
              type="number"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              placeholder="ml"
              className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              min="1"
              max="2000"
            />
            <button
              onClick={handleCustomAdd}
              disabled={isPending || !amount}
              className="px-3 py-1 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors disabled:opacity-50"
            >
              Add
            </button>
          </div>
          <button
            onClick={() => {
              setShowAddForm(false);
              setAmount("");
            }}
            className="w-full px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded transition-colors"
          >
            Cancel
          </button>
        </div>
      )}

      {logs.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="text-xs text-gray-500 text-center mb-1">Recent</div>
          <div className="space-y-1">
            {logs.slice(0, 3).map((log, idx) => (
              <div
                key={idx}
                className="flex justify-between text-xs text-gray-600"
              >
                <span className="mr-1">{log.amount}ml</span>
                <span>
                  {new Date(log.time).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
