"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Dumbbell,
  Play,
  Calendar,
  Target,
  Clock,
  TrendingUp,
} from "lucide-react";

export default function WorkoutDashboard({
  profile,
  totalWorkouts,
  thisWeekWorkouts,
  averageDuration,
}) {
  const [activeTab, setActiveTab] = useState("current");

  const hasWorkoutPlan =
    profile.workoutPlan && profile.workoutPlan.workouts.length > 0;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Workouts</p>
              <p className="text-3xl font-bold">{totalWorkouts}</p>
            </div>
            <Dumbbell className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">This Week</p>
              <p className="text-3xl font-bold">{thisWeekWorkouts}</p>
            </div>
            <Calendar className="w-8 h-8 opacity-80" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Avg Duration</p>
              <p className="text-3xl font-bold">{averageDuration}m</p>
            </div>
            <Clock className="w-8 h-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
        <div className="flex border-b border-white/10">
          <button
            onClick={() => setActiveTab("current")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === "current"
                ? "text-white border-b-2 border-blue-500"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Current Plan
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-colors ${
              activeTab === "history"
                ? "text-white border-b-2 border-blue-500"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Workout History
          </button>
        </div>

        <div className="p-6">
          {activeTab === "current" && (
            <div>
              {hasWorkoutPlan ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {profile.workoutPlan.name}
                      </h3>
                      <p className="text-gray-400 mt-1">
                        {profile.workoutPlan.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">
                        {profile.workoutPlan.difficulty}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {profile.workoutPlan.frequency}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {profile.workoutPlan.workouts.map((workout) => (
                      <div
                        key={workout.id}
                        className="bg-white/5 rounded-xl p-4 border border-white/10"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-lg font-semibold text-white">
                            {workout.name}
                          </h4>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-400 text-sm">
                              {workout.duration} min
                            </span>
                            <Link
                              href={`/workouts/${workout.id}`}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                            >
                              <Play className="w-4 h-4" />
                              Start
                            </Link>
                          </div>
                        </div>

                        <p className="text-gray-400 text-sm mb-3">
                          {workout.description}
                        </p>

                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <div className="flex items-center gap-1">
                            <Target className="w-4 h-4" />
                            {workout.muscleGroups.join(", ")}
                          </div>
                          <div className="flex items-center gap-1">
                            <Dumbbell className="w-4 h-4" />
                            {workout.equipment.join(", ")}
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-white/10">
                          <p className="text-gray-400 text-sm mb-2">
                            {workout.exercises.length} exercises
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {workout.exercises
                              .slice(0, 3)
                              .map((workoutExercise) => (
                                <span
                                  key={workoutExercise.id}
                                  className="bg-white/10 text-white text-xs px-2 py-1 rounded"
                                >
                                  {workoutExercise.exercise.name}
                                </span>
                              ))}
                            {workout.exercises.length > 3 && (
                              <span className="text-gray-400 text-xs">
                                +{workout.exercises.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Dumbbell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    No Workout Plan Yet
                  </h3>
                  <p className="text-gray-400 mb-6">
                    Generate your first AI-powered workout plan to get started
                  </p>
                  <Link
                    href="/workouts/generate"
                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center gap-2"
                  >
                    <TrendingUp className="w-5 h-5" />
                    Generate Workout Plan
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === "history" && (
            <div>
              {profile.workoutLogs.length > 0 ? (
                <div className="space-y-4">
                  {profile.workoutLogs.map((log) => (
                    <div
                      key={log.id}
                      className="bg-white/5 rounded-xl p-4 border border-white/10"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-lg font-semibold text-white">
                            {log.workout?.name || "Custom Workout"}
                          </h4>
                          <p className="text-gray-400 text-sm">
                            {new Date(log.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-semibold">
                            {log.duration} min
                          </p>
                          <p className="text-gray-400 text-sm">
                            {log.exercises.length} exercises
                          </p>
                        </div>
                      </div>
                      {log.notes && (
                        <p className="text-gray-400 text-sm mt-2">
                          {log.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    No Workout History
                  </h3>
                  <p className="text-gray-400">
                    Start your first workout to see your progress here
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
