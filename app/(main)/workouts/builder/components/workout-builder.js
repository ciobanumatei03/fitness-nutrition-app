"use client";

import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle,
  ChevronLeft,
  Dumbbell,
  Edit2,
  Loader2,
  Settings,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createCustomWorkout } from "../../actions";
import { WorkoutBuilderButton } from "./workout-builder-button";
import { WorkoutBuilderExerciseCard } from "./workout-builder-exercise-card";
import { WorkoutBuilderRadioOption } from "./workout-builder-radio-option";

export default function WorkoutBuilder() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    type: "strength",
    bodyPart: "",
    equipment: "",
    level: "",
    force: "",
    mechanic: "",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedExercises, setSelectedExercises] = useState([]);
  const [customWorkout, setCustomWorkout] = useState({
    name: "",
    description: "",
  });
  const [isCreating, setIsCreating] = useState(false);

  const [muscleGroupExercises, setMuscleGroupExercises] = useState({});
  const [isAddingMoreMuscleGroups, setIsAddingMoreMuscleGroups] =
    useState(false);

  const router = useRouter();

  const muscleForceMapping = {
    chest: "push",
    shoulders: "push",
    triceps: "push",
    biceps: "pull",
    lats: "pull",
    "middle back": "pull",
    "lower back": "pull",
    traps: "pull",
    forearms: "pull",
    hamstrings: "pull",
    quadriceps: "neutral",
    glutes: "neutral",
    calves: "neutral",
    abdominals: "neutral",
    abductors: "neutral",
    adductors: "neutral",
    neck: "neutral",
  };

  const options = {
    type: [
      { value: "strength", label: "Strength" },
      { value: "cardio", label: "Cardio" },
      { value: "powerlifting", label: "Powerlifting" },
      { value: "olympic weightlifting", label: "Olympic Weightlifting" },
      { value: "plyometrics", label: "Plyometrics" },
      { value: "stretching", label: "Stretching" },
      { value: "strongman", label: "Strongman" },
    ],
    bodyPart: [
      { value: "chest", label: "Chest" },
      { value: "shoulders", label: "Shoulders" },
      { value: "biceps", label: "Biceps" },
      { value: "triceps", label: "Triceps" },
      { value: "forearms", label: "Forearms" },
      { value: "lats", label: "Lats" },
      { value: "middle back", label: "Middle Back" },
      { value: "lower back", label: "Lower Back" },
      { value: "traps", label: "Traps" },
      { value: "quadriceps", label: "Quadriceps" },
      { value: "hamstrings", label: "Hamstrings" },
      { value: "glutes", label: "Glutes" },
      { value: "calves", label: "Calves" },
      { value: "abdominals", label: "Abdominals" },
      { value: "abductors", label: "Abductors" },
      { value: "adductors", label: "Adductors" },
      { value: "neck", label: "Neck" },
    ],
    equipment: [
      { value: "body only", label: "Body Only" },
      { value: "barbell", label: "Barbell" },
      { value: "dumbbell", label: "Dumbbell" },
      { value: "cable", label: "Cable" },
      { value: "machine", label: "Machine" },
      { value: "kettlebells", label: "Kettlebells" },
      { value: "bands", label: "Bands" },
      { value: "e-z curl bar", label: "E-Z Curl Bar" },
      { value: "exercise ball", label: "Exercise Ball" },
      { value: "medicine ball", label: "Medicine Ball" },
      { value: "foam roll", label: "Foam Roll" },
      { value: "no equipment required", label: "No Equipment Required" },
      { value: "other", label: "Other" },
    ],
    level: [
      { value: "beginner", label: "Beginner" },
      { value: "intermediate", label: "Intermediate" },
      { value: "expert", label: "Expert" },
    ],
    force: [
      { value: "push", label: "Push" },
      { value: "pull", label: "Pull" },
      { value: "static", label: "Static" },
    ],
    mechanic: [
      { value: "compound", label: "Compound" },
      { value: "isolation", label: "Isolation" },
    ],
  };

  const determineForceType = (selectedMuscle) => {
    if (!selectedMuscle) return null;
    return muscleForceMapping[selectedMuscle];
  };

  const validateAndUpdateForce = (newBodyPart) => {
    const determinedForce = determineForceType(newBodyPart);
    if (determinedForce && determinedForce !== "neutral") {
      setFormData((prev) => ({ ...prev, force: determinedForce }));
    } else if (determinedForce === "neutral") {
      setFormData((prev) => ({ ...prev, force: "" }));
    }
  };

  const handleRadioChange = (category, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [category]: value };
      if (category === "bodyPart") {
        validateAndUpdateForce(newData.bodyPart);
      }
      return newData;
    });
  };

  const isForceOptionAvailable = (forceValue) => {
    if (!formData.bodyPart) return true;
    const determinedForce = determineForceType(formData.bodyPart);

    if (determinedForce === "neutral") {
      return true;
    }

    if (determinedForce) {
      return forceValue === determinedForce || forceValue === "static";
    }

    const muscleForce = muscleForceMapping[formData.bodyPart];
    return (
      muscleForce === "neutral" ||
      muscleForce === forceValue ||
      forceValue === "static"
    );
  };

  const getForceOptionClass = (forceValue) => {
    const isAvailable = isForceOptionAvailable(forceValue);
    const isSelected = formData.force === forceValue;

    if (!isAvailable) {
      return "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-50";
    }
    if (isSelected) {
      return "border-red-500 bg-red-50 text-red-700";
    }
    return "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 cursor-pointer";
  };

  const handleGenerateRecommendations = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/workouts/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Type: formData.type || "strength",
          BodyPart: formData.bodyPart,
          Equipment: formData.equipment || "body only",
          Level: formData.level || "beginner",
          Force: formData.force || null,
          Mechanic: formData.mechanic || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate recommendations");
      }

      const data = await response.json();
      const exercisesWithMuscle = (data.recommendations || []).map(
        (exercise) => ({
          ...exercise,
          muscle: formData.bodyPart,
        })
      );
      setRecommendations(exercisesWithMuscle);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      setRecommendations([]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      handleGenerateRecommendations();
    } else if (currentStep === 2) {
      if (selectedExercises.length > 0) {
        setMuscleGroupExercises((prev) => ({
          ...prev,
          [formData.bodyPart]: selectedExercises,
        }));
      }
    }
    setCurrentStep(currentStep + 1);
  };

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleAddMoreMuscleGroups = () => {
    if (selectedExercises.length > 0) {
      setMuscleGroupExercises((prev) => ({
        ...prev,
        [formData.bodyPart]: selectedExercises,
      }));
    }

    setFormData({
      type: formData.type,
      bodyPart: "",
      equipment: formData.equipment,
      level: formData.level,
      force: "",
      mechanic: formData.mechanic,
    });

    setRecommendations([]);
    setSelectedExercises([]);

    setIsAddingMoreMuscleGroups(true);

    setCurrentStep(1);
  };

  const handleExerciseSelect = (exercise) => {
    setSelectedExercises((prev) => [...prev, exercise]);
  };

  const handleWorkoutChange = (field, value) => {
    setCustomWorkout((prev) => ({ ...prev, [field]: value }));
  };

  const removeExercise = (index) => {
    setSelectedExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const getAllSelectedExercises = () => {
    const allExercises = [];
    Object.values(muscleGroupExercises).forEach((exercises) => {
      allExercises.push(...exercises);
    });

    return allExercises;
  };

  const createWorkout = async () => {
    setIsCreating(true);
    try {
      const allExercises = getAllSelectedExercises();

      const exercises = allExercises.map((exercise, index) => ({
        name: exercise.title,
        description: exercise.description,
        muscle: exercise.muscle || formData.bodyPart,
        type: formData.type,
        equipment: exercise.equipment,
        image1: exercise.image1,
        image2: exercise.image2,
        order: index + 1,
      }));

      await createCustomWorkout(customWorkout.name, exercises);
      router.push("/workouts");
    } catch (error) {
      console.error("Error creating workout:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const stepTitles = [
    { title: "Preferences", subtitle: "Set your workout preferences" },
    { title: "Exercises", subtitle: "Choose your exercises" },
    { title: "Finalize", subtitle: "Complete your workout" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="bg-white/70 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">
                  Workout Builder
                </h1>
              </div>
            </div>

            <div className="hidden sm:flex items-center space-x-2">
              {stepTitles.map((step, index) => (
                <div key={index} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                        index + 1 <= currentStep
                          ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                          : index + 1 === currentStep + 1
                          ? "bg-gray-200 text-gray-600 border-2 border-gray-300"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 text-center">
                      {step.title}
                    </div>
                  </div>
                  {index < stepTitles.length - 1 && (
                    <div
                      className={`w-12 h-0.5 mx-3 transition-all duration-300 ${
                        index + 1 < currentStep
                          ? "bg-gradient-to-r from-blue-500 to-purple-600"
                          : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="sm:hidden flex items-center space-x-2">
              <div className="text-sm font-medium text-gray-600">
                Step {currentStep} of {stepTitles.length}
              </div>
              <div className="w-16 h-1 bg-gray-200 rounded-full">
                <div
                  className="h-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-300"
                  style={{
                    width: `${(currentStep / stepTitles.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            {stepTitles[currentStep - 1].title}
          </h2>
          <p className="text-lg text-gray-600">
            {stepTitles[currentStep - 1].subtitle}
          </p>
        </div>

        <div className="w-full">
          {currentStep === 1 && (
            <Step1
              formData={formData}
              options={options}
              onRadioChange={handleRadioChange}
              isForceOptionAvailable={isForceOptionAvailable}
              getForceOptionClass={getForceOptionClass}
              determineForceType={determineForceType}
              onNext={handleNext}
              muscleGroupExercises={muscleGroupExercises}
              isAddingMoreMuscleGroups={isAddingMoreMuscleGroups}
            />
          )}
          {currentStep === 2 && (
            <Step2
              isGenerating={isGenerating}
              recommendations={recommendations}
              selectedExercises={selectedExercises}
              onSelect={handleExerciseSelect}
              onRemove={(exercise) =>
                setSelectedExercises((prev) =>
                  prev.filter((e) => e.rank !== exercise.rank)
                )
              }
              onPrevious={handlePrevious}
              onNext={handleNext}
              onAddMoreMuscleGroups={handleAddMoreMuscleGroups}
              muscleGroupExercises={muscleGroupExercises}
              currentMuscleGroup={formData.bodyPart}
            />
          )}
          {currentStep === 3 && (
            <Step3
              customWorkout={customWorkout}
              selectedExercises={selectedExercises}
              onWorkoutChange={handleWorkoutChange}
              onRemoveExercise={removeExercise}
              onPrevious={handlePrevious}
              onCreate={createWorkout}
              isCreating={isCreating}
              muscleGroupExercises={muscleGroupExercises}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function Step1({
  formData,
  options,
  onRadioChange,
  isForceOptionAvailable,
  getForceOptionClass,
  determineForceType,
  onNext,
  muscleGroupExercises,
  isAddingMoreMuscleGroups,
}) {
  const categoryIcons = {
    type: Zap,
    bodyPart: Target,
    equipment: Dumbbell,
    level: BarChart3,
    force: ArrowRight,
    mechanic: Settings,
  };

  const categoryDescriptions = {
    type: "What type of workout are you looking for?",
    bodyPart: "Which muscle group do you want to focus on?",
    equipment: "What equipment do you have available?",
    level: "What's your current fitness level?",
    force: "What type of movement pattern do you prefer?",
    mechanic: "Do you prefer compound or isolation exercises?",
  };

  const totalSelectedExercises = Object.values(
    muscleGroupExercises || {}
  ).reduce((total, exercises) => total + exercises.length, 0);

  return (
    <div className="max-w-6xl mx-auto">
      {isAddingMoreMuscleGroups && totalSelectedExercises > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mb-8 border border-blue-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Adding More Muscle Groups
              </h3>
              <p className="text-sm text-gray-600">
                You have {totalSelectedExercises} exercises selected from{" "}
                {Object.keys(muscleGroupExercises || {}).length} muscle group
                {Object.keys(muscleGroupExercises || {}).length > 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(muscleGroupExercises || {}).map(
              ([muscleGroup, exercises]) => (
                <div
                  key={muscleGroup}
                  className="bg-white rounded-lg p-3 border border-blue-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {muscleGroup}
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                      {exercises.length} exercises
                    </span>
                  </div>
                  <div className="text-xs text-gray-600">
                    {exercises
                      .slice(0, 3)
                      .map((ex) => ex.title)
                      .join(", ")}
                    {exercises.length > 3 && ` +${exercises.length - 3} more`}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {Object.entries(options).map(([category, categoryOptions]) => {
          const Icon = categoryIcons[category];
          return (
            <div
              key={category}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 capitalize">
                    {category.replace(/([A-Z])/g, " $1").trim()}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {categoryDescriptions[category]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categoryOptions.map((option) => (
                  <WorkoutBuilderRadioOption
                    key={option.value}
                    value={option.value}
                    label={option.label}
                    selected={formData[category]}
                    onChange={(e) => onRadioChange(category, e.target.value)}
                    disabled={
                      category === "force" &&
                      !isForceOptionAvailable(option.value)
                    }
                    className={
                      category === "force"
                        ? getForceOptionClass(option.value)
                        : ""
                    }
                  />
                ))}
              </div>

              {category === "force" && formData.bodyPart && (
                <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl">
                  <div className="flex items-start gap-2">
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center mt-0.5">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                    <p className="text-sm text-blue-700 leading-relaxed">
                      <strong>Tip:</strong>{" "}
                      {determineForceType(formData.bodyPart) === "neutral"
                        ? "This muscle group allows all force types. Choose the one that best fits your workout goals."
                        : "Force type has been automatically set based on your selected muscle group."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Your Selection
            </h3>
          </div>
          <div className="text-sm text-gray-500">
            {Object.values(formData).filter(Boolean).length} of{" "}
            {Object.keys(formData).length} selected
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          {Object.entries(formData).map(([key, value]) => (
            <div key={key} className="text-center">
              <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                {key.replace(/([A-Z])/g, " $1").trim()}
              </div>
              <div
                className={`text-sm font-medium ${
                  value ? "text-gray-900" : "text-gray-400"
                }`}
              >
                {value || "Not selected"}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center">
          <WorkoutBuilderButton
            onClick={onNext}
            variant="primary"
            size="lg"
            disabled={!formData.bodyPart || !formData.equipment}
            className="px-8 py-4 text-lg"
          >
            <Sparkles className="w-5 h-5" />
            {isAddingMoreMuscleGroups
              ? "Generate More Recommendations"
              : "Generate AI Recommendations"}
            <ArrowRight className="w-5 h-5" />
          </WorkoutBuilderButton>
        </div>
      </div>
    </div>
  );
}

export function Step2({
  isGenerating,
  recommendations,
  selectedExercises,
  onSelect,
  onRemove,
  onPrevious,
  onNext,
  onAddMoreMuscleGroups,
  muscleGroupExercises,
  currentMuscleGroup,
}) {
  const allSelectedExercises = [
    ...Object.values(muscleGroupExercises || {}).flat(),
    ...selectedExercises,
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {allSelectedExercises.length > 0 && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 mb-8 border border-green-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Selected Exercises
                </h3>
                <p className="text-sm text-gray-600">
                  {allSelectedExercises.length} exercise
                  {allSelectedExercises.length > 1 ? "s" : ""} selected from{" "}
                  {Object.keys(muscleGroupExercises || {}).length +
                    (selectedExercises.length > 0 ? 1 : 0)}{" "}
                  muscle group
                  {Object.keys(muscleGroupExercises || {}).length +
                    (selectedExercises.length > 0 ? 1 : 0) >
                  1
                    ? "s"
                    : ""}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <WorkoutBuilderButton
                onClick={onAddMoreMuscleGroups}
                variant="outline"
                size="md"
                className="border-blue-600 text-blue-600 hover:bg-blue-50"
              >
                <Target className="w-4 h-4" />
                Add More Muscle Groups
              </WorkoutBuilderButton>
              <WorkoutBuilderButton
                onClick={onNext}
                variant="primary"
                size="md"
                disabled={allSelectedExercises.length === 0}
              >
                Continue with {allSelectedExercises.length} exercises
                <ArrowRight className="w-5 h-5" />
              </WorkoutBuilderButton>
            </div>
          </div>

          <div className="space-y-4 mt-4">
            {/* Show exercises from other muscle groups */}
            {Object.entries(muscleGroupExercises || {}).map(
              ([muscleGroup, exercises]) => (
                <div
                  key={muscleGroup}
                  className="bg-white rounded-lg p-4 border border-green-200"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <Target className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900 capitalize">
                      {muscleGroup}
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                      {exercises.length} exercises
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {exercises.map((exercise) => (
                      <div
                        key={exercise.rank}
                        className="bg-gray-50 rounded-lg p-3 border border-gray-200 flex items-center justify-between min-w-0"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-white">
                              #{exercise.rank}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-900 truncate min-w-0">
                            {exercise.title}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {muscleGroup}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}

            {/* Show current muscle group exercises */}
            {selectedExercises.length > 0 && (
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <Target className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-gray-900 capitalize">
                    {currentMuscleGroup}
                  </span>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                    {selectedExercises.length} exercises
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {selectedExercises.map((exercise) => (
                    <div
                      key={exercise.rank}
                      className="bg-green-50 rounded-lg p-3 border border-green-200 flex items-center justify-between min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-white">
                            #{exercise.rank}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900 truncate min-w-0">
                          {exercise.title}
                        </span>
                      </div>
                      <button
                        onClick={() => onRemove(exercise)}
                        className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors flex-shrink-0 ml-2"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              AI Exercise Recommendations
            </h2>
          </div>
          <p className="text-gray-600 ml-13">
            Select exercises from our AI-powered recommendations tailored to
            your preferences
          </p>
        </div>

        <div className="p-6">
          {isGenerating ? (
            <div className="text-center py-20">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="w-8 h-8 animate-spin text-white" />
                </div>
                <div className="absolute inset-0 w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto animate-ping opacity-20"></div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Generating Your Personalized Workout
              </h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Our AI is analyzing your preferences and creating the perfect
                exercise recommendations just for you...
              </p>
            </div>
          ) : recommendations.length > 0 ? (
            <div className="space-y-4">
              {recommendations.map((exercise) => (
                <WorkoutBuilderExerciseCard
                  key={exercise.rank}
                  exercise={exercise}
                  isSelected={selectedExercises.some(
                    (e) => e.rank === exercise.rank
                  )}
                  onSelect={onSelect}
                  onRemove={onRemove}
                  showRank={true}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-10 h-10 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Recommendations Found
              </h3>
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                We couldn&apos;t find any exercises matching your preferences.
                Try going back and adjusting your filters.
              </p>
              <WorkoutBuilderButton
                onClick={onPrevious}
                variant="secondary"
                size="md"
              >
                <ChevronLeft className="w-5 h-5" />
                Adjust Preferences
              </WorkoutBuilderButton>
            </div>
          )}
        </div>

        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <WorkoutBuilderButton
              onClick={onPrevious}
              variant="secondary"
              size="md"
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </WorkoutBuilderButton>

            <div className="text-sm text-gray-500 text-center">
              {allSelectedExercises.length > 0 ? (
                <>
                  <span className="text-green-600 font-medium">
                    {allSelectedExercises.length} exercise
                    {allSelectedExercises.length > 1 ? "s" : ""} selected
                  </span>
                  <br />
                  <span>Click continue when you&apos;re ready</span>
                </>
              ) : (
                <span>Select at least one exercise to continue</span>
              )}
            </div>

            <div className="w-20 flex justify-end">
              {allSelectedExercises.length > 0 && (
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Step3({
  customWorkout,
  selectedExercises,
  onWorkoutChange,
  onRemoveExercise,
  onPrevious,
  onCreate,
  isCreating,
  muscleGroupExercises,
}) {
  const allSelectedExercises = Object.values(muscleGroupExercises || {}).flat();

  const finalExercises =
    allSelectedExercises.length > 0 ? allSelectedExercises : selectedExercises;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 sticky top-24">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                <Edit2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Workout Details
                </h3>
                <p className="text-sm text-gray-600">Customize your workout</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Workout Name *
                </label>
                <input
                  type="text"
                  value={customWorkout.name}
                  onChange={(e) => onWorkoutChange("name", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter workout name..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={customWorkout.description}
                  onChange={(e) =>
                    onWorkoutChange("description", e.target.value)
                  }
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe your workout..."
                />
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">
                  Workout Summary
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Exercises:</span>
                    <span className="font-medium">{finalExercises.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Muscle Groups:</span>
                    <span className="font-medium">
                      {Object.keys(muscleGroupExercises || {}).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Difficulty:</span>
                    <span className="font-medium capitalize">
                      {finalExercises.length > 6
                        ? "Advanced"
                        : finalExercises.length > 3
                        ? "Intermediate"
                        : "Beginner"}
                    </span>
                  </div>
                </div>
              </div>

              {Object.keys(muscleGroupExercises || {}).length > 0 && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">
                    Muscle Groups
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(muscleGroupExercises || {}).map(
                      ([muscleGroup, exercises]) => (
                        <div
                          key={muscleGroup}
                          className="flex justify-between items-center"
                        >
                          <span className="text-sm text-gray-600 capitalize">
                            {muscleGroup}
                          </span>
                          <span className="text-sm font-medium">
                            {exercises.length} exercises
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 mt-6">
              <WorkoutBuilderButton
                onClick={onCreate}
                variant="success"
                size="lg"
                disabled={!customWorkout.name || isCreating}
                className="w-full"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Creating Workout...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Create Workout
                  </>
                )}
              </WorkoutBuilderButton>

              <WorkoutBuilderButton
                onClick={onPrevious}
                variant="secondary"
                size="md"
                className="w-full"
              >
                <ChevronLeft className="w-5 h-5" />
                Back to Selection
              </WorkoutBuilderButton>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Selected Exercises
                    </h3>
                    <p className="text-sm text-gray-600">
                      {finalExercises.length} exercises ready for your workout
                      from {Object.keys(muscleGroupExercises || {}).length}{" "}
                      muscle group
                      {Object.keys(muscleGroupExercises || {}).length > 1
                        ? "s"
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">
                    {finalExercises.length}
                  </div>
                  <div className="text-xs text-gray-500">exercises</div>
                </div>
              </div>
            </div>

            <div className="p-6">
              {finalExercises.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Exercises Selected
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Go back to the previous step to select exercises for your
                    workout.
                  </p>
                  <WorkoutBuilderButton
                    onClick={onPrevious}
                    variant="primary"
                    size="md"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Select Exercises
                  </WorkoutBuilderButton>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(muscleGroupExercises || {}).map(
                    ([muscleGroup, exercises]) => (
                      <div key={muscleGroup} className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <Target className="w-4 h-4 text-white" />
                          </div>
                          <h4 className="text-lg font-semibold text-gray-900 capitalize">
                            {muscleGroup}
                          </h4>
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                            {exercises.length} exercises
                          </span>
                        </div>
                        <div className="space-y-4 ml-11">
                          {exercises.map((exercise, index) => (
                            <div key={exercise.rank} className="relative">
                              <div className="absolute -left-3 top-4 w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center z-10">
                                <span className="text-xs font-bold text-white">
                                  {index + 1}
                                </span>
                              </div>
                              <WorkoutBuilderExerciseCard
                                exercise={exercise}
                                isSelected={true}
                                onRemove={() => {}}
                                showRank={false}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
