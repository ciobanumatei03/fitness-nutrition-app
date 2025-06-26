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
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Workout Complete!
          </h2>
          <p className="text-gray-300 mb-6">
            Great job! You&apos;ve completed your {workout.name} workout.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Total Time</p>
              <p className="text-white font-semibold">
                {formatTime(sessionDuration)}
              </p>
            </div>
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Exercises</p>
              <p className="text-white font-semibold">
                {workout.exercises.length}
              </p>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.push("/workouts")}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Workouts
            </button>
            <button
              onClick={saveWorkout}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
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
        <div className="flex justify-between items-center mb-2">
          <span className="text-white font-medium">
            Exercise {currentExerciseIndex + 1} of {workout.exercises.length}
          </span>
          <span className="text-gray-400">
            {completedExercises.size} completed
          </span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{
              width: `${
                ((currentExerciseIndex + 1) / workout.exercises.length) * 100
              }%`,
            }}
          />
        </div>
      </div>

      {/* Current Exercise */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {currentExercise.exercise.name}
            </h2>
            <p className="text-gray-400">
              {currentExercise.exercise.description}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white mb-1">
              {formatTime(time)}
            </div>
            <div className="text-gray-400 text-sm">Exercise Timer</div>
          </div>
        </div>

        {/* Exercise Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white/5 rounded-lg p-4">
            <p className="text-gray-400 text-sm">Sets</p>
            <p className="text-white font-semibold text-xl">
              {currentExercise.sets}
            </p>
          </div>
          <div className="bg-white/5 rounded-lg p-4">
            <p className="text-gray-400 text-sm">
              {currentExercise.reps ? "Reps" : "Duration"}
            </p>
            <p className="text-white font-semibold text-xl">
              {currentExercise.reps || `${currentExercise.duration}s`}
            </p>
          </div>
          <div className="bg-white/5 rounded-lg p-4">
            <p className="text-gray-400 text-sm">Rest</p>
            <p className="text-white font-semibold text-xl">
              {currentExercise.restTime}s
            </p>
          </div>
        </div>

        {/* Instructions */}
        {currentExercise.exercise.instructions && (
          <div className="mb-6">
            <h3 className="text-white font-semibold mb-3">Instructions:</h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-300">
              {currentExercise.exercise.instructions.map(
                (instruction, index) => (
                  <li key={index}>{instruction}</li>
                )
              )}
            </ol>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setIsActive(!isActive)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            {isActive ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5" />
            )}
            {isActive ? "Pause" : "Start"}
          </button>

          <button
            onClick={completeExercise}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            Complete
          </button>

          <button
            onClick={skipExercise}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <SkipForward className="w-5 h-5" />
            Skip
          </button>
        </div>
      </div>

      {/* Rest Timer */}
      {isResting && (
        <div className="bg-yellow-500/20 backdrop-blur-sm rounded-2xl p-6 border border-yellow-500/30 text-center">
          <Timer className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <h3 className="text-white font-semibold mb-2">Rest Time</h3>
          <div className="text-3xl font-bold text-yellow-400 mb-2">
            {formatTime(restTime)}
          </div>
          <p className="text-gray-300">Get ready for the next exercise!</p>
        </div>
      )}

      {/* Exercise List */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
        <h3 className="text-white font-semibold mb-4">Workout Plan</h3>
        <div className="space-y-3">
          {workout.exercises.map((exercise, index) => (
            <div
              key={exercise.id}
              className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                index === currentExerciseIndex
                  ? "bg-blue-500/20 border border-blue-500/30"
                  : completedExercises.has(index)
                  ? "bg-green-500/10 border border-green-500/20"
                  : "bg-white/5 border border-white/10"
              }`}
            >
              <div className="flex items-center gap-3">
                {completedExercises.has(index) ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Circle className="w-5 h-5 text-gray-400" />
                )}
                <div>
                  <p
                    className={`font-medium ${
                      completedExercises.has(index)
                        ? "text-green-400"
                        : "text-white"
                    }`}
                  >
                    {exercise.exercise.name}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {exercise.sets} sets ×{" "}
                    {exercise.reps || `${exercise.duration}s`}
                  </p>
                </div>
              </div>
              {index === currentExerciseIndex && (
                <span className="text-blue-400 text-sm font-medium">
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
