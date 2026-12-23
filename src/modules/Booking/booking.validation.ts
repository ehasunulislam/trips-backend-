import { z } from "zod";

const createBookingSchema = z.object({
  carId: z.string().uuid("Invalid car ID"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  pickupLocation: z.string().min(2),
  dropoffLocation: z.string().min(2),
});


const verifyPaymentSchema = z.object({
  sessionId: z.string().min(1, "Stripe session ID is required"),
});

const updateBookingStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "APPROVED", "COMPLETED", "CANCELLED"]),
});

export const BookingValidation = {
  createBookingSchema,
  verifyPaymentSchema,
  updateBookingStatusSchema,
};