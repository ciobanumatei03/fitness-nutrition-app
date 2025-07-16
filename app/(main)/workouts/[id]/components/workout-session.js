"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Play,
  Pause,
  CheckCircle,
  ArrowLeft,
  Save,
  Target,
  Clock,
  Zap,
  Edit,
  Flame,
  Timer,
  TrendingUp,
  Activity,
  X,
  Plus,
  Minus,
  Eye,
  Dumbbell,
} from "lucide-react";

import {
  startWorkout,
  pauseWorkout,
  resumeWorkout,
  calculateCaloriesBurned,
  logWorkout,
} from "../../actions";

import { WorkoutSessionButton } from "./workout-session-button";

export default function WorkoutSession({ workout, sessionData }) {
  const [isActive, setIsActive] = useState(false);
  const [totalElapsedTime, setTotalElapsedTime] = useState(0);
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [expandedExercise, setExpandedExercise] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [completionData, setCompletionData] = useState({
    totalRestTime: "",
    customDuration: "",
    exercises: workout.exercises.map((ex) => ({ id: ex.id, sets: [] })),
  });

  const router = useRouter();
  console.log(workout.exercises);

  useEffect(() => {
    if (sessionData.hasActiveWorkout && !sessionData.isThisWorkoutActive) {
      router.push(`/workouts/${sessionData.activeWorkoutId}`);
      return;
    }

    const initializeTimer = () => {
      const storageKey = `workout_${workout.id}_timer`;
      const storedData = localStorage.getItem(storageKey);

      if (storedData) {
        const {
          totalElapsedTime: stored,
          isActive: wasActive,
          lastUpdateTime,
        } = JSON.parse(storedData);

        let adjustedElapsedTime = stored || 0;

        if (wasActive && lastUpdateTime) {
          const timeSinceLastUpdate = Math.floor(
            (new Date() - new Date(lastUpdateTime)) / 1000
          );
          adjustedElapsedTime += timeSinceLastUpdate;
        }

        setTotalElapsedTime(adjustedElapsedTime);
        setIsActive(wasActive || false);
      } else if (sessionData.isThisWorkoutActive) {
        if (sessionData.startTime) {
          const startTime = new Date(sessionData.startTime);
          const elapsed = Math.floor((new Date() - startTime) / 1000);
          setTotalElapsedTime(elapsed);
          setIsActive(sessionData.workoutStatus === "IN_PROGRESS");
        }
      }
    };

    initializeTimer();
  }, [sessionData, workout.id, router]);

  useEffect(() => {
    let interval;

    if (isActive) {
      interval = setInterval(() => {
        setTotalElapsedTime((prev) => {
          const newTime = prev + 1;

          const storageKey = `workout_${workout.id}_timer`;
          localStorage.setItem(
            storageKey,
            JSON.stringify({
              totalElapsedTime: newTime,
              isActive: true,
              lastUpdateTime: new Date().toISOString(),
            })
          );
          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, workout.id]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isPausedStatus =
      sessionData.workoutStatus === "PAUSED" ||
      (localStorage.getItem(`workout_${workout.id}_timer`) && !isActive);
    setIsPaused(isPausedStatus);
  }, [sessionData.workoutStatus, workout.id, isActive]);

  if (workout.status === "COMPLETED") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-white/20 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Workout Completed!
            </h2>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
              This workout has already been completed. You can view your workout
              history in the dashboard.
            </p>
            <div className="flex gap-4 justify-center">
              <WorkoutSessionButton
                onClick={() => router.push("/workouts")}
                variant="primary"
                size="lg"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Workouts
              </WorkoutSessionButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const formatTime = (seconds) => {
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

  const handleStartWorkout = async () => {
    try {
      await startWorkout(workout.id);
      setIsActive(true);
      setTotalElapsedTime(0);

      const storageKey = `workout_${workout.id}_timer`;
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          totalElapsedTime: 0,
          isActive: true,
          lastUpdateTime: new Date().toISOString(),
        })
      );
    } catch (error) {
      console.error("Error starting workout:", error);
    }
  };

  const handlePauseWorkout = async () => {
    try {
      await pauseWorkout(workout.id);
      setIsActive(false);

      const storageKey = `workout_${workout.id}_timer`;
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          totalElapsedTime,
          isActive: false,
          lastUpdateTime: new Date().toISOString(),
        })
      );
    } catch (error) {
      console.error("Error pausing workout:", error);
    }
  };

  const handleResumeWorkout = async () => {
    try {
      await resumeWorkout(workout.id);
      setIsActive(true);

      const storageKey = `workout_${workout.id}_timer`;
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          totalElapsedTime,
          isActive: true,
          lastUpdateTime: new Date().toISOString(),
        })
      );
    } catch (error) {
      console.error("Error resuming workout:", error);
    }
  };

  const handleSetDataChange = (exerciseId, setIndex, field, value) => {
    setCompletionData((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id === exerciseId) {
          const newSets = [...ex.sets];
          if (!newSets[setIndex]) {
            const exercise = workout.exercises.find((e) => e.id === exerciseId);
            const isCardio = exercise.type === "cardio";
            newSets[setIndex] = isCardio
              ? { minutes: "", reps: "", weight: "" }
              : { reps: "", weight: "" };
          }
          newSets[setIndex] = { ...newSets[setIndex], [field]: value };
          return { ...ex, sets: newSets };
        }
        return ex;
      }),
    }));
  };

  const addSet = (exerciseId) => {
    setCompletionData((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id === exerciseId) {
          const exercise = workout.exercises.find((e) => e.id === exerciseId);
          const isCardio = exercise.type === "cardio";
          const newSet = isCardio
            ? { minutes: "", reps: "", weight: "" }
            : { reps: "", weight: "" };
          return { ...ex, sets: [...ex.sets, newSet] };
        }
        return ex;
      }),
    }));
  };

  const removeSet = (exerciseId, setIndex) => {
    setCompletionData((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, sets: ex.sets.filter((_, index) => index !== setIndex) }
          : ex
      ),
    }));
  };

  const handleCalculateCalories = async () => {
    try {
      const processedExercises = completionData.exercises.map((ex) => {
        const exerciseDetails = workout.exercises.find(
          (exercise) => exercise.id === ex.id
        );

        return {
          ...ex,
          name: exerciseDetails?.name || "Unknown Exercise",
          sets: ex.sets.map((set) => ({
            reps: parseInt(set.reps) || 0,
            weight: parseFloat(set.weight) || 0,
            minutes: parseFloat(set.minutes) || 0,
          })),
        };
      });

      const finalDuration = completionData.customDuration
        ? parseInt(completionData.customDuration)
        : Math.floor(totalElapsedTime / 60);

      const workoutData = {
        duration: finalDuration,
        totalRestTime: parseInt(completionData.totalRestTime) || 0,
        exercises: processedExercises,
        workoutName: workout.name,
      };

      const caloriesBurned = await calculateCaloriesBurned(workoutData);
      return caloriesBurned;
    } catch (error) {
      console.error("Error calculating calories:", error);
    }
    return 0;
  };

  const handleSaveWorkout = async () => {
    try {
      const hasSets = completionData.exercises.some((ex) => ex.sets.length > 0);
      if (!hasSets) {
        alert(
          "Please add at least one set for an exercise to complete the workout."
        );
        return;
      }

      setIsActive(false);

      const processedExercises = completionData.exercises.map((ex) => {
        const exerciseDetails = workout.exercises.find(
          (exercise) => exercise.id === ex.id
        );

        return {
          ...ex,
          name: exerciseDetails?.name || "Unknown Exercise",
          sets: ex.sets.map((set) => ({
            reps: parseInt(set.reps) || 0,
            weight: parseFloat(set.weight) || 0,
            minutes: parseFloat(set.minutes) || 0,
          })),
        };
      });

      const finalDuration = completionData.customDuration
        ? parseInt(completionData.customDuration)
        : Math.floor(totalElapsedTime / 60);

      const caloriesBurned = await handleCalculateCalories();
      await logWorkout(
        workout.id,
        finalDuration,
        parseInt(completionData.totalRestTime) || 0,
        processedExercises,
        caloriesBurned
      );

      localStorage.removeItem(`workout_${workout.id}_timer`);
      router.push("/workouts");
    } catch (error) {
      console.error("Error saving workout:", error);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800 border-green-200";
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Advanced":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (showCompletionForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                <Edit className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">
                  Complete Workout Details
                </h2>
                <p className="text-gray-600">
                  Add your workout performance data
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Total Rest Time (minutes)
                </label>
                <input
                  type="number"
                  value={completionData.totalRestTime}
                  onChange={(e) =>
                    setCompletionData((prev) => ({
                      ...prev,
                      totalRestTime: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Custom Duration (minutes)
                </label>
                <input
                  type="number"
                  value={completionData.customDuration}
                  onChange={(e) =>
                    setCompletionData((prev) => ({
                      ...prev,
                      customDuration: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder={`Current: ${Math.floor(
                    totalElapsedTime / 60
                  )} minutes`}
                />
                <p className="text-sm text-gray-500">
                  Leave empty to use timer duration (
                  {Math.floor(totalElapsedTime / 60)} minutes)
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900">
                Exercise Performance
              </h3>
              {workout.exercises.map((exercise, index) => {
                const isCardio = exercise.type === "cardio";
                return (
                  <div key={exercise.id} className="bg-gray-50 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h4 className="text-xl font-semibold text-gray-900">
                          {exercise.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-gray-600 capitalize">
                            {exercise.muscle}
                          </p>
                          {isCardio && (
                            <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded-full font-medium">
                              Cardio
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => addSet(exercise.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Add Set
                      </button>
                    </div>

                    {completionData.exercises[index].sets.length > 0 ? (
                      <div className="space-y-4">
                        {completionData.exercises[index].sets.map(
                          (set, setIndex) => (
                            <div
                              key={setIndex}
                              className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
                            >
                              <div className="flex items-center justify-between mb-4">
                                <span className="font-semibold text-gray-900 text-lg">
                                  Set {setIndex + 1}
                                </span>
                                <button
                                  onClick={() =>
                                    removeSet(exercise.id, setIndex)
                                  }
                                  className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              {isCardio ? (
                                // Cardio Exercise Inputs
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                      Minutes
                                    </label>
                                    <input
                                      type="number"
                                      step="0.1"
                                      value={set.minutes || ""}
                                      onChange={(e) =>
                                        handleSetDataChange(
                                          exercise.id,
                                          setIndex,
                                          "minutes",
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                      placeholder="0"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                      Reps (optional)
                                    </label>
                                    <input
                                      type="number"
                                      value={set.reps || ""}
                                      onChange={(e) =>
                                        handleSetDataChange(
                                          exercise.id,
                                          setIndex,
                                          "reps",
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                      placeholder="0"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                      Weight (kg) (optional)
                                    </label>
                                    <input
                                      type="number"
                                      step="0.5"
                                      value={set.weight || ""}
                                      onChange={(e) =>
                                        handleSetDataChange(
                                          exercise.id,
                                          setIndex,
                                          "weight",
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                      placeholder="0"
                                    />
                                  </div>
                                </div>
                              ) : (
                                // Strength Exercise Inputs
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                      Reps
                                    </label>
                                    <input
                                      type="number"
                                      value={set.reps || ""}
                                      onChange={(e) =>
                                        handleSetDataChange(
                                          exercise.id,
                                          setIndex,
                                          "reps",
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                      placeholder="0"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                      Weight (kg)
                                    </label>
                                    <input
                                      type="number"
                                      step="0.5"
                                      value={set.weight || ""}
                                      onChange={(e) =>
                                        handleSetDataChange(
                                          exercise.id,
                                          setIndex,
                                          "weight",
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                      placeholder="0"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500 bg-white rounded-xl border-2 border-dashed border-gray-300">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Plus className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-gray-600 font-medium">
                          No sets added yet
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Click Add Set to start tracking your performance
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-4 justify-center mt-8 pt-8 border-t border-gray-200">
              <WorkoutSessionButton
                onClick={() => {
                  setShowCompletionForm(false);
                  setIsActive(true);

                  const storageKey = `workout_${workout.id}_timer`;
                  localStorage.setItem(
                    storageKey,
                    JSON.stringify({
                      totalElapsedTime,
                      isActive: true,
                      lastUpdateTime: new Date().toISOString(),
                    })
                  );
                }}
                variant="secondary"
                size="lg"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </WorkoutSessionButton>
              <WorkoutSessionButton
                onClick={handleSaveWorkout}
                variant="success"
                size="lg"
              >
                <Save className="w-5 h-5" />
                Save Workout
              </WorkoutSessionButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 border-0 shadow-2xl rounded-2xl">
          <div className="p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  Ready to Transform
                </h2>
                <p className="text-blue-100">
                  Your {workout.name.toLowerCase()} workout awaits
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="flex items-center gap-2 text-white/80 mb-2">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-medium">Timer</span>
                  </div>
                  <div className="text-4xl md:text-5xl font-mono font-bold text-white">
                    {formatTime(totalElapsedTime)}
                  </div>
                  <div className="text-blue-100 text-sm mt-1">
                    {isPaused ? "Paused" : isActive ? "In Progress" : "Ready"}
                  </div>
                </div>

                <div className="flex gap-3">
                  {!isActive ? (
                    isPaused ? (
                      <button
                        onClick={handleResumeWorkout}
                        className="bg-white text-blue-600 hover:bg-blue-50 shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-4 text-lg font-semibold rounded-xl flex items-center gap-2"
                      >
                        <Play className="w-5 h-5" />
                        Resume Workout
                      </button>
                    ) : (
                      <button
                        onClick={handleStartWorkout}
                        className="bg-white text-blue-600 hover:bg-blue-50 shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-4 text-lg font-semibold rounded-xl flex items-center gap-2"
                      >
                        <Play className="w-5 h-5" />
                        Start Workout
                      </button>
                    )
                  ) : (
                    <div className="flex gap-3">
                      <button
                        onClick={handlePauseWorkout}
                        className="bg-white/20 text-white hover:bg-white/30 shadow-lg hover:shadow-xl transition-all duration-200 px-6 py-3 text-md font-semibold rounded-xl flex items-center gap-2"
                      >
                        <Pause className="w-5 h-5" />
                        Pause
                      </button>
                      <button
                        onClick={() => {
                          setShowCompletionForm(true);
                          setIsActive(false);

                          const storageKey = `workout_${workout.id}_timer`;
                          localStorage.setItem(
                            storageKey,
                            JSON.stringify({
                              totalElapsedTime,
                              isActive: false,
                              lastUpdateTime: new Date().toISOString(),
                            })
                          );
                        }}
                        className="bg-green-500 text-white hover:bg-green-600 shadow-lg hover:shadow-xl transition-all duration-200 px-6 py-3 text-md font-semibold rounded-xl flex items-center gap-2"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Complete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200/50 shadow-lg hover:shadow-xl transition-all duration-200 rounded-2xl">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-emerald-700 mb-1">
                    Total Exercises
                  </p>
                  <p className="text-3xl font-bold text-emerald-900">
                    {workout.exercises.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200/50 shadow-lg hover:shadow-xl transition-all duration-200 rounded-2xl">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-700 mb-1">
                    Workout Status
                  </p>
                  <p className="text-xl font-bold text-blue-900">
                    {isPaused
                      ? "Paused"
                      : isActive
                      ? "In Progress"
                      : "Ready to Start"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-rose-50 to-pink-50 border-rose-200/50 shadow-lg hover:shadow-xl transition-all duration-200 rounded-2xl">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-rose-700 mb-1">
                    Progress
                  </p>
                  <p className="text-xl font-bold text-rose-900">
                    {isPaused ? "Paused" : isActive ? "Active" : "Not Started"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm border-white/20 shadow-xl rounded-2xl">
          <div className="p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg">
                <Dumbbell className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Exercise Plan
              </h2>
            </div>

            <div className="space-y-4">
              {workout.exercises.map((exercise, index) => {
                console.log(exercise);
                const isCardio = exercise.type === "cardio";
                return (
                  <div
                    key={exercise.id}
                    className="bg-white border-gray-200/50 shadow-md hover:shadow-lg transition-all duration-200 group rounded-2xl"
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg text-white font-bold text-lg">
                            {index + 1}
                          </div>
                          <div className="space-y-2">
                            <h3 className="text-lg font-semibold text-gray-900 capitalize">
                              {exercise.name}
                            </h3>
                            <div className="flex items-center gap-3">
                              <span className="bg-gray-100 text-gray-700 border-gray-200 px-3 py-1 rounded-full text-sm font-medium capitalize">
                                {exercise.muscle}
                              </span>
                              {isCardio && (
                                <span className="bg-orange-100 text-orange-700 border-orange-200 px-3 py-1 rounded-full text-sm font-medium border">
                                  Cardio
                                </span>
                              )}
                              <span
                                className={`${getDifficultyColor(
                                  "Intermediate"
                                )} px-3 py-1 rounded-full text-sm font-medium border`}
                              >
                                Exercise #{exercise.order}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            setExpandedExercise(
                              expandedExercise === exercise.id
                                ? null
                                : exercise.id
                            )
                          }
                          className="bg-white hover:bg-gray-50 border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 group-hover:border-purple-300 px-4 py-2 rounded-xl border flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          {expandedExercise === exercise.id ? "Hide" : "View"}
                        </button>
                      </div>

                      {expandedExercise === exercise.id && (
                        <div className="mt-6 pt-6 border-t border-gray-100">
                          <div className="space-y-6">
                            {exercise.description && (
                              <div className="bg-gray-50 rounded-xl p-4">
                                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                  <Target className="w-4 h-4 text-blue-600" />
                                  Description
                                </h4>
                                <p className="text-gray-600 leading-relaxed">
                                  {exercise.description}
                                </p>
                              </div>
                            )}

                            {(exercise.image1 || exercise.image2) && (
                              <div className="bg-gray-50 rounded-xl p-4">
                                <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                  <Eye className="w-4 h-4 text-green-600" />
                                  Exercise Images
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {exercise.image1 && (
                                    <div className="space-y-3">
                                      <div className="relative w-full h-80 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-sm">
                                        <Image
                                          src={exercise.image1}
                                          alt={`${exercise.name} - Start Position`}
                                          fill
                                          className="object-cover hover:scale-105 transition-transform duration-300"
                                        />
                                      </div>
                                      <p className="text-sm text-gray-600 text-center font-medium">
                                        Start Position
                                      </p>
                                    </div>
                                  )}
                                  {exercise.image2 && (
                                    <div className="space-y-3">
                                      <div className="relative w-full h-80 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-sm">
                                        <Image
                                          src={exercise.image2}
                                          alt={`${exercise.name} - End Position`}
                                          fill
                                          className="object-cover hover:scale-105 transition-transform duration-300"
                                        />
                                      </div>
                                      <p className="text-sm text-gray-600 text-center font-medium">
                                        End Position
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            <div className="bg-gray-50 rounded-xl p-4">
                              <h4 className="font-semibold text-gray-900 mb-3">
                                Target Muscle & Type
                              </h4>
                              <div className="flex items-center gap-3">
                                <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium capitalize">
                                  <Target className="w-4 h-4" />
                                  {exercise.muscle.toUpperCase()}
                                </span>
                                {isCardio && (
                                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                                    <Clock className="w-4 h-4" />
                                    Cardio Exercise
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                                  <Clock className="w-4 h-4" />
                                  {exercise.type.toUpperCase()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
