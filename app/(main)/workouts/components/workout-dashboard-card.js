import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  Clock,
  Dumbbell,
  Eye,
  Pause,
  Play,
  Timer,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { WorkoutDashboardButton } from "./workout-dashboard-button";
import { WorkoutDashboardStatCard } from "./workout-dashboard-stat-card";

export function WorkoutDashboardCard({ workout, onAction, activeWorkoutId }) {
  const [showCompletedDetails, setShowCompletedDetails] = useState(false);
  const router = useRouter();
  const getStatusColor = (status) => {
    const colors = {
      READY: "bg-blue-100 text-blue-800",
      IN_PROGRESS: "bg-orange-100 text-orange-800",
      PAUSED: "bg-yellow-100 text-yellow-800",
      COMPLETED: "bg-green-100 text-green-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    const icons = {
      READY: <Play className="w-4 h-4" />,
      IN_PROGRESS: <Pause className="w-4 h-4" />,
      PAUSED: <Clock className="w-4 h-4" />,
      COMPLETED: <CheckCircle className="w-4 h-4" />,
    };
    return icons[status] || <Clock className="w-4 h-4" />;
  };

  const formatDuration = (seconds) => {
    if (!seconds) return "0 min";
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (seconds) => {
    if (!seconds) return "0:00";
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return hours > 0
      ? `${hours}:${mins.toString().padStart(2, "0")}:${secs
          .toString()
          .padStart(2, "0")}`
      : `${mins.toString().padStart(2, "0")}:${secs
          .toString()
          .padStart(2, "0")}`;
  };

  if (showCompletedDetails && workout.status === "COMPLETED") {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {workout.name} - Completed
          </h3>
          <WorkoutDashboardButton
            onClick={() => setShowCompletedDetails(false)}
            variant="secondary"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </WorkoutDashboardButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <WorkoutDashboardStatCard
            icon={Timer}
            label="Duration"
            value={
              workout.totalDuration ? formatTime(workout.totalDuration) : "N/A"
            }
            bgColor="from-blue-50 to-indigo-50"
            textColor="border-blue-200"
            iconColor="text-blue-600"
          />
          <WorkoutDashboardStatCard
            icon={Calendar}
            label="Completed"
            value={
              workout.completedAt ? formatDate(workout.completedAt) : "N/A"
            }
            bgColor="from-green-50 to-emerald-50"
            textColor="border-green-200"
            iconColor="text-green-600"
          />
          <WorkoutDashboardStatCard
            icon={Dumbbell}
            label="Exercises"
            value={workout.exercises.length}
            bgColor="from-purple-50 to-pink-50"
            textColor="border-purple-200"
            iconColor="text-purple-600"
          />
        </div>

        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900">Exercise Plan</h4>
          {workout.exercises.map((exercise, index) => (
            <div key={exercise.id} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-xs">
                    {index + 1}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{exercise.name}</p>
                  <p className="text-gray-500 text-sm capitalize">
                    {exercise.muscle}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {workout.name}
          </h3>
          <p className="text-gray-600 text-sm mb-3">{workout.description}</p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Dumbbell className="w-4 h-4" />
              {workout.exercises.length} exercises
            </span>
            {workout.duration && (
              <span className="flex items-center gap-1">
                <Timer className="w-4 h-4" />
                {formatDuration(workout.duration)}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDate(workout.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(
              workout.status
            )}`}
          >
            {getStatusIcon(workout.status)}
            {workout.status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {workout.status === "READY" && (
            <WorkoutDashboardButton
              onClick={() => router.push(`/workouts/${workout.id}`)}
              variant="primary"
              size="sm"
            >
              <Play className="w-4 h-4" />
              Start
            </WorkoutDashboardButton>
          )}
          {workout.status === "IN_PROGRESS" && (
            <WorkoutDashboardButton
              onClick={() => router.push(`/workouts/${workout.id}`)}
              variant={activeWorkoutId === workout.id ? "success" : "warning"}
              size="sm"
            >
              {activeWorkoutId === workout.id ? (
                <>
                  <Play className="w-4 h-4" />
                  Active
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4" />
                  Continue
                </>
              )}
            </WorkoutDashboardButton>
          )}
          {workout.status === "PAUSED" && (
            <WorkoutDashboardButton
              onClick={() => router.push(`/workouts/${workout.id}`)}
              variant="primary"
              size="sm"
            >
              <Play className="w-4 h-4" />
              Resume
            </WorkoutDashboardButton>
          )}
          {workout.status === "COMPLETED" && (
            <>
              <WorkoutDashboardButton
                onClick={() => onAction(workout.id, "restart")}
                variant="primary"
                size="sm"
              >
                <Play className="w-4 h-4" />
                Restart
              </WorkoutDashboardButton>
              <WorkoutDashboardButton
                onClick={() => setShowCompletedDetails(true)}
                variant="secondary"
                size="sm"
              >
                <Eye className="w-4 h-4" />
                View Details
              </WorkoutDashboardButton>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/workouts/${workout.id}`}>
            <WorkoutDashboardButton variant="secondary" size="sm">
              <Eye className="w-4 h-4" />
              View
            </WorkoutDashboardButton>
          </Link>
          <WorkoutDashboardButton
            onClick={() => onAction(workout.id, "delete")}
            variant="danger"
            size="sm"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </WorkoutDashboardButton>
        </div>
      </div>
    </div>
  );
}
