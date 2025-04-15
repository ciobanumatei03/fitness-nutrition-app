import ActivityLevel from "@/components/account/activity-level";
import DietPreferences from "@/components/account/diet-preference";
import Goals from "@/components/account/goals";
import PersonalInfo1 from "@/components/account/personal-info1";
import WorkoutPreferences from "@/components/account/workout-preference";
import Allergies from "@/components/account/allergies";
import PersonalInfo2 from "@/components/account/personal-info2";
const steps = {
  goals: Goals,
  "activity-level": ActivityLevel,
  "workout-preference": WorkoutPreferences,
  "diet-preference": DietPreferences,
  allergies: Allergies,
  "personal-info1": PersonalInfo1,
  "personal-info2": PersonalInfo2,
};

export default steps;
