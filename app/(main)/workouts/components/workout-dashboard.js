"use client";

import {
  Activity,
  Award,
  BarChart3,
  Dumbbell,
  Flame,
  Heart,
  Plus,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WorkoutDashboardCard } from "./workout-dashboard-card";
import { WorkoutDashboardStatCard } from "./workout-dashboard-stat-card";
import {
  startWorkout,
  pauseWorkout,
  resumeWorkout,
  resetWorkout,
  finishWorkout,
  deleteCustomWorkout,
  restartWorkout,
} from "../actions";

export default function WorkoutDashboard({ profile, workoutStats }) {
  const router = useRouter();

  const handleWorkoutAction = async (
    workoutId,
    action,
    totalDuration = null
  ) => {
    try {
      switch (action) {
        case "start":
          await startWorkout(workoutId);
          break;
        case "pause":
          await pauseWorkout(workoutId);
          break;
        case "resume":
          await resumeWorkout(workoutId);
          break;
        case "reset":
          await resetWorkout(workoutId);
          break;
        case "finish":
          await finishWorkout(workoutId, totalDuration);
          break;
        case "delete":
          await deleteCustomWorkout(workoutId);
          break;
        case "restart":
          await restartWorkout(workoutId);
          break;
        default:
          console.error("Unknown action:", action);
          return;
      }
      router.refresh();
    } catch (error) {
      console.error("Error updating workout:", error);
    }
  };

  const formatCalories = (calories) => {
    if (calories >= 1000) {
      return `${(calories / 1000).toFixed(1)}k`;
    }
    return calories.toString();
  };

  const formatTime = (minutes) => {
    if (!minutes) return "0h 0m";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Workouts</h2>
          <p className="text-gray-600">
            Manage and track your custom workout sessions
          </p>
        </div>
        <Link
          href="/workouts/builder"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create New Workout
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <WorkoutDashboardStatCard
          icon={Target}
          label="Total Workouts"
          value={profile.customWorkouts.length}
          bgColor="bg-blue-100"
          textColor="border-blue-200"
          iconColor="text-blue-600"
        />
        <WorkoutDashboardStatCard
          icon={Flame}
          label="Calories Burned"
          value={formatCalories(workoutStats?.totalCaloriesBurned || 0)}
          bgColor="bg-red-100"
          textColor="border-red-200"
          iconColor="text-red-600"
        />
        <WorkoutDashboardStatCard
          icon={Timer}
          label="Total Time"
          value={formatTime(workoutStats?.totalDuration || 0)}
          bgColor="bg-purple-100"
          textColor="border-purple-200"
          iconColor="text-purple-600"
        />
        <WorkoutDashboardStatCard
          icon={Activity}
          label="Active Workouts"
          value={
            profile.customWorkouts.filter((w) => w.status === "IN_PROGRESS")
              .length
          }
          bgColor="bg-green-100"
          textColor="border-green-200"
          iconColor="text-green-600"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">This Week</h3>
          </div>
          <p className="text-3xl font-bold text-blue-900 mb-2">
            {workoutStats?.thisWeekWorkouts || 0}
          </p>
          <p className="text-blue-700 text-sm">workouts completed</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <Heart className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Muscle Groups
            </h3>
          </div>
          <p className="text-3xl font-bold text-green-900 mb-2">
            {workoutStats?.thisWeekMuscleGroups?.length || 0}
          </p>
          <p className="text-green-700 text-sm">
            trained this week
            {workoutStats?.thisWeekMuscleGroups?.length > 0 && (
              <span className="block text-xs mt-1 capitalize">
                {workoutStats.thisWeekMuscleGroups.slice(0, 2).join(", ")}
                {workoutStats.thisWeekMuscleGroups.length > 2 && "..."}
              </span>
            )}
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Average Duration
            </h3>
          </div>
          <p className="text-3xl font-bold text-purple-900 mb-2">
            {workoutStats?.averageDuration
              ? `${workoutStats.averageDuration}m`
              : "0m"}
          </p>
          <p className="text-purple-700 text-sm">per workout session</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">My Workouts</h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <BarChart3 className="w-4 h-4" />
            {profile.customWorkouts.length} total created
          </div>
        </div>

        {profile.customWorkouts.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Dumbbell className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No workouts yet
            </h3>
            <p className="text-gray-600 mb-4">
              Create your first custom workout to get started
            </p>
            <Link
              href="/workouts/builder"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Workout
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {profile.customWorkouts.map((workout) => (
              <WorkoutDashboardCard
                key={workout.id}
                workout={workout}
                onAction={handleWorkoutAction}
                activeWorkoutId={profile.activeWorkout?.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Workout Logs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">
            This Week&apos;s Sessions
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Activity className="w-4 h-4" />
            {profile.workoutLogs.length} sessions this week
          </div>
        </div>

        {profile.workoutLogs.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <Timer className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">No workout sessions this week</p>
          </div>
        ) : (
          <div className="space-y-4">
            {profile.workoutLogs.map((log) => (
              <div
                key={log.id}
                className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {log.workoutName || "Unknown Workout"}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {new Date(log.date).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Timer className="w-4 h-4" />
                      {log.duration} min
                    </div>
                    {log.caloriesBurned && (
                      <div className="flex items-center gap-1 text-sm text-orange-600">
                        <Flame className="w-4 h-4" />
                        {log.caloriesBurned} cal
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-900">
                      {log.duration - (log.totalRestTime || 0)}
                    </div>
                    <div className="text-sm text-blue-700">
                      Active Time (min)
                    </div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-lg font-bold text-gray-900">
                      {log.totalRestTime || 0}
                    </div>
                    <div className="text-sm text-gray-700">Rest Time (min)</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-900">
                      {log.exercises?.length || 0}
                    </div>
                    <div className="text-sm text-green-700">Exercises</div>
                  </div>
                </div>

                {log.exercises && log.exercises.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="font-medium text-gray-900 text-sm">
                      Exercises Performed:
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {log.exercises.map((exercise, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded"
                        >
                          <div>
                            <span className="font-medium text-sm">
                              {exercise.exerciseName ||
                                exercise.customWorkoutExercise?.name}
                            </span>
                            <span className="text-xs text-gray-500 ml-2 capitalize">
                              {exercise.exerciseMuscle ||
                                exercise.customWorkoutExercise?.muscle}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600">
                            {exercise.sets?.length || 0} sets
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
