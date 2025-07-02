"use client";

import { useState, useTransition } from "react";
import {
  User,
  Scale,
  Activity,
  Heart,
  Shield,
  AlertTriangle,
  Calendar,
  ChevronRight,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { calculateMetabolicData, getCalorieRecommendations } from "@/lib/tdee";
import PersonalInfoSection from "./PersonalInfoSection";
import PhysicalStatsSection from "./PhysicalStatsSection";
import PersonalDetailsSection from "./PersonalDetailsSection";
import ActivitySection from "./ActivitySection";
import PreferencesSection from "./PreferencesSection";
import SecuritySection from "./SecuritySection";
import DangerZoneSection from "./DangerZoneSection";

export default function SettingsClient({ userData }) {
  const [activeSection, setActiveSection] = useState("personal");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState(null);

  const profile = userData.profile;
  const metabolicData = calculateMetabolicData(profile);
  const calorieRecommendations = metabolicData?.tdee
    ? getCalorieRecommendations(metabolicData.tdee, profile?.goals)
    : null;

  const handleFormSubmit = (action) => async (formData) => {
    startTransition(async () => {
      const result = await action(formData);
      setFeedback(result);

      // Clear feedback after 3 seconds
      setTimeout(() => setFeedback(null), 3000);
    });
  };

  const sections = [
    {
      id: "personal",
      title: "Personal Information",
      icon: User,
      description: "Update your basic account details",
    },
    {
      id: "physical",
      title: "Physical Stats",
      icon: Scale,
      description: "Height, weight, and body goals",
    },
    {
      id: "details",
      title: "Personal Details",
      icon: Calendar,
      description: "Sex, age, and location",
    },
    {
      id: "activity",
      title: "Activity & TDEE",
      icon: Activity,
      description: "Activity level and metabolic data",
    },
    {
      id: "preferences",
      title: "Preferences",
      icon: Heart,
      description: "Diet, health, and workout preferences",
    },
    {
      id: "security",
      title: "Security",
      icon: Shield,
      description: "Password and account security",
    },
    {
      id: "danger",
      title: "Danger Zone",
      icon: AlertTriangle,
      description: "Account deletion and data export",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar Navigation */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Settings Menu
          </h2>
          <nav className="space-y-2">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                    activeSection === section.id
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <div className="flex-1">
                    <div className="font-medium">{section.title}</div>
                    <div
                      className={`text-xs ${
                        activeSection === section.id
                          ? "text-blue-100"
                          : "text-gray-400"
                      }`}
                    >
                      {section.description}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:col-span-3">
        {/* Feedback Messages */}
        {feedback && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              feedback.success
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {feedback.success ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <XCircle className="w-5 h-5" />
            )}
            <span>{feedback.message || feedback.error}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {/* Personal Information Section */}
          {activeSection === "personal" && (
            <PersonalInfoSection
              userData={userData}
              isPending={isPending}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {/* Physical Stats Section */}
          {activeSection === "physical" && (
            <PhysicalStatsSection
              profile={profile}
              isPending={isPending}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {/* Personal Details Section */}
          {activeSection === "details" && (
            <PersonalDetailsSection
              profile={profile}
              isPending={isPending}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {/* Activity & TDEE Section */}
          {activeSection === "activity" && (
            <ActivitySection
              profile={profile}
              metabolicData={metabolicData}
              calorieRecommendations={calorieRecommendations}
              isPending={isPending}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {/* Preferences Section */}
          {activeSection === "preferences" && (
            <PreferencesSection
              profile={profile}
              isPending={isPending}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {/* Security Section */}
          {activeSection === "security" && (
            <SecuritySection
              isPending={isPending}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          {/* Danger Zone Section */}
          {activeSection === "danger" && (
            <DangerZoneSection
              isPending={isPending}
              handleFormSubmit={handleFormSubmit}
            />
          )}
        </div>
      </div>
    </div>
  );
}
