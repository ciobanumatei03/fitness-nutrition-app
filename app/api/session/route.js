import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({
      user: null,
      status: null,
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      email: true,
      profileStatus: true,
      role: true,
    },
  });

  if (!user) {
    return NextResponse.json({
      user: null,
      status: null,
    });
  }

  const response = {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    status: user.profileStatus.toLowerCase().replace(/_/g, "-"),
  };

  return NextResponse.json(response);
}
