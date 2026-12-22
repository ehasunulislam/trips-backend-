import { z } from "zod";

const updateStatusSchema = z.object({
  status: z.enum(["ACTIVE", "PENDING", "BLOCKED"]),
});

const updateRoleSchema = z.object({
  role: z.enum(["ADMIN", "DRIVER", "PASSENGER"]),
});

export const UserValidation = {
  updateStatusSchema,
  updateRoleSchema,
};