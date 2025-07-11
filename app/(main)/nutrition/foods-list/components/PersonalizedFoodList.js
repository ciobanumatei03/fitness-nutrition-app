"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { Toast, ToastTitle, ToastDescription } from "@/components/ui/toast";

export default function PersonalizedFoodList() {
  const [foodList, setFoodList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState("breakfast");
  const [toasts, setToasts] = useState([]);

  const mealTypes = {
    breakfast: { label: "Micul dejun", foods: "breakfastFoods" },
    lunch: { label: "Prânz", foods: "lunchFoods" },
    dinner: { label: "Cină", foods: "dinnerFoods" },
    snack: { label: "Gustări", foods: "snackFoods" },
  };

  useEffect(() => {
    fetchFoodList();
  }, []);

  const showToast = (title, description, variant = "default") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, description, variant }]);
  };

  const hideToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const fetchFoodList = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "/api/nutrition/generate-personalized-food-list"
      );
      const data = await response.json();

      if (data.success) {
        setFoodList(data.foodList);
      } else if (data.message?.includes("Nu există")) {
        setFoodList(null);
      }
    } catch (error) {
      console.error("Eroare la încărcarea listei:", error);
      showToast(
        "Eroare",
        "Nu am putut încărca lista de alimente.",
        "destructive"
      );
    } finally {
      setLoading(false);
    }
  };

  const generateFoodList = async () => {
    setGenerating(true);
    try {
      const response = await fetch(
        "/api/nutrition/generate-personalized-food-list",
        {
          method: "POST",
        }
      );
      const data = await response.json();

      if (data.success) {
        setFoodList(data.foodList);
        showToast("Succes", "Lista personalizată de alimente a fost generată!");
      } else {
        showToast(
          "Eroare",
          data.error || "Nu am putut genera lista de alimente.",
          "destructive"
        );
      }
    } catch (error) {
      console.error("Eroare la generarea listei:", error);
      showToast(
        "Eroare",
        "Nu am putut genera lista de alimente.",
        "destructive"
      );
    } finally {
      setGenerating(false);
    }
  };

  const regenerateFoodList = async () => {
    setGenerating(true);
    try {
      const deleteResponse = await fetch(
        "/api/nutrition/generate-personalized-food-list",
        {
          method: "DELETE",
        }
      );

      if (!deleteResponse.ok) {
        throw new Error("Nu am putut șterge lista existentă");
      }

      const response = await fetch(
        "/api/nutrition/generate-personalized-food-list",
        {
          method: "POST",
        }
      );
      const data = await response.json();

      if (data.success) {
        setFoodList(data.foodList);
        showToast(
          "Succes",
          "Lista personalizată a fost regenerată cu contextul planului tău actual!"
        );
      } else {
        showToast(
          "Eroare",
          data.error || "Nu am putut regenera lista de alimente.",
          "destructive"
        );
      }
    } catch (error) {
      console.error("Eroare la regenerarea listei:", error);
      showToast(
        "Eroare",
        "Nu am putut regenera lista de alimente.",
        "destructive"
      );
    } finally {
      setGenerating(false);
    }
  };

  const getFoodsByCategory = (foods) => {
    if (!foods || !Array.isArray(foods)) return {};

    return foods.reduce((acc, food) => {
      const category = food.category || "Altele";
      if (!acc[category]) acc[category] = [];
      acc[category].push(food);
      return acc;
    }, {});
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (!foodList) {
    return (
      <>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            duration={5000}
            onOpenChange={(open) => !open && hideToast(toast.id)}
          >
            <ToastTitle>{toast.title}</ToastTitle>
            <ToastDescription>{toast.description}</ToastDescription>
          </Toast>
        ))}

        <Card>
          <CardHeader>
            <CardTitle>Lista ta personalizată de alimente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                Nu ai încă o listă personalizată de alimente. Generez una acum
                pe baza profilului și planului tău nutrițional?
              </p>
              <Button
                onClick={generateFoodList}
                disabled={generating}
                className="bg-green-600 hover:bg-green-700"
              >
                {generating
                  ? "Generez..."
                  : "Generează lista mea personalizată"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  const currentFoods = foodList[mealTypes[selectedMealType].foods];
  const categorizedFoods = getFoodsByCategory(currentFoods);

  return (
    <>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          duration={5000}
          onOpenChange={(open) => !open && hideToast(toast.id)}
        >
          <ToastTitle>{toast.title}</ToastTitle>
          <ToastDescription>{toast.description}</ToastDescription>
        </Toast>
      ))}

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Lista ta personalizată de alimente</CardTitle>
              <Button
                onClick={regenerateFoodList}
                disabled={generating}
                variant="outline"
                className="border-green-600 text-green-600 hover:bg-green-50"
              >
                {generating ? "Regenerez..." : "Regenerează lista"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-6">
              {Object.entries(mealTypes).map(([key, { label }]) => (
                <Button
                  key={key}
                  onClick={() => setSelectedMealType(key)}
                  variant={selectedMealType === key ? "default" : "outline"}
                  className={
                    selectedMealType === key
                      ? "bg-green-600 hover:bg-green-700"
                      : ""
                  }
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="space-y-6">
              {Object.entries(categorizedFoods).map(([category, foods]) => (
                <div key={category}>
                  <h3 className="text-lg font-semibold mb-3 text-gray-800">
                    {category}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {foods.map((food, index) => (
                      <Card
                        key={index}
                        className="hover:shadow-md transition-shadow"
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-gray-900">
                              {food.name}
                            </h4>
                            <span className="text-sm text-gray-600">
                              {food.servingSize}g
                            </span>
                          </div>

                          <div className="text-sm text-gray-600 mb-2">
                            <span className="font-medium">
                              {food.calories} kcal
                            </span>{" "}
                            per 100g
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-xs text-gray-500 mb-2">
                            <div>P: {food.protein}g</div>
                            <div>C: {food.carbs}g</div>
                            <div>G: {food.fats}g</div>
                          </div>

                          {food.benefits && (
                            <p className="text-xs text-green-600 italic">
                              {food.benefits}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
