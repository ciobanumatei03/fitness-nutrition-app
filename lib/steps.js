import ActivityLevel from "@/components/account/activity-level";
import BodyMetrics from "@/components/account/body-metrics";
import DietPreferences from "@/components/account/diet-preference";
import Goals from "@/components/account/goals";
import PersonalInfo1 from "@/components/account/personal-info1";
import WorkoutPreferences from "@/components/account/workout-preference";
import Allergies from "@/components/account/allergies";
const steps = {
  goals: Goals,
  "activity-level": ActivityLevel,
  "body-metrics": BodyMetrics,
  "workout-preference": WorkoutPreferences,
  "diet-preference": DietPreferences,
  allergies: Allergies,
  "personal-info1": PersonalInfo1,
};

export default steps;
