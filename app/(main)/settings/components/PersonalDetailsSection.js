"use client";

import { useActionState, useEffect, useState } from "react";
import { Calendar, Save } from "lucide-react";
import { updatePersonalDetails } from "../actions";

export default function PersonalDetailsSection({ profile, onUpdateSuccess }) {
  const [sex, setSex] = useState(profile?.sex || "");
  const [dob, setDob] = useState(
    profile?.dob ? new Date(profile.dob).toISOString().split("T")[0] : ""
  );
  const [countryOfResidence, setCountryOfResidence] = useState(
    profile?.countryOfResidence || ""
  );

  const [state, formAction, isPending] = useActionState(updatePersonalDetails, {
    success: false,
    error: null,
  });

  useEffect(() => {
    setSex(profile?.sex || "");
    setDob(
      profile?.dob ? new Date(profile.dob).toISOString().split("T")[0] : ""
    );
    setCountryOfResidence(profile?.countryOfResidence || "");
  }, [profile]);

  useEffect(() => {
    if (state.success || state.error) {
      onUpdateSuccess(state);
    }
  }, [state, onUpdateSuccess]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Calendar className="w-6 h-6 text-purple-600" />
        <h2 className="text-2xl font-bold text-gray-900">Personal Details</h2>
      </div>

      <form action={formAction} className="space-y-6">
        <input type="hidden" name="sex" value={sex} />
        <input type="hidden" name="dob" value={dob} />
        <input
          type="hidden"
          name="countryOfResidence"
          value={countryOfResidence}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sex
            </label>
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select Sex</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth
            </label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country
            </label>
            <input
              type="text"
              value={countryOfResidence}
              onChange={(e) => setCountryOfResidence(e.target.value)}
              placeholder="e.g., Romania"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
