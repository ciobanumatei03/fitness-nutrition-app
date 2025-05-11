import LoggedPage from "@/components/logged-in-home-page";
import Image from "next/image";
import Link from "next/link";
import { auth } from "../auth";

export default async function Home() {
  const session = await auth();
  if (!session)
    return (
      <main className="h-screen w-screen">
        <section className="pt-25 pb-12 mt-7 bg-gradient-to-br from-gray-100 to-gray-200">
          <div className="max-w-[1200px] mx-auto py-4 p-6">
            <div className="flex flex-row items-center gap-10">
              <div className="flex-1">
                <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 mb-6 bg-clip-text text-transparent">
                  Transform Your Body, Transform Your Life
                </h1>
                <p className="text-gray-600 opacity-70 text-xl mb-7">
                  Personalized workout plans, nutrition guidance, and progress
                  tracking all in one place. Your fitness journey starts here.
                </p>
                <button className="border-0 rounded-md bg-[var(--secondary)] text-white py-[15px] px-[30px] text-xl hover:bg-[var(--secondary-dark)] transition-all duration-200 cursor-pointer shadow-[var(--secondary)] hover:-translate-y-1 hover:shadow-lg">
                  Start Now
                </button>
              </div>
              <div className="relative flex-1 w-80 h-80">
                {" "}
                <Image
                  className="object-contain"
                  src="/images/fitness.webp"
                  alt="hero"
                  fill
                  quality={100}
                />
              </div>
            </div>
          </div>
        </section>
        <section className="py-20">
          <div className="max-w-[1200px] my-0 mx-auto px-5">
            <h2 className="text-4xl font-bold mb-15 text-[var(--dark)] text-center">
              Features Built For Your Goals
            </h2>
            <div className="grid grid-cols-3 gap-10">
              <div className="feature-card">
                <div className="feature-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
                <h3 className="feature-title">Personalized Workout Plans</h3>
                <p className="feature-description">
                  Get custom workout routines based on your goals, fitness
                  level, and available equipment.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="feature-title">Nutrition Tracking</h3>
                <p className="feature-description">
                  Log meals, track macros, and get personalized nutrition
                  recommendations to fuel your progress.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h3 className="feature-title">Progress Tracking</h3>
                <p className="feature-description">
                  Monitor your achievements with detailed analytics and
                  visualizations of your fitness journey
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="feature-title">Workout Timer</h3>
                <p className="feature-description">
                  Built-in timer for interval training, rest periods, and
                  tracking workout duration
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                </div>
                <h3 className="feature-title">Reminders &amp; Notifications</h3>
                <p className="feature-description">
                  Stay on track with customizable workout reminders and
                  motivational notifications
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <h3 className="feature-title">Community Support</h3>
                <p className="feature-description">
                  Connect with like-minded fitness enthusiasts, share your
                  journey with our supportive community
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="cta-section">
          <div>
            <h2>Ready to Transform Your Fitness Journey?</h2>
            <p>
              Join thousands of users who have achieved their fitness goals with
              FitLife. Your personalized plan is just a click away.
            </p>
            <Link
              className="bg-white py-[15px] px-[30px] rounded-md text-[var(--primary)] font-semibold w-fit mx-auto text-center block transform transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              href="/account/create/welcome"
            >
              Start Your Journey Now
            </Link>
          </div>
        </section>
      </main>
    );

  return <LoggedPage />;
}
