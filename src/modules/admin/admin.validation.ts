import { z } from "zod";

const updateStatusSchema = z.object({
  email: z.string().email("Invalid email address").trim().toLowerCase(),
  status: z.enum(["ACTIVE", "BLOCKED", "PENDING"]), // আপনার Prisma UserStatus অনুযায়ী
});



const updateRoleSchema = z.object({
  user_email: z.string().email("Invalid email address"),
  role: z.enum(["ADMIN", "DRIVER", "PASSENGER"]),
});

export const UserValidation = {
  updateStatusSchema,
  updateRoleSchema,
};