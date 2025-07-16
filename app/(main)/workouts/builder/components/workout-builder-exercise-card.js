import { cn } from "@/lib/utils";
import { CheckCircle, Dumbbell, Target } from "lucide-react";
import Image from "next/image";

export function WorkoutBuilderExerciseCard({
  exercise,
  isSelected,
  onSelect,
  onRemove,
  showRank = false,
}) {
  const handleCardClick = () => {
    if (isSelected) {
      onRemove(exercise);
    } else {
      onSelect(exercise);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={cn(
        "group relative bg-white border-2 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl",
        isSelected
          ? "border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg"
          : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
      )}
    >
      {isSelected && (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl pointer-events-none" />
      )}

      <div className="flex items-start gap-3 mb-4">
        {showRank && (
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">
                {exercise.rank}
              </span>
            </div>
            {isSelected && (
              <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-xl text-gray-900 mb-1 group-hover:text-blue-600 transition-colors break-words line-clamp-2">
            {exercise.title}
          </h3>
          {showRank && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-500 font-medium">
                Score: {exercise.score}
              </span>
              <div className="flex items-center gap-1">
                <Target className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <span className="text-sm text-gray-600 capitalize truncate">
                  {exercise.muscle}
                </span>
              </div>
            </div>
          )}
        </div>

        {isSelected && (
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
          </div>
        )}
      </div>

      <p className="text-gray-600 text-sm mb-6 leading-relaxed line-clamp-3">
        {exercise.description}
      </p>

      {(exercise.image1 || exercise.image2) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {exercise.image1 && (
            <div className="space-y-2">
              <div className="relative w-full h-90 rounded-xl overflow-hidden bg-gray-100 shadow-md group-hover:shadow-lg transition-shadow">
                <Image
                  src={exercise.image1}
                  alt={`${exercise.title} - Start Position`}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <p className="text-xs text-gray-500 text-center font-medium">
                Start Position
              </p>
            </div>
          )}
          {exercise.image2 && (
            <div className="space-y-2">
              <div className="relative w-full h-90 rounded-xl overflow-hidden bg-gray-100 shadow-md group-hover:shadow-lg transition-shadow">
                <Image
                  src={exercise.image2}
                  alt={`${exercise.title} - End Position`}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <p className="text-xs text-gray-500 text-center font-medium">
                End Position
              </p>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold capitalize shadow-sm truncate max-w-full">
          <Target className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">{exercise.muscle}</span>
        </span>
        <span className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold capitalize shadow-sm truncate max-w-full">
          <Dumbbell className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">{exercise.equipment}</span>
        </span>
      </div>
    </div>
  );
}
