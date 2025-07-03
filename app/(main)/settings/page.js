import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import SettingsClient from "./components/SettingsClient";
import { getUserSettingsData } from "@/lib/data-queries";

export default async function SettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/account/sign-in");
  }

  try {
    const userData = await getUserSettingsData(session.user.id);

    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-100 to-indigo-100 pt-[128px]">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
              Settings
            </h1>
            <p className="text-gray-600">
              Manage your account and customize your experience
            </p>
          </div>

          <SettingsClient userData={userData} />
        </div>
      </main>
    );
  } catch (error) {
    console.error("Error loading settings data:", error);
    redirect("/account/create");
  }
}
