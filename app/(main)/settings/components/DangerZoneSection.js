"use client";

import { AlertTriangle } from "lucide-react";
import { deleteAccount } from "../actions";

export default function DangerZoneSection({ isPending, handleFormSubmit }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <AlertTriangle className="w-6 h-6 text-red-600" />
        <h2 className="text-2xl font-bold text-gray-900">Danger Zone</h2>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-red-900 mb-4">
          Delete Account
        </h3>
        <p className="text-red-700 mb-6">
          Once you delete your account, there is no going back. Please be
          certain. All your data, including workouts, nutrition logs, and
          preferences will be permanently deleted.
        </p>

        <form action={handleFormSubmit(deleteAccount)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-red-700 mb-2">
              Type DELETE to confirm
            </label>
            <input
              type="text"
              name="confirmation"
              placeholder="DELETE"
              className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-red-700 mb-2">
              Confirm your password
            </label>
            <input
              type="password"
              name="confirmPassword"
              className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
          >
            <AlertTriangle className="w-4 h-4" />
            {isPending ? "Deleting..." : "Delete Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
