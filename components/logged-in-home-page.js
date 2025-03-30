import { auth } from "@/app/auth";
import LoggedInHeader from "./logged-in-header";

export default async function LoggedPage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-[var(--background)] text-white">
      <LoggedInHeader />
      <main className="max-w-5xl mx-auto p-6">
        <h2 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Welcome, {session?.user?.email}!
        </h2>
        <p className="text-gray-300 mt-2">Here’s your daily fitness summary:</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="p-6 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-[var(--primary)]">
              Calories
            </h3>
            <p className="text-gray-300 mt-1">
              Remaining: <span className="font-bold">2200 kcal</span>
            </p>
          </div>

          <div className="p-6 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-[var(--primary)]">
              Macros
            </h3>
            <p className="text-gray-300 mt-1">
              Protein: <span className="font-bold">120g</span> | Carbs:{" "}
              <span className="font-bold">250g</span> | Fats:{" "}
              <span className="font-bold">50g</span>
            </p>
          </div>

          <div className="p-6 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-[var(--primary)]">
              Activity
            </h3>
            <p className="text-gray-300 mt-1">
              Workouts Completed: <span className="font-bold">3</span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
