import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import WorkoutSession from "./components/WorkoutSession";

export default async function WorkoutPage({ params }) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/account/sign-in");
  }

  const workout = await prisma.workout.findUnique({
    where: { id: params.id },
    include: {
      exercises: {
        include: {
          exercise: true,
        },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!workout) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-100 to-indigo-100 pt-[128px]">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
            {workout.name}
          </h1>
          <p className="text-gray-600">{workout.description}</p>
        </div>

        <WorkoutSession workout={workout} />
      </div>
    </main>
  );
}
