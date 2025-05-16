import { checkProfileStatus } from "@/lib/auth-guard";

export default async function WorkoutsPage() {
  await checkProfileStatus("/workouts");
  return <h1>Workouts</h1>;
}
