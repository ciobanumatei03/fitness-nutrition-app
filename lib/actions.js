"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signIn } from "@/app/auth";
import { loginSchema, registerSchema } from "./validations";

export async function registerUser(prevState, formData) {
  const data = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const result = registerSchema.safeParse(data);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    return { ...data, errors };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    return { ...data, errors: { email: "Email already in use" } };
  }

  const hashedPass = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      password: hashedPass,
    },
  });

  await signIn("credentials", {
    email: data.email,
    password: data.password,
    redirect: false,
  });

  return { success: true, redirect: "/account/create/goals" };
}

export async function loginUser(prevState, formData) {
  const data = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const result = loginSchema.safeParse(data);
  if (!result.success) {
    return {
      email: data.email || "",
      password: "",
      errors: {
        general: "Invalid Credentials",
        ...result.error.flatten().fieldErrors,
      },
      isLoading: false,
    };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      return {
        email: data.email,
        password: "",
        errors: {
          general: "Invalid Credentials",
          ...result.error.flatten().fieldErrors,
        },
        isLoading: false,
      };
    }

    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    return { success: true, redirect: "/", isLoading: false };
  } catch (error) {
    return {
      email: data.email,
      password: "",
      errors: {
        general: "An error occurred during login",
      },
      isLoading: false,
    };
  }
}
