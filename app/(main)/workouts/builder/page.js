import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import WorkoutBuilder from "./components/workout-builder";

export default async function WorkoutBuilderPage() {
  const session = await auth();
  if (!session) {
    redirect("/account/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 pt-[128px]">
      <WorkoutBuilder />
    </div>
  );
}
