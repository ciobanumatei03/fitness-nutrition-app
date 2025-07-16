"use client";

import { useActionState, useEffect } from "react";
import { Scale, Save } from "lucide-react";
import { updatePhysicalStats } from "../actions";

export default function PhysicalStatsSection({ profile, onUpdateSuccess }) {
  const [state, formAction, isPending] = useActionState(updatePhysicalStats, {
    success: false,
    error: null,
  });

  useEffect(() => {
    if (state.success || state.error) {
      onUpdateSuccess(state);
    }
  }, [state, onUpdateSuccess]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Scale className="w-6 h-6 text-green-600" />
        <h2 className="text-2xl font-bold text-gray-900">Physical Stats</h2>
      </div>

      <form action={formAction} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Height (cm)
            </label>
            <input
              type="number"
              name="height"
              defaultValue={profile?.height || ""}
              step="0.1"
              min="100"
              max="250"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Weight (kg)
            </label>
            <input
              type="number"
              name="weight"
              defaultValue={profile?.weight || ""}
              step="0.1"
              min="20"
              max="300"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Goal Weight (kg)
            </label>
            <input
              type="number"
              name="goalWeight"
              defaultValue={profile?.goalWeight || ""}
              step="0.1"
              min="20"
              max="300"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
