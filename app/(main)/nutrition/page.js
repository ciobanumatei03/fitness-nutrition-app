import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/app/auth";
import { generatePersonalizedPlan } from "./actions";
import GeneratePlanForm from "./components/GeneratePlanForm";

export default async function NutritionPage() {
  const session = await auth();

  const plans = await prisma.nutritionPlan.findMany({
    where: { type: { in: ["balanced", "bulking", "cutting"] } },
    select: {
      id: true,
      name: true,
      type: true,
      imageUrl: true,
      dailyCalories: true,
      dailyProtein: true,
      dailyCarbs: true,
      dailyFats: true,
      dailyFiber: true,
      dailySugar: true,
    },
  });

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      customNutritionPlan: true,
    },
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-gray-100 pt-[120px]">
      <section className="relative bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-extrabold mb-6">
              Transform Your Nutrition Journey
            </h1>
            <p className="text-xl mb-8 text-gray-100">
              Choose from our expertly crafted nutrition plans or view your
              personalized plan.
            </p>
            {profile?.customNutritionPlan ? (
              <Link
                href="/nutrition/custom/details"
                className="inline-block bg-white text-[var(--primary)] px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
              >
                View Your Generated Plan →
              </Link>
            ) : (
              <GeneratePlanForm
                action={generatePersonalizedPlan}
                className="inline-block bg-white text-[var(--primary)] px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
              >
                Generate Your Custom Plan →
              </GeneratePlanForm>
            )}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent"></div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-12 text-gray-800">
          Featured Nutrition Plans
        </h2>

        <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-1"
            >
              <div className="relative w-full aspect-[3/2] bg-gray-100">
                <Image
                  src={plan.imageUrl}
                  alt={plan.name}
                  className="object-cover"
                  fill
                  quality={100}
                  priority
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                  <span className="text-sm font-medium text-[var(--primary)] capitalize">
                    {plan.type}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-3">
                  {plan.name}
                </h3>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <p className="text-sm text-gray-500">Calories</p>
                    <p className="font-semibold text-gray-800">
                      {plan.dailyCalories} kcal
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <p className="text-sm text-gray-500">Protein</p>
                    <p className="font-semibold text-gray-800">
                      {plan.dailyProtein}g
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <p className="text-sm text-gray-500">Carbs</p>
                    <p className="font-semibold text-gray-800">
                      {plan.dailyCarbs}g
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <p className="text-sm text-gray-500">Fats</p>
                    <p className="font-semibold text-gray-800">
                      {plan.dailyFats}g
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <p className="text-sm text-gray-500">Fiber</p>
                    <p className="font-semibold text-gray-800">
                      {plan.dailyFiber}g
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <p className="text-sm text-gray-500">Sugar</p>
                    <p className="font-semibold text-gray-800">
                      {plan.dailySugar}g
                    </p>
                  </div>
                </div>
                <Link
                  href={`/nutrition/${plan.type}/details`}
                  className="block w-full text-center bg-[var(--primary)] text-white px-6 py-3 rounded-xl hover:bg-[var(--primary-dark)] transition font-semibold"
                >
                  View Details
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-20 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] rounded-3xl p-12 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <Image
              src="/patterns/topography.svg"
              alt=""
              fill
              className="object-cover"
            />
          </div>
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-4">
              {profile?.customNutritionPlan
                ? "View Your Personalized Nutrition Plan"
                : "Ready for a Personalized Nutrition Plan?"}
            </h2>
            <p className="text-xl mb-8 text-gray-100">
              {profile?.customNutritionPlan
                ? "Access your custom nutrition plan tailored to your goals and preferences."
                : "Let our AI create a custom nutrition plan that perfectly matches your goals, preferences, and lifestyle."}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {profile?.customNutritionPlan ? (
                <Link
                  href="/nutrition/custom/details"
                  className="inline-block bg-white text-[var(--primary)] px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
                >
                  View Your Generated Plan →
                </Link>
              ) : (
                <GeneratePlanForm
                  action={generatePersonalizedPlan}
                  className="inline-block bg-white text-[var(--primary)] px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
                >
                  Generate Your Plan →
                </GeneratePlanForm>
              )}
              <Link
                href="/nutrition/personalized-foods"
                className="inline-block bg-white/10 backdrop-blur-sm text-white border-2 border-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/20 transition-all transform hover:scale-105"
              >
                View My Food List →
              </Link>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
