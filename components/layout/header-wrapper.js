import { auth } from "@/app/auth";
import MainHeader from "./main-header";
import { cookies } from "next/headers";

export default async function HeaderWrapper() {
  const session = await auth();
  const cookieStore = await cookies();

  return (
    <MainHeader
      profileStatus={cookieStore.get("profileStatus")?.value}
      session={session}
    />
  );
}
