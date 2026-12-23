import express from "express";
import { BookingController } from "./booking.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";
import { validatedSchema } from "../middleware/validateSchema";
import { BookingValidation } from "./booking.validation";

const router = express.Router();

/* making the booking with payment and no docubble payment route */
router.post(
  "/crete-booking",
  authMiddleware.auth(UserRole.PASSENGER),
  validatedSchema(BookingValidation.createBookingSchema),
  BookingController.createBooking
);


/* verify the payment route */
router.post(
  "/verify-payment",
  authMiddleware.auth(UserRole.PASSENGER, UserRole.ADMIN),
  validatedSchema(BookingValidation.verifyPaymentSchema),
  BookingController.verifyPayment
);

/* History check with role based route (Admin, Driver, or Passenger) */
router.get(
  "/get-booking",
  authMiddleware.auth(UserRole.ADMIN, UserRole.DRIVER, UserRole.PASSENGER),
  BookingController.getMyBookings
);



/* 5. Dashboard statistics route (Admin, Driver, Passenger Real-time)  */
router.get(
  "/dashboard-stats",
  authMiddleware.auth(UserRole.ADMIN, UserRole.DRIVER, UserRole.PASSENGER),
  BookingController.getDashboardStats
);



/* 4. Booking status update functionality (Driver/Admin: APPROVED/COMPLETED/CANCELLED, Passenger: CANCELLED) */
router.patch(
  "/:id/status",
  authMiddleware.auth(UserRole.ADMIN, UserRole.DRIVER, UserRole.PASSENGER),
  validatedSchema(BookingValidation.updateBookingStatusSchema),
  BookingController.updateBookingStatus
);



export const BookingRoutes = router;
