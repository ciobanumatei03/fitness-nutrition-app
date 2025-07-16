import PersonalizedFoodList from "./components/PersonalizedFoodList";

export default async function PersonalizedFoodsPage() {
  return (
    <div className="container mx-auto px-4 py-8 pt-[128px]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your personalized food list
          </h1>
          <p className="text-gray-600">
            Recommended foods for you based on your nutritional profile and
            current plan. These foods respect your dietary preferences,
            allergies, and are perfectly aligned with your health goals.
          </p>
        </div>

        <PersonalizedFoodList />
      </div>
    </div>
  );
}
