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


export const BookingRoutes = router;
