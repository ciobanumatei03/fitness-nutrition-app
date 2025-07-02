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
  Sparkles,
  Trophy,
  Activity,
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
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">
                Total Workouts
              </p>
              <p className="text-3xl font-bold text-gray-900">
                {totalWorkouts}
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">Keep going!</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">This Week</p>
              <p className="text-3xl font-bold text-gray-900">
                {thisWeekWorkouts}
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-emerald-600">
              <Activity className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">On track</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Avg Duration</p>
              <p className="text-3xl font-bold text-gray-900">
                {averageDuration}m
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-purple-600">
              <Trophy className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">Optimal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("current")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 ${
              activeTab === "current"
                ? "text-blue-600 border-b-2 border-blue-500 bg-blue-50"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <Dumbbell className="w-4 h-4" />
              Current Plan
            </span>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 px-6 py-4 text-sm font-medium transition-all duration-200 ${
              activeTab === "history"
                ? "text-blue-600 border-b-2 border-blue-500 bg-blue-50"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <Calendar className="w-4 h-4" />
              Workout History
            </span>
          </button>
        </div>

        <div className="p-6">
          {activeTab === "current" && (
            <div>
              {hasWorkoutPlan ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">
                        {profile.workoutPlan.name}
                      </h3>
                      <p className="text-gray-600 mt-1">
                        {profile.workoutPlan.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border border-emerald-200">
                        {profile.workoutPlan.difficulty}
                      </div>
                      <p className="text-gray-500 text-sm mt-1">
                        {profile.workoutPlan.frequency}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {profile.workoutPlan.workouts.map((workout) => (
                      <div
                        key={workout.id}
                        className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300 group"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                            {workout.name}
                          </h4>
                          <div className="flex items-center gap-3">
                            <span className="text-gray-500 text-sm font-medium bg-white px-3 py-1 rounded-full border border-gray-200">
                              {workout.duration} min
                            </span>
                            <Link
                              href={`/workouts/${workout.id}`}
                              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                              <Play className="w-4 h-4" />
                              Start Workout
                            </Link>
                          </div>
                        </div>

                        <p className="text-gray-600 text-sm mb-4">
                          {workout.description}
                        </p>

                        <div className="flex items-center gap-6 text-sm text-gray-500 mb-4">
                          <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-gray-200">
                            <Target className="w-4 h-4 text-orange-500" />
                            <span>{workout.muscleGroups.join(", ")}</span>
                          </div>
                          <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-gray-200">
                            <Dumbbell className="w-4 h-4 text-purple-500" />
                            <span>{workout.equipment.join(", ")}</span>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-gray-200">
                          <p className="text-gray-600 text-sm mb-3 font-medium">
                            {workout.exercises.length} exercises included
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {workout.exercises
                              .slice(0, 3)
                              .map((workoutExercise) => (
                                <span
                                  key={workoutExercise.id}
                                  className="bg-white text-gray-700 text-xs px-3 py-1 rounded-full border border-gray-200 font-medium"
                                >
                                  {workoutExercise.exercise.name}
                                </span>
                              ))}
                            {workout.exercises.length > 3 && (
                              <span className="text-gray-500 text-xs py-1 font-medium">
                                +{workout.exercises.length - 3} more exercises
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Dumbbell className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Workout Plan Yet
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto">
                    Generate your first AI-powered workout plan tailored to your
                    fitness goals and preferences
                  </p>
                  <Link
                    href="/workouts/generate"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    <Sparkles className="w-5 h-5" />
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
                      className="bg-gradient-to-r from-gray-50 to-green-50 rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">
                            {log.workout?.name || "Custom Workout"}
                          </h4>
                          <p className="text-gray-600 text-sm">
                            {new Date(log.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <p className="text-gray-900 font-semibold">
                              {log.duration} min
                            </p>
                          </div>
                          <p className="text-gray-500 text-sm">
                            {log.exercises.length} exercises
                          </p>
                        </div>
                      </div>
                      {log.notes && (
                        <p className="text-gray-600 text-sm mt-4 p-3 bg-white rounded-lg border border-gray-200">
                          {log.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Calendar className="w-10 h-10 text-gray-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Workout History
                  </h3>
                  <p className="text-gray-600">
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
