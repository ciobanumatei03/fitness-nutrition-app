import PersonalizedFoodList from "./components/PersonalizedFoodList";

export default async function PersonalizedFoodsPage() {
  return (
    <div className="container mx-auto px-4 py-8 pt-[128px]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Lista ta personalizată de alimente
          </h1>
          <p className="text-gray-600">
            Alimente recomandate special pentru tine pe baza profilului tău
            nutrițional și a planului tău curent. Aceste alimente respectă
            preferințele tale dietetice, alergiile și sunt perfect aliniate cu
            obiectivele tale de sănătate.
          </p>
        </div>

        <PersonalizedFoodList />
      </div>
    </div>
  );
}
