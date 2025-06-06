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

export const personalInfo1Schema = z.object({
  sex: z.enum(["male", "female"], {
    required_error: "Please select your sex",
  }),
  dob: z.string().refine((date) => {
    if (!date) return false;
    const parsedDate = new Date(date);
    const today = new Date();
    const age = today.getFullYear() - parsedDate.getFullYear();
    return age >= 16 && age <= 120;
  }, "You must be at least 14 years old and not older than 120 years"),
  country: z.string().min(1, "Please select your country"),
});

export const personalInfo2Schema = z
  .object({
    height_unit: z.enum(["cm", "ft"]),
    height: z.number().optional(),
    heightFeet: z.number().optional(),
    heightInches: z.number().optional(),
    weight_unit: z.enum(["kg", "lbs"]),
    weight: z.number(),
    "goal-weight": z.number(),
  })
  .superRefine((data, ctx) => {
    if (data.height_unit === "cm") {
      if (data.height === undefined || data.height < 120 || data.height > 220) {
        ctx.addIssue({
          path: ["height"],
          code: z.ZodIssueCode.custom,
          message: "Height must be between 120cm and 220cm",
        });
      }
    } else if (data.height_unit === "ft") {
      if (
        data.heightFeet === undefined ||
        data.heightInches === undefined ||
        data.heightFeet < 2 ||
        data.heightFeet > 7 ||
        data.heightInches < 2 ||
        data.heightInches > 11
      ) {
        ctx.addIssue({
          path: ["height"],
          code: z.ZodIssueCode.custom,
          message:
            "Height must be between 2 feet 2 inches and 7 feet 11 inches",
        });
      } else {
        const totalInches = data.heightFeet * 12 + data.heightInches;
        if (totalInches < 24 || totalInches > 95) {
          ctx.addIssue({
            path: ["height"],
            code: z.ZodIssueCode.custom,
            message:
              "Height must be between 2 feet 2 inches and 7 feet 11 inches",
          });
        }
      }
    }

    if (data.weight_unit === "kg") {
      if (data.weight < 35 || data.weight > 200) {
        ctx.addIssue({
          path: ["weight"],
          code: z.ZodIssueCode.custom,
          message: "Weight must be between 35kg and 200kg",
        });
      }
      if (data["goal-weight"] < 35 || data["goal-weight"] > 200) {
        ctx.addIssue({
          path: ["goal-weight"],
          code: z.ZodIssueCode.custom,
          message: "Goal weight must be between 35kg and 200kg",
        });
      }
    } else {
      if (data.weight < 77 || data.weight > 440) {
        ctx.addIssue({
          path: ["weight"],
          code: z.ZodIssueCode.custom,
          message: "Weight must be between 77lbs and 440lbs",
        });
      }
      if (data["goal-weight"] < 77 || data["goal-weight"] > 440) {
        ctx.addIssue({
          path: ["goal-weight"],
          code: z.ZodIssueCode.custom,
          message: "Goal weight must be between 77lbs and 440lbs",
        });
      }
    }
  });

export const foodSchema = z
  .object({
    name: z
      .string()
      .min(2, "Numele trebuie să aibă cel puțin 2 caractere")
      .max(100, "Numele este prea lung"),

    brand: z
      .string()
      .max(100, "Brandul este prea lung")
      .optional()
      .transform((val) => (val?.trim() === "" ? null : val?.trim() || null)),

    measurementUnit: z.string().min(1, "Unitatea de măsură este obligatorie"),

    servingSize: z
      .number({ invalid_type_error: "Porția trebuie să fie un număr" })
      .min(1, "Porția trebuie să fie cel puțin 1")
      .max(10000, "Valoare prea mare pentru porție"),

    calories: z
      .number({ invalid_type_error: "Caloriile trebuie să fie un număr" })
      .min(0, "Caloriile nu pot fi negative")
      .max(2000, "Valoare prea mare pentru calorii"),

    protein: z
      .number({ invalid_type_error: "Proteinele trebuie să fie un număr" })
      .min(0, "Proteinele nu pot fi negative")
      .max(100, "Valoare prea mare pentru proteine"),

    carbs: z
      .number({ invalid_type_error: "Carbohidrații trebuie să fie un număr" })
      .min(0, "Carbohidrații nu pot fi negativi")
      .max(100, "Valoare prea mare pentru carbohidrați"),

    fats: z
      .number({ invalid_type_error: "Grăsimile trebuie să fie un număr" })
      .min(0, "Grăsimile nu pot fi negative")
      .max(100, "Valoare prea mare pentru grăsimi"),

    fiber: z
      .number({ invalid_type_error: "Fibrele trebuie să fie un număr" })
      .min(0, "Fibrele nu pot fi negative")
      .max(100, "Valoare prea mare pentru fibre"),

    sugar: z
      .number({ invalid_type_error: "Zahărul trebuie să fie un număr" })
      .min(0, "Zahărul nu poate fi negativ")
      .max(100, "Valoare prea mare pentru zahăr"),
  })
  .refine(
    (data) =>
      data.calories +
        data.protein +
        data.carbs +
        data.fats +
        data.fiber +
        data.sugar >
      0,
    {
      message:
        "Trebuie să introduci cel puțin o valoare nutrițională nenulă (calorii sau macronutrienți)",
      path: ["calories"],
    }
  )
  .refine(
    (data) =>
      data.protein + data.carbs + data.fats + data.fiber + data.sugar <= 100,
    {
      message:
        "Suma proteine + carbohidrați + grăsimi + fibre + zahăr nu poate depăși 100g",
      path: ["protein"],
    }
  );
