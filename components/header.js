import Logo from "./logo";
import SignOutButton from "./ui/sign-out-button";
import { auth } from "@/app/auth";

export default async function Header() {
  const session = await auth();
  return (
    <header className="w-full header-gradient p-4 shadow-md fixed top-0 z-100">
      <div className="max-w-[1024px] mx-auto">
        <div className="flex flex-row justify-between items-center">
          <Logo />
          {session && <SignOutButton />}
        </div>
      </div>
    </header>
  );
}
