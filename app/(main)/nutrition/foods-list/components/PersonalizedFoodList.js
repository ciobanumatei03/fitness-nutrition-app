"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { Toast, ToastTitle, ToastDescription } from "@/components/ui/toast";
import {
  Sun,
  Moon,
  Apple,
  UtensilsCrossed,
  Wheat,
  Beef,
  Fish,
  Milk,
  Carrot,
  Nut,
  Cookie,
  RefreshCw,
  Sparkles,
  Target,
  Zap,
  BarChart3,
  Info,
  Loader2,
} from "lucide-react";

export default function PersonalizedFoodList() {
  const [foodList, setFoodList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState("breakfast");
  const [toasts, setToasts] = useState([]);

  const mealTypes = {
    breakfast: {
      label: "Micul dejun",
      foods: "breakfastFoods",
      icon: Sun,
      color: "from-orange-400 to-yellow-400",
    },
    lunch: {
      label: "Prânz",
      foods: "lunchFoods",
      icon: UtensilsCrossed,
      color: "from-green-400 to-emerald-400",
    },
    dinner: {
      label: "Cină",
      foods: "dinnerFoods",
      icon: Moon,
      color: "from-purple-400 to-indigo-400",
    },
    snack: {
      label: "Gustări",
      foods: "snackFoods",
      icon: Apple,
      color: "from-pink-400 to-rose-400",
    },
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
      } else {
        setFoodList(null);
      }
    } catch (error) {
      console.error("Error loading the food list:", error);
      showToast("Error", "We couldn't load the food list.", "destructive");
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
        showToast("Success", "The personalized food list has been generated!");
      } else {
        showToast(
          "Error",
          data.error || "We couldn't generate the food list.",
          "destructive"
        );
      }
    } catch (error) {
      console.error("Error generating the food list:", error);
      showToast("Error", "We couldn't generate the food list.", "destructive");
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
        throw new Error("We couldn't delete the existing food list");
      }

      const response = await fetch(
        "/api/nutrition/generate-personalized-food-list",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentFoodList: foodList }),
        }
      );
      const data = await response.json();

      if (data.success) {
        setFoodList(data.foodList);
        showToast(
          "Success",
          "The personalized food list has been regenerated with different foods!"
        );
      } else {
        showToast(
          "Error",
          data.error || "We couldn't regenerate the food list.",
          "destructive"
        );
      }
    } catch (error) {
      console.error("Error regenerating the food list:", error);
      showToast(
        "Error",
        "We couldn't regenerate the food list.",
        "destructive"
      );
    } finally {
      setGenerating(false);
    }
  };

  const getFoodsByCategory = (foods) => {
    if (!foods || !Array.isArray(foods)) return {};

    return foods.reduce((acc, food) => {
      const category = food.category || "Other";
      if (!acc[category]) acc[category] = [];
      acc[category].push(food);
      return acc;
    }, {});
  };

  const getCategoryIcon = (category) => {
    const icons = {
      cereals: Wheat,
      proteins: Beef,
      fruits: Apple,
      dairy: Milk,
      vegetables: Carrot,
      meat: Beef,
      fish: Fish,
      nuts: Nut,
      "healthy snacks": Cookie,
      Other: UtensilsCrossed,
    };
    const IconComponent = icons[category.toLowerCase()] || UtensilsCrossed;
    return <IconComponent className="w-5 h-5" />;
  };

  const getNutritionalColor = (type, value) => {
    const colors = {
      protein:
        value > 20
          ? "bg-red-100 text-red-800"
          : value > 10
          ? "bg-orange-100 text-orange-800"
          : "bg-green-100 text-green-800",
      carbs:
        value > 50
          ? "bg-yellow-100 text-yellow-800"
          : value > 25
          ? "bg-blue-100 text-blue-800"
          : "bg-green-100 text-green-800",
      fats:
        value > 30
          ? "bg-red-100 text-red-800"
          : value > 15
          ? "bg-orange-100 text-orange-800"
          : "bg-green-100 text-green-800",
      fiber:
        value > 5
          ? "bg-green-100 text-green-800"
          : value > 2
          ? "bg-blue-100 text-blue-800"
          : "bg-gray-100 text-gray-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">
            Loading your personalized food list...
          </p>
        </div>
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

        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center pb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <UtensilsCrossed className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Your Personalized Food List
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Get a curated list of foods tailored to your nutritional needs and
              preferences
            </p>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 mb-6">
                <p className="text-gray-700 mb-4 leading-relaxed">
                  You don&apos;t have a personalized food list yet. Generate one
                  now based on your nutritional profile and current plan?
                </p>
                <div className="flex flex-wrap gap-2 justify-center text-sm text-gray-600">
                  <span className="bg-white px-3 py-1 rounded-full flex items-center gap-1">
                    <Apple className="w-3 h-3" />
                    Personalized
                  </span>
                  <span className="bg-white px-3 py-1 rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    AI-Powered
                  </span>
                  <span className="bg-white px-3 py-1 rounded-full flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    Goal-Oriented
                  </span>
                </div>
              </div>
              <Button
                onClick={generateFoodList}
                disabled={generating}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                {generating ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    <span>Generate my personalized food list</span>
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  const currentFoods = foodList[mealTypes[selectedMealType].foods] || [];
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
        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-gray-50">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 bg-gradient-to-br ${mealTypes[selectedMealType].color} rounded-xl flex items-center justify-center`}
                >
                  {React.createElement(mealTypes[selectedMealType].icon, {
                    className: "w-6 h-6 text-white",
                  })}
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    Your Personalized Food List
                  </CardTitle>
                  <p className="text-gray-600 text-sm">
                    Curated foods for your nutritional goals
                  </p>
                </div>
              </div>
              <Button
                onClick={regenerateFoodList}
                disabled={generating}
                variant="outline"
                className="border-green-600 text-green-600 hover:bg-green-50 hover:border-green-700 hover:text-green-700 transition-colors duration-200"
              >
                {generating ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Regenerating...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" />
                    <span>Regenerate list</span>
                  </div>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 mb-8">
              {Object.entries(mealTypes).map(
                ([key, { label, icon: IconComponent, color }]) => (
                  <Button
                    key={key}
                    onClick={() => setSelectedMealType(key)}
                    variant={selectedMealType === key ? "default" : "outline"}
                    className={`
                    ${
                      selectedMealType === key
                        ? `bg-gradient-to-r ${color} text-white border-0 shadow-lg`
                        : "bg-white hover:bg-gray-50 border-gray-200"
                    }
                    transition-all duration-200 rounded-xl px-4 py-2 font-medium
                  `}
                  >
                    <IconComponent className="w-4 h-4 mr-2" />
                    {label}
                  </Button>
                )
              )}
            </div>

            <div className="space-y-8">
              {Object.entries(categorizedFoods).map(([category, foods]) => (
                <div
                  key={category}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center">
                      {getCategoryIcon(category)}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 capitalize">
                      {category}
                    </h3>
                    <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
                      {foods.length} foods
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {foods.map((food, index) => {
                      return (
                        <Card
                          key={index}
                          className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-gray-50 hover:from-white hover:to-green-50 cursor-pointer"
                        >
                          <CardContent className="p-5">
                            <div className="flex justify-between items-start mb-3">
                              <h4 className="font-bold text-gray-900 text-lg leading-tight group-hover:text-green-700 transition-colors">
                                {food.name}
                              </h4>
                              <div className="bg-green-100 text-green-800 px-2 py-1 rounded-lg text-xs font-semibold">
                                {food.servingSize}g
                              </div>
                            </div>

                            <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-lg p-3 mb-3">
                              <div className="text-center">
                                <div className="text-2xl font-bold text-orange-800">
                                  {food.calories}
                                </div>
                                <div className="text-xs text-orange-600 font-medium">
                                  kcal per 100g
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 mb-3">
                              <div
                                className={`text-center p-2 rounded-lg ${getNutritionalColor(
                                  "protein",
                                  food.protein
                                )}`}
                              >
                                <div className="text-sm font-bold">
                                  {food.protein}g
                                </div>
                                <div className="text-xs opacity-75">
                                  Protein
                                </div>
                              </div>
                              <div
                                className={`text-center p-2 rounded-lg ${getNutritionalColor(
                                  "carbs",
                                  food.carbs
                                )}`}
                              >
                                <div className="text-sm font-bold">
                                  {food.carbs}g
                                </div>
                                <div className="text-xs opacity-75">Carbs</div>
                              </div>
                              <div
                                className={`text-center p-2 rounded-lg ${getNutritionalColor(
                                  "fats",
                                  food.fats
                                )}`}
                              >
                                <div className="text-sm font-bold">
                                  {food.fats}g
                                </div>
                                <div className="text-xs opacity-75">Fats</div>
                              </div>
                            </div>

                            <div className="flex justify-between items-center mb-3">
                              <div
                                className={`text-center p-2 rounded-lg ${getNutritionalColor(
                                  "fiber",
                                  food.fiber
                                )}`}
                              >
                                <div className="text-xs font-bold">
                                  {food.fiber}g
                                </div>
                                <div className="text-xs opacity-75">Fiber</div>
                              </div>
                              <div className="text-center p-2 rounded-lg bg-pink-100 text-pink-800">
                                <div className="text-xs font-bold">
                                  {food.sugar}g
                                </div>
                                <div className="text-xs opacity-75">Sugar</div>
                              </div>
                            </div>

                            {food.benefits && (
                              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 border-l-4 border-green-400">
                                <p className="text-xs text-green-800 font-medium leading-relaxed flex items-start gap-1">
                                  <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                  {food.benefits}
                                </p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6">
              <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Summary for {mealTypes[selectedMealType].label}
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {currentFoods.length}
                  </div>
                  <div className="text-sm text-gray-600">Total Foods</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {Object.keys(categorizedFoods).length}
                  </div>
                  <div className="text-sm text-gray-600">Categories</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {Math.round(
                      currentFoods.reduce(
                        (sum, food) => sum + food.calories,
                        0
                      ) / currentFoods.length
                    )}
                  </div>
                  <div className="text-sm text-gray-600">Avg Calories</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.round(
                      currentFoods.reduce(
                        (sum, food) => sum + food.protein,
                        0
                      ) / currentFoods.length
                    )}
                  </div>
                  <div className="text-sm text-gray-600">Avg Protein</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
