import WorkoutPreferenceForm from "./workout-preference-form";

export default function WorkoutPreferences() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white pb-4">
      <div className="w-full max-w-lg p-10 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Choose Your Workout Preferences
        </h1>
        <WorkoutPreferenceForm />
      </div>
    </div>
  );
}
