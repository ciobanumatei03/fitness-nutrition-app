import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email").min(1, "Email is mandatory"),
  password: z
    .string()
    .min(8, "Password must have at least 8 characters")
    .regex(
      /^(?=.*\d)(?=.*[a-zA-Z]).{8,}$/,
      "Password must have at least 8 characters, at least one letter and one digit"
    ),
});

export const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  firstName: z.string().min(3, "First Name must have at least 3 characters"),
  lastName: z.string().min(4, "Last Name must have at least 4 characters"),
  password: z
    .string()
    .regex(
      /^(?=.*\d)(?=.*[a-zA-Z]).{8,}$/,
      "Password must have at least 8 characters, at least one letter and one digit"
    ),
});
