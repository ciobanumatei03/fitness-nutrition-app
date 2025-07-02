"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Play,
  Pause,
  SkipForward,
  Timer,
  CheckCircle,
  Circle,
  ArrowLeft,
  Save,
  Award,
  Target,
  Clock,
  Zap,
  TrendingUp,
} from "lucide-react";

export default function WorkoutSession({ workout }) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(0);
  const [restTime, setRestTime] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [completedExercises, setCompletedExercises] = useState(new Set());
  const [exerciseLogs, setExerciseLogs] = useState({});
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [sessionDuration, setSessionDuration] = useState(0);

  const router = useRouter();

  const currentExercise = workout.exercises[currentExerciseIndex];
  const isLastExercise = currentExerciseIndex === workout.exercises.length - 1;
  const allExercisesCompleted =
    completedExercises.size === workout.exercises.length;

  useEffect(() => {
    if (!sessionStartTime) {
      setSessionStartTime(new Date());
    }
  }, []);

  useEffect(() => {
    let interval = null;
    if (isActive && !isResting) {
      interval = setInterval(() => {
        setTime((time) => time + 1);
      }, 1000);
    } else if (isResting && restTime > 0) {
      interval = setInterval(() => {
        setRestTime((time) => {
          if (time <= 1) {
            setIsResting(false);
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, isResting, restTime]);

  useEffect(() => {
    if (sessionStartTime) {
      const interval = setInterval(() => {
        setSessionDuration(Math.floor((new Date() - sessionStartTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [sessionStartTime]);

  const startRest = (duration) => {
    setIsResting(true);
    setRestTime(duration);
    setIsActive(false);
  };

  const completeExercise = () => {
    setCompletedExercises((prev) => new Set([...prev, currentExerciseIndex]));

    // Start rest timer
    if (currentExercise.restTime > 0 && !isLastExercise) {
      startRest(currentExercise.restTime);
    }

    // Move to next exercise
    if (!isLastExercise) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setTime(0);
    }
  };

  const skipExercise = () => {
    if (!isLastExercise) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setTime(0);
      setIsResting(false);
      setRestTime(0);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const saveWorkout = async () => {
    try {
      const response = await fetch("/api/workouts/log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workoutId: workout.id,
          duration: Math.floor(sessionDuration / 60), // Convert to minutes
          exercises: Object.values(exerciseLogs),
          notes: "Completed workout session",
        }),
      });

      if (response.ok) {
        router.push("/workouts");
      }
    } catch (error) {
      console.error("Error saving workout:", error);
    }
  };

  if (allExercisesCompleted) {
    return (
      <div className="max-w-2xl mx-auto text-center">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Award className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Workout Complete!
          </h2>
          <p className="text-gray-600 mb-8 text-lg">
            Amazing job! You&apos;ve successfully completed your {workout.name}{" "}
            workout. Keep up the great work! 🎉
          </p>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
              <div className="flex items-center justify-center mb-2">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-blue-700 text-sm font-medium">Total Time</p>
              <p className="text-blue-900 font-bold text-2xl">
                {formatTime(sessionDuration)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
              <div className="flex items-center justify-center mb-2">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-purple-700 text-sm font-medium">Exercises</p>
              <p className="text-purple-900 font-bold text-2xl">
                {workout.exercises.length}
              </p>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.push("/workouts")}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 border border-gray-200"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Workouts
            </button>
            <button
              onClick={saveWorkout}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Save className="w-5 h-5" />
              Save Workout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">
                {currentExerciseIndex + 1}
              </span>
            </div>
            <div>
              <span className="text-gray-900 font-semibold text-lg">
                Exercise {currentExerciseIndex + 1} of{" "}
                {workout.exercises.length}
              </span>
              <p className="text-gray-500 text-sm">
                {completedExercises.size} completed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <span className="text-green-700 font-medium">
              {Math.round(
                ((currentExerciseIndex + 1) / workout.exercises.length) * 100
              )}
              % Complete
            </span>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${
                ((currentExerciseIndex + 1) / workout.exercises.length) * 100
              }%`,
            }}
          />
        </div>
      </div>

      {/* Current Exercise */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                {currentExercise.exercise.name}
              </h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              {currentExercise.exercise.description}
            </p>
          </div>
          <div className="text-right ml-6">
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {formatTime(time)}
              </div>
              <div className="text-gray-600 text-sm font-medium">
                Exercise Timer
              </div>
            </div>
          </div>
        </div>

        {/* Exercise Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-200">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-emerald-600" />
              <p className="text-emerald-700 text-sm font-medium">Sets</p>
            </div>
            <p className="text-emerald-900 font-bold text-xl">
              {currentExercise.sets}
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-blue-600" />
              <p className="text-blue-700 text-sm font-medium">
                {currentExercise.reps ? "Reps" : "Duration"}
              </p>
            </div>
            <p className="text-blue-900 font-bold text-xl">
              {currentExercise.reps || `${currentExercise.duration}s`}
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <Timer className="w-5 h-5 text-purple-600" />
              <p className="text-purple-700 text-sm font-medium">Rest</p>
            </div>
            <p className="text-purple-900 font-bold text-xl">
              {currentExercise.restTime}s
            </p>
          </div>
        </div>

        {/* Instructions */}
        {currentExercise.exercise.instructions && (
          <div className="mb-6">
            <h3 className="text-gray-900 font-semibold mb-3 text-lg">
              Instructions:
            </h3>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                {currentExercise.exercise.instructions.map(
                  (instruction, index) => (
                    <li key={index} className="leading-relaxed">
                      {instruction}
                    </li>
                  )
                )}
              </ol>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`px-8 py-4 rounded-xl font-medium transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105 ${
              isActive
                ? "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
                : "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
            }`}
          >
            {isActive ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5" />
            )}
            <span>{isActive ? "Pause" : "Start"}</span>
          </button>

          <button
            onClick={completeExercise}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-8 py-4 rounded-xl font-medium transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <CheckCircle className="w-5 h-5" />
            <span>Complete Exercise</span>
          </button>

          <button
            onClick={skipExercise}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-8 py-4 rounded-xl font-medium transition-all duration-200 flex items-center gap-3 border border-gray-200"
          >
            <SkipForward className="w-5 h-5" />
            <span>Skip</span>
          </button>
        </div>
      </div>

      {/* Rest Timer */}
      {isResting && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-6 border border-orange-200 text-center mb-8 shadow-lg">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center">
              <Timer className="w-6 h-6 text-white" />
            </div>
          </div>
          <h3 className="text-gray-900 font-semibold mb-2 text-lg">
            Rest Time
          </h3>
          <div className="text-4xl font-bold text-orange-600 mb-3">
            {formatTime(restTime)}
          </div>
          <p className="text-gray-600">Get ready for the next exercise!</p>
        </div>
      )}

      {/* Exercise List */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-gray-900 font-semibold mb-4 text-lg">
          Workout Plan
        </h3>
        <div className="space-y-3">
          {workout.exercises.map((exercise, index) => (
            <div
              key={exercise.id}
              className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${
                index === currentExerciseIndex
                  ? "bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-300"
                  : completedExercises.has(index)
                  ? "bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200"
                  : "bg-gray-50 border-2 border-gray-200 hover:bg-gray-100"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="relative">
                  {completedExercises.has(index) ? (
                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  ) : (
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        index === currentExerciseIndex
                          ? "bg-gradient-to-br from-blue-500 to-purple-600"
                          : "bg-gray-300"
                      }`}
                    >
                      <Circle className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <p
                    className={`font-medium ${
                      completedExercises.has(index)
                        ? "text-green-700"
                        : index === currentExerciseIndex
                        ? "text-blue-700"
                        : "text-gray-900"
                    }`}
                  >
                    {exercise.exercise.name}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {exercise.sets} sets ×{" "}
                    {exercise.reps || `${exercise.duration}s`}
                  </p>
                </div>
              </div>
              {index === currentExerciseIndex && (
                <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium px-3 py-1 rounded-full">
                  Current
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
