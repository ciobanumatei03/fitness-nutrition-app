"use client";

import { useState, useCallback } from "react";
import {
  User,
  Scale,
  Activity,
  Heart,
  Shield,
  AlertTriangle,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { calculateMetabolicData, getCalorieRecommendations } from "@/lib/tdee";
import PersonalInfoSection from "./PersonalInfoSection";
import PhysicalStatsSection from "./PhysicalStatsSection";
import PersonalDetailsSection from "./PersonalDetailsSection";
import ActivitySection from "./ActivitySection";
import PreferencesSection from "./PreferencesSection";
import SecuritySection from "./SecuritySection";
import DangerZoneSection from "./DangerZoneSection";
import { Toast, ToastTitle, ToastDescription } from "@/components/ui/toast";

export default function SettingsClient({ userData }) {
  const [activeSection, setActiveSection] = useState("personal");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastSuccess, setToastSuccess] = useState(true);

  const [user, setUser] = useState(userData);
  const [profile, setProfile] = useState(userData.profile);

  const metabolicData = calculateMetabolicData(profile);
  const calorieRecommendations = metabolicData?.tdee
    ? getCalorieRecommendations(metabolicData.tdee, profile?.goals)
    : null;

  const handleUpdateSuccess = useCallback((result) => {
    if (result.success) {
      setToastSuccess(true);
      setToastMessage(result.message);
      if (result.userData) {
        setUser((prev) => ({ ...prev, ...result.userData }));
      }
      if (result.profileData) {
        setProfile((prev) => ({ ...prev, ...result.profileData }));
      }
    } else {
      setToastSuccess(false);
      setToastMessage(result.error);
    }
    setShowToast(true);
  }, []);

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
    <>
      {showToast && toastMessage && (
        <Toast
          key={toastMessage}
          duration={5000}
          onOpenChange={(open) => setShowToast(open)}
          className={toastSuccess ? "bg-green-300" : "bg-red-300"}
        >
          <ToastTitle>{toastSuccess ? "Success" : "Error"}</ToastTitle>
          <ToastDescription>{toastMessage}</ToastDescription>
        </Toast>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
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

        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            {activeSection === "personal" && (
              <PersonalInfoSection
                userData={user}
                onUpdateSuccess={handleUpdateSuccess}
              />
            )}

            {activeSection === "physical" && (
              <PhysicalStatsSection
                profile={profile}
                onUpdateSuccess={handleUpdateSuccess}
              />
            )}

            {activeSection === "details" && (
              <PersonalDetailsSection
                profile={profile}
                onUpdateSuccess={handleUpdateSuccess}
              />
            )}

            {activeSection === "activity" && (
              <ActivitySection
                profile={profile}
                metabolicData={metabolicData}
                calorieRecommendations={calorieRecommendations}
                onUpdateSuccess={handleUpdateSuccess}
              />
            )}

            {activeSection === "preferences" && (
              <PreferencesSection
                profile={profile}
                onUpdateSuccess={handleUpdateSuccess}
              />
            )}

            {activeSection === "security" && (
              <SecuritySection onUpdateSuccess={handleUpdateSuccess} />
            )}

            {activeSection === "danger" && (
              <DangerZoneSection onUpdateSuccess={handleUpdateSuccess} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
