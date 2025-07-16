import { Eye, ChevronDown, ChevronUp, Target, Info } from "lucide-react";
import Image from "next/image";
import { WorkoutSessionButton } from "./workout-session-button";

export function WorkoutSessionExerciseCard({
  exercise,
  index,
  isExpanded,
  onToggle,
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 hover:border-gray-300 transition-all duration-200 overflow-hidden shadow-sm hover:shadow-md">
      <div className="flex items-center justify-between p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">{index + 1}</span>
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-1">
              {exercise.name}
            </h3>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Target className="w-4 h-4" />
                <span className="capitalize">{exercise.muscle}</span>
              </div>
              <span>•</span>
              <span>Exercise #{exercise.order}</span>
            </div>
          </div>
        </div>

        <button
          onClick={onToggle}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-4 h-4" />
              <span className="text-sm font-medium">Hide</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              <span className="text-sm font-medium">View</span>
            </>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="border-t border-gray-100 bg-gray-50 p-6">
          <div className="space-y-6">
            {exercise.description && (
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  <Info className="w-4 h-4 text-blue-600" />
                  <h4 className="font-semibold text-gray-900">Description</h4>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  {exercise.description}
                </p>
              </div>
            )}

            {(exercise.image1 || exercise.image2) && (
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-4">
                  Execution Guide
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {exercise.image1 && (
                    <div className="space-y-3">
                      <div className="relative w-full h-80 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                        <Image
                          src={exercise.image1}
                          alt={`${exercise.name} - Start Position`}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <p className="text-sm text-gray-600 text-center font-medium">
                        Start Position
                      </p>
                    </div>
                  )}
                  {exercise.image2 && (
                    <div className="space-y-3">
                      <div className="relative w-full h-80 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                        <Image
                          src={exercise.image2}
                          alt={`${exercise.name} - End Position`}
                          fill
                          className="object-cover"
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

            <div className="bg-white rounded-xl p-4 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-3">
                Target Muscle
              </h4>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium capitalize">
                <Target className="w-4 h-4" />
                {exercise.muscle}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
