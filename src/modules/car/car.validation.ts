import { z } from "zod";

const driverProfileSchema = z.object({
  licenseNumber: z.string().min(4, "License number is required"),
  nidNumber: z.string().min(8, "NID number is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  experienceYears: z.number().int().min(0, "Experience years must be 0 or more"),
});

const createCarSchema = z.object({
  name: z.string().min(2),
  brand: z.string().min(2),
  model: z.string().min(1),
  carNumber: z.string().min(3),
  color: z.string().min(2),
  pricePerDay: z.coerce.number().positive(),
  seats: z.coerce.number().int().positive().optional(),
  location: z.string().min(2),
});

const updateCarSchema = createCarSchema.partial().extend({
  status: z.enum(["AVAILABLE", "UNAVAILABLE"]).optional(),
});


export const CarValidation = {
  driverProfileSchema,
  createCarSchema,
  updateCarSchema,
};