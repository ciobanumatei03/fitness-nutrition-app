import ActivityLevel from "@/app/(account-create)/account/create/components/activity-level";
import DietPreferences from "@/app/(account-create)/account/create/components/diet-preference";
import Goals from "@/app/(account-create)/account/create/components/goals";
import PersonalInfo1 from "@/app/(account-create)/account/create/components/personal-info1";
import WorkoutPreferences from "@/app/(account-create)/account/create/components/workout-preference";
import Allergies from "@/app/(account-create)/account/create/components/allergies";
import PersonalInfo2 from "@/app/(account-create)/account/create/components/personal-info2";
import MedicalConditions from "@/app/(account-create)/account/create/components/medical-conditions";

const steps = {
  goals: Goals,
  "activity-level": ActivityLevel,
  "workout-preference": WorkoutPreferences,
  "diet-preference": DietPreferences,
  allergies: Allergies,
  "medical-conditions": MedicalConditions,
  "personal-info1": PersonalInfo1,
  "personal-info2": PersonalInfo2,
  completed: null,
};

export default steps;
