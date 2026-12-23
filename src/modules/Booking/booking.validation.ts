import { z } from "zod";

const createBookingSchema = z.object({
  carId: z.string().uuid("Invalid car ID"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  pickupLocation: z.string().min(2),
  dropoffLocation: z.string().min(2),
});


export const BookingValidation = {
  createBookingSchema,
};
