import ActivityLevel from "@/components/account/activity-level";
import BodyMetrics from "@/components/account/body-metrics";
import DietPreferences from "@/components/account/diet-preference";
import Goals from "@/components/account/goals";
import PersonalInfo from "@/components/account/personal-info";
import WorkoutPreferences from "@/components/account/workout-preference";

const steps = {
  goals: Goals,
  "activity-level": ActivityLevel,
  "diet-preference": DietPreferences,
  "workout-preference": WorkoutPreferences,
  "body-metrics": BodyMetrics,
  "personal-info": PersonalInfo,
};

export default steps;
